package org.komarova.core

import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import android.net.Uri
import android.os.Bundle
import android.os.PowerManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.Divider
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.platform.LocalContext
import androidx.documentfile.provider.DocumentFile

data class ArchiveItem(val uri: String, val name: String, val mime: String, val addedAt: Long, val localPath: String, val sha256: String, val sizeBytes: Long)

class ArchiveDb(context: Context) : SQLiteOpenHelper(context, "komarova_archive.db", null, 2) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE archive_items(uri TEXT PRIMARY KEY, name TEXT NOT NULL, mime TEXT NOT NULL, added_at INTEGER NOT NULL, local_path TEXT NOT NULL DEFAULT '', sha256 TEXT NOT NULL DEFAULT '', size_bytes INTEGER NOT NULL DEFAULT 0)")
    }
    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) { if (oldVersion < 2) { db.execSQL("ALTER TABLE archive_items ADD COLUMN local_path TEXT NOT NULL DEFAULT ''"); db.execSQL("ALTER TABLE archive_items ADD COLUMN sha256 TEXT NOT NULL DEFAULT ''"); db.execSQL("ALTER TABLE archive_items ADD COLUMN size_bytes INTEGER NOT NULL DEFAULT 0") } }
    fun add(item: ArchiveItem) {
        val values = ContentValues().apply {
            put("uri", item.uri); put("name", item.name); put("mime", item.mime); put("added_at", item.addedAt); put("local_path", item.localPath); put("sha256", item.sha256); put("size_bytes", item.sizeBytes)
        }
        writableDatabase.insertWithOnConflict("archive_items", null, values, SQLiteDatabase.CONFLICT_REPLACE)
    }
    fun all(): List<ArchiveItem> {
        val result = mutableListOf<ArchiveItem>()
        readableDatabase.rawQuery("SELECT uri,name,mime,added_at,local_path,sha256,size_bytes FROM archive_items ORDER BY added_at DESC", null).use { c ->
            while (c.moveToNext()) result += ArchiveItem(c.getString(0), c.getString(1), c.getString(2), c.getLong(3), c.getString(4), c.getString(5), c.getLong(6))
        }
        return result
    }
}

class NativeArchiveActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { NativeCoreApp() }
    }
}

@Composable
private fun NativeCoreApp() {
    val context = LocalContext.current
    val db = remember { ArchiveDb(context) }
    val archive = remember { mutableStateListOf<ArchiveItem>() }
    val sections = listOf("Пространства", "Главная", "Семья", "Медиатека", "Путешествия", "Книги", "Музыка", "Творчество", "Система")
    var page by remember { mutableStateOf("Пространства") }
    var message by remember { mutableStateOf("Локальный режим готов. Файлы остаются на этом устройстве.") }
    var toolsExpanded by remember { mutableStateOf(false) }
    var cameraTarget by remember { mutableStateOf<java.io.File?>(null) }
    val camera = rememberLauncherForActivityResult(ActivityResultContracts.TakePicture()) { captured ->
        val target = cameraTarget
        if (captured && target?.isFile == true && target.length() > 0L) {
            runCatching {
                val digest = java.security.MessageDigest.getInstance("SHA-256")
                target.inputStream().buffered().use { input ->
                    val buffer = ByteArray(64 * 1024)
                    while (true) {
                        val count = input.read(buffer)
                        if (count < 0) break
                        digest.update(buffer, 0, count)
                    }
                }
                val contentUri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", target)
                db.add(ArchiveItem(contentUri.toString(), target.name, "image/jpeg", System.currentTimeMillis(), target.absolutePath, digest.digest().joinToString("") { "%02x".format(it) }, target.length()))
                archive.clear(); archive.addAll(db.all())
                message = "Фотография сохранена в локальный семейный архив. Облачная отправка не выполнялась."
            }.onFailure { message = "Не удалось сохранить снимок: ${it.message ?: "ошибка файла"}" }
        } else {
            target?.delete()
            message = "Съёмка отменена."
        }
        cameraTarget = null
    }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
        var imported = 0
        uris.forEach { uri ->
            runCatching {
                context.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
                val file = DocumentFile.fromSingleUri(context, uri)
                val displayName = (file?.name ?: "Файл").replace(Regex("[^A-Za-z0-9А-Яа-я._ -]"), "_").take(120)
                val archiveDir = java.io.File(context.filesDir, "family-archive").apply { mkdirs() }
                val destination = java.io.File(archiveDir, "${System.currentTimeMillis()}-${displayName}")
                val digest = java.security.MessageDigest.getInstance("SHA-256")
                var copied = 0L
                context.contentResolver.openInputStream(uri)?.use { input ->
                    destination.outputStream().buffered().use { output ->
                        val buffer = ByteArray(64 * 1024)
                        while (true) {
                            val count = input.read(buffer)
                            if (count < 0) break
                            output.write(buffer, 0, count)
                            digest.update(buffer, 0, count)
                            copied += count
                        }
                    }
                } ?: throw IllegalStateException("Источник не открылся")
                db.add(ArchiveItem(uri.toString(), displayName, file?.type ?: "application/octet-stream", System.currentTimeMillis(), destination.absolutePath, digest.digest().joinToString("") { "%02x".format(it) }, copied))
                imported++
            }.onFailure { message = "Не удалось добавить файл: ${it.message ?: "ошибка доступа"}" }
        }
        archive.clear(); archive.addAll(db.all())
        if (uris.isNotEmpty()) message = "Импортировано: $imported из ${uris.size}. Созданы локальные копии; облачная синхронизация не включена."
    }
    LaunchedEffect(Unit) { archive.addAll(db.all()) }
    val thermal = remember {
        val pm = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        if (android.os.Build.VERSION.SDK_INT >= 29) when (pm.currentThermalStatus) {
            PowerManager.THERMAL_STATUS_NONE -> "Нормальная температура"
            PowerManager.THERMAL_STATUS_LIGHT -> "Небольшой нагрев"
            PowerManager.THERMAL_STATUS_MODERATE -> "Умеренный нагрев"
            PowerManager.THERMAL_STATUS_SEVERE -> "Высокий нагрев"
            PowerManager.THERMAL_STATUS_CRITICAL -> "Критический нагрев"
            PowerManager.THERMAL_STATUS_EMERGENCY -> "Аварийный нагрев"
            else -> "Состояние температуры неизвестно"
        } else "Контроль температуры недоступен на этой версии Android"
    }
    MaterialTheme {
        Scaffold(
            floatingActionButton = {
                Box {
                    FloatingActionButton(onClick = { toolsExpanded = true }) { Text("＋") }
                    DropdownMenu(expanded = toolsExpanded, onDismissRequest = { toolsExpanded = false }) {
                        DropdownMenuItem(text = { Text("Снять фото") }, onClick = {
                            toolsExpanded = false
                            runCatching {
                                val directory = java.io.File(context.filesDir, "family-archive").apply { mkdirs() }
                                val target = java.io.File.createTempFile("camera-", ".jpg", directory)
                                cameraTarget = target
                                val uri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", target)
                                camera.launch(uri)
                            }.onFailure { message = "Не удалось открыть камеру: ${it.message ?: "ошибка доступа"}" }
                        })
                        DropdownMenuItem(text = { Text("Открыть медиатеку") }, onClick = { toolsExpanded = false; page = "Медиатека" })
                        DropdownMenuItem(text = { Text("Добавить материалы") }, onClick = {
                            toolsExpanded = false
                            page = "Семья"
                            picker.launch(arrayOf("*/*"))
                        })
                        DropdownMenuItem(text = { Text("Открыть путешествия") }, onClick = {
                            toolsExpanded = false
                            page = "Путешествия"
                        })
                        DropdownMenuItem(text = { Text("Состояние устройства") }, onClick = {
                            toolsExpanded = false
                            page = "Система"
                        })
                    }
                }
            }
        ) { padding ->
            Surface(Modifier.fillMaxSize().padding(padding)) {
                Column(Modifier.fillMaxSize().padding(horizontal = 14.dp, vertical = 10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("KOMAROVA_CORE", style = MaterialTheme.typography.titleLarge)
                    Text("Ира Комарова · личное пространство", style = MaterialTheme.typography.bodyMedium)
                    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        sections.forEach { section ->
                            FilterChip(selected = page == section, onClick = { page = section }, label = { Text(section) })
                        }
                    }
                    Divider()
                    Box(Modifier.fillMaxWidth().weight(1f)) {
                        when (page) {
                            "Пространства" -> NativeSpaces(onOpen = { route ->
                                context.startActivity(Intent(context, MainActivity::class.java).putExtra("kc_route", route))
                            })
                            "Главная" -> Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                Text("Семейный мир", style = MaterialTheme.typography.headlineSmall)
                                Text("Фотографии, путешествия, книги и творчество в одном спокойном пространстве.")
                                Card(Modifier.fillMaxWidth()) { Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text("Приватность и контроль", style = MaterialTheme.typography.titleMedium)
                                    Text("Файлы открываются только после твоего выбора. Автоматическая отправка данных отключена.")
                                } }
                                Button(onClick = { page = "Семья" }) { Text("Открыть семейный архив") }
                            }
                            "Семья" -> Column(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("Семейный архив · ${archive.size} записей", style = MaterialTheme.typography.titleMedium)
                                Button(onClick = { picker.launch(arrayOf("*/*")) }) { Text("＋ Добавить файлы") }
                                Text(message, style = MaterialTheme.typography.bodySmall)
                                LazyColumn(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    items(archive, key = { it.uri }) { item ->
                                        Card(Modifier.fillMaxWidth()) { Row(Modifier.padding(12.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                                            Column(Modifier.weight(1f)) {
                                                Text(item.name)
                                                Text(item.mime + " · " + item.sizeBytes + " байт · SHA-256 " + item.sha256.take(12), style = MaterialTheme.typography.bodySmall)
                                            }
                                            Button(onClick = {
                                                val localFile = java.io.File(item.localPath)
                                                val contentUri = if (localFile.exists()) androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", localFile) else Uri.parse(item.uri)
                                                val intent = Intent(Intent.ACTION_VIEW).apply { setDataAndType(contentUri, item.mime); addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION) }
                                                runCatching { context.startActivity(intent) }.onFailure { message = "Нет приложения для открытия этого файла." }
                                            }) { Text("Открыть") }
                                        } }
                                    }
                                }
                            }
                            "Медиатека" -> NativeMediaWorkspace(archive)
                            "Путешествия" -> NativeTravelMap()
                            "Книги" -> NativeBooksLibrary()
                            "Музыка" -> NativeMusicPlayer(archive)
                            "Творчество" -> NativeInfo("Творческое пространство", "Раздел подготовлен для галереи, рисунков, фотографий, заметок и авторских проектов. Публикация и облачная синхронизация пока не подключены.")
                            else -> NativeInfo("Состояние устройства", "Режим: локальный\n$thermal\nОблачная синхронизация: не подключена")
                        }
                    }
                    Text("Локальные данные остаются на устройстве до явного экспорта.", style = MaterialTheme.typography.labelSmall)
                }
            }
        }
    }
}

@Composable
private fun NativeInfo(title: String, body: String) {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(title, style = MaterialTheme.typography.headlineSmall)
        Text(body)
    }
}

private data class NativeSpaceLink(val group: String, val title: String, val description: String, val route: String)

@Composable
private fun NativeSpaces(onOpen: (String) -> Unit) {
    val links = listOf(
        NativeSpaceLink("АНАЛИТИКА И ЗДОРОВЬЕ", "Показатели здоровья", "Пульс, давление, SpO₂ и история измерений", "/health/"),
        NativeSpaceLink("АНАЛИТИКА И ЗДОРОВЬЕ", "Йога и движение", "Йога, растяжка, дыхание, прогулки и тренировки", "/movement/"),
        NativeSpaceLink("АНАЛИТИКА И ЗДОРОВЬЕ", "Питание и рацион", "Дневник еды, продукты и планирование рациона", "/health/#nutrition"),
        NativeSpaceLink("АНАЛИТИКА И ЗДОРОВЬЕ", "Медицинские анализы", "Результаты исследований и динамика показателей", "/health/#lab-results"),
        NativeSpaceLink("АНАЛИТИКА И ЗДОРОВЬЕ", "Лекарства и назначения", "Личный список препаратов и расписание приёма", "/health/#medication-plan"),
        NativeSpaceLink("АНАЛИТИКА И ЗДОРОВЬЕ", "Семейный доктор", "Отдельный медицинский архив и документы", "/health/#medical-record"),
        NativeSpaceLink("АНАЛИТИКА И ЗДОРОВЬЕ", "Сон и восстановление", "Дневник сна и самочувствия", "/health/#sleep-log"),
        NativeSpaceLink("АНАЛИТИКА И ЗДОРОВЬЕ", "Вода и водный баланс", "Учёт выпитой воды", "/movement/"),
        NativeSpaceLink("АНАЛИТИКА И ЗДОРОВЬЕ", "Общая аналитика", "Динамика показателей и активности", "/health/#health-trends-title"),
        NativeSpaceLink("ЛИЧНЫЙ ПРЕДСКАЗАТЕЛЬ", "Гороскоп", "Личный прогноз и настройки", "/horoscope/"),
        NativeSpaceLink("ЛИЧНЫЙ ПРЕДСКАЗАТЕЛЬ", "Таро", "Колода, расклады и история", "/sky-atlas/"),
        NativeSpaceLink("ЛИЧНЫЙ ПРЕДСКАЗАТЕЛЬ", "Сны", "Личный дневник и толкование снов", "/dreams/"),
        NativeSpaceLink("ЛИЧНЫЙ ПРЕДСКАЗАТЕЛЬ", "Небесная карта и обсерватория", "Космос и наблюдения", "/observatory/"),
        NativeSpaceLink("МОИ ХОЛСТЫ И ТВОРЧЕСТВО", "IRA ART SPACE", "Собственные рисунки, оригиналы и версии работ", "/ira-art/"),
        NativeSpaceLink("МОИ ХОЛСТЫ И ТВОРЧЕСТВО", "Художественная галерея", "Авторские коллекции и проекты", "/art-gallery/"),
        NativeSpaceLink("МОИ ХОЛСТЫ И ТВОРЧЕСТВО", "Картина по номерам", "Создание схем и сохранение в библиотеку работ", "/ira-art/#pbn-title"),
        NativeSpaceLink("СЕМЬЯ И ПАМЯТЬ", "Семейный архив", "Фотографии, видео и документы", "/media/"),
        NativeSpaceLink("СЕМЬЯ И ПАМЯТЬ", "Семейная история", "События, поколения и семейные записи", "/family-board/"),
        NativeSpaceLink("КНИГИ И МУЗЫКА", "Электронные книги и аудиокниги", "Личная библиотека", "/books/"),
        NativeSpaceLink("КНИГИ И МУЗЫКА", "Музыка и плеер", "Музыкальная комната", "/music/"),
        NativeSpaceLink("ПУТЕШЕСТВИЯ И ГОРОДА", "Путешествия", "Города, маршруты и места", "/travel/"),
        NativeSpaceLink("ПУТЕШЕСТВИЯ И ГОРОДА", "Картография", "Карты и география", "/cartography/"),
        NativeSpaceLink("ПОВСЕДНЕВНЫЕ ИНСТРУМЕНТЫ", "Календарь", "Семейные события и даты", "/events/"),
        NativeSpaceLink("ПОВСЕДНЕВНЫЕ ИНСТРУМЕНТЫ", "Задачи и заметки", "Планы и личные записи", "/tasks/"),
        NativeSpaceLink("ПОВСЕДНЕВНЫЕ ИНСТРУМЕНТЫ", "Документы и настройки", "Личные материалы и параметры", "/settings/")
    )
    LazyColumn(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        var currentGroup = ""
        links.forEach { link ->
            if (link.group != currentGroup) {
                item(key = "group-" + link.group) {
                    Text(link.group, style = MaterialTheme.typography.labelLarge, modifier = Modifier.padding(top = 10.dp, bottom = 2.dp))
                }
                currentGroup = link.group
            }
            item(key = link.title) {
                Card(Modifier.fillMaxWidth().clickable { onOpen(link.route) }) {
                    Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(link.title, style = MaterialTheme.typography.titleMedium)
                        Text(link.description, style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }
    }
}
