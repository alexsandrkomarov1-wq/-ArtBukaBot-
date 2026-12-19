package org.komarova.core

import android.content.ContentValues
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas as AndroidCanvas
import android.graphics.Paint as AndroidPaint
import android.graphics.Rect
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.border
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Slider
import androidx.compose.material3.TextField
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.graphics.StrokeCap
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
    val sections = listOf("Главная", "Семья", "Медиатека", "Путешествия", "Книги", "Музыка", "Творчество", "Система")
    var page by remember { mutableStateOf("Семья") }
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
                    Button(onClick = { (context as? ComponentActivity)?.finish() }) { Text("← Пространства") }
                    Text("ЛОКАЛЬНЫЙ СЕМЕЙНЫЙ АРХИВ", style = MaterialTheme.typography.titleLarge)
                    Text("Ира Комарова · файлы остаются на устройстве", style = MaterialTheme.typography.bodyMedium)
                    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        sections.forEach { section ->
                            FilterChip(selected = page == section, onClick = { page = section }, label = { Text(section) })
                        }
                    }
                    Divider()
                    Box(Modifier.fillMaxWidth().weight(1f)) {
                        when (page) {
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
                            "Творчество" -> NativeArtStudio()
                            else -> NativeSystemWorkspace(thermal)
                        }
                    }
                    Text("Локальные данные остаются на устройстве до явного экспорта.", style = MaterialTheme.typography.labelSmall)
                }
            }
        }
    }
}


@Composable
private fun NativeSystemWorkspace(thermal: String) {
    val context = LocalContext.current
    var status by remember { mutableStateOf("Канал обновлений: GitHub Releases. Нажмите «Проверить обновления».") }
    var downloadUrl by remember { mutableStateOf<String?>(null) }
    var remoteVersion by remember { mutableStateOf("") }
    var checking by remember { mutableStateOf(false) }

    fun checkRelease() {
        if (checking) return
        checking = true
        downloadUrl = null
        status = "Проверяем опубликованные Android-релизы GitHub…"
        Thread {
            try {
                val connection = (java.net.URL("https://api.github.com/repos/alexsandrkomarov1-wq/-ArtBukaBot-/releases?per_page=100").openConnection() as java.net.HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = 12000
                    readTimeout = 12000
                    setRequestProperty("Accept", "application/vnd.github+json")
                    setRequestProperty("X-GitHub-Api-Version", "2022-11-28")
                }
                val payload = try {
                    if (connection.responseCode !in 200..299) throw IllegalStateException("GitHub HTTP ${connection.responseCode}")
                    connection.inputStream.bufferedReader().use { it.readText() }
                } finally {
                    connection.disconnect()
                }
                val releases = org.json.JSONArray(payload)
                var selectedTag = ""
                var selectedCode = -1
                var selectedName = ""
                var selectedUrl: String? = null
                for (index in 0 until releases.length()) {
                    val release = releases.getJSONObject(index)
                    if (release.optBoolean("draft") || release.optBoolean("prerelease")) continue
                    val tag = release.optString("tag_name")
                    if (!tag.startsWith("android-v")) continue
                    val match = Regex("-code([0-9]+)-run[0-9]+$").find(tag) ?: continue
                    val code = match.groupValues[1].toIntOrNull() ?: continue
                    if (code <= selectedCode) continue
                    val assets = release.optJSONArray("assets") ?: continue
                    for (assetIndex in 0 until assets.length()) {
                        val asset = assets.getJSONObject(assetIndex)
                        if (asset.optString("name") == "Ira-Komarova-Android-Release.apk") {
                            selectedCode = code
                            selectedTag = tag
                            selectedName = release.optString("name", tag)
                            selectedUrl = asset.optString("browser_download_url").takeIf { it.startsWith("https://") }
                            break
                        }
                    }
                }
                val installedCode = context.packageManager.getPackageInfo(context.packageName, 0).versionCode.toLong()
                val resolvedUrl = selectedUrl
                (context as? ComponentActivity)?.runOnUiThread {
                    checking = false
                    if (resolvedUrl == null || selectedCode < 0) {
                        status = "В GitHub Releases пока нет опубликованного Android APK. Сборка Actions сама по себе не считается релизом."
                    } else if (selectedCode <= installedCode) {
                        remoteVersion = selectedName
                        status = "Установлена актуальная версия. GitHub Release: $selectedTag (versionCode $selectedCode)."
                    } else {
                        remoteVersion = selectedName
                        downloadUrl = selectedUrl
                        status = "Доступно обновление: $selectedTag (versionCode $selectedCode). Текущая версия: $installedCode."
                    }
                }
            } catch (error: Exception) {
                (context as? ComponentActivity)?.runOnUiThread {
                    checking = false
                    status = "Не удалось проверить GitHub Releases: ${error.message ?: "ошибка сети"}"
                }
            }
        }.start()
    }

    Column(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Состояние устройства", style = MaterialTheme.typography.headlineSmall)
        Text("Режим: локальный\n$thermal\nОблачная синхронизация: не подключена")
        Divider()
        Text("Обновление приложения", style = MaterialTheme.typography.titleMedium)
        Text("Источник: GitHub Releases. Actions Artifacts не используются как канал установки.")
        Button(onClick = { checkRelease() }, enabled = !checking) {
            Text(if (checking) "Проверяем…" else "Проверить обновления")
        }
        Text(status, style = MaterialTheme.typography.bodySmall)
        if (downloadUrl != null) {
            Button(onClick = {
                runCatching {
                    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(downloadUrl)))
                }.onFailure { status = "Не удалось открыть загрузку APK: ${it.message ?: "ошибка"}" }
            }) { Text("Загрузить APK из GitHub Release") }
            Text("После загрузки Android попросит подтвердить установку обновления. Не удаляйте старое приложение: установщик должен обновить его поверх, сохранив данные.")
        }
        Text("Канал: https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/releases", style = MaterialTheme.typography.labelSmall)
    }
}

@Composable
private fun NativeInfo(title: String, body: String) {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(title, style = MaterialTheme.typography.headlineSmall)
        Text(body)
    }
}


private data class NativeArtStroke(val points: List<Offset>, val color: Color, val width: Float)

@Composable
private fun NativeArtStudio() {
    val context = LocalContext.current
    val artDir = remember { java.io.File(context.filesDir, "ira-art-native").apply { mkdirs() } }
    val strokes = remember { mutableStateListOf<NativeArtStroke>() }
    val redo = remember { mutableStateListOf<NativeArtStroke>() }
    val livePoints = remember { mutableStateListOf<Offset>() }
    var selectedColor by remember { mutableStateOf(Color(0xFF342A40)) }
    var brushWidth by remember { mutableStateOf(7f) }
    var erasing by remember { mutableStateOf(false) }
    var canvasSize by remember { mutableStateOf(IntSize(1200, 900)) }
    var importedBitmap by remember { mutableStateOf<Bitmap?>(null) }
    var title by remember { mutableStateOf("Моя работа") }
    var status by remember { mutableStateOf("Холст готов. Рисунки сохраняются локально на устройстве.") }
    var savedFiles by remember { mutableStateOf(artDir.listFiles { file -> file.extension.equals("png", true) }?.sortedByDescending { it.lastModified() } ?: emptyList()) }

    val imagePicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) runCatching {
            context.contentResolver.openInputStream(uri).use { stream -> importedBitmap = BitmapFactory.decodeStream(stream) }
            status = if (importedBitmap != null) "Изображение добавлено как основа холста. Оригинальный файл не изменён." else "Не удалось прочитать изображение."
        }.onFailure { status = "Ошибка импорта: ${it.message}" }
    }

    fun saveArtwork() {
        runCatching {
            val width = canvasSize.width.coerceAtLeast(1)
            val height = canvasSize.height.coerceAtLeast(1)
            val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
            val canvas = AndroidCanvas(bitmap)
            canvas.drawColor(android.graphics.Color.WHITE)
            importedBitmap?.let { source ->
                val paint = AndroidPaint(AndroidPaint.ANTI_ALIAS_FLAG or AndroidPaint.FILTER_BITMAP_FLAG)
                canvas.drawBitmap(source, null, Rect(0, 0, width, height), paint)
            }
            (strokes.toList() + if (livePoints.size > 1) listOf(NativeArtStroke(livePoints.toList(), selectedColor, brushWidth)) else emptyList()).forEach { stroke ->
                val paint = AndroidPaint(AndroidPaint.ANTI_ALIAS_FLAG).apply {
                    color = stroke.color.toArgb()
                    style = AndroidPaint.Style.STROKE
                    strokeWidth = stroke.width
                    strokeCap = AndroidPaint.Cap.ROUND
                    strokeJoin = AndroidPaint.Join.ROUND
                }
                if (stroke.points.size == 1) canvas.drawPoint(stroke.points.first().x, stroke.points.first().y, paint)
                else {
                    val path = android.graphics.Path()
                    stroke.points.forEachIndexed { index, point ->
                        if (index == 0) path.moveTo(point.x, point.y) else path.lineTo(point.x, point.y)
                    }
                    canvas.drawPath(path, paint)
                }
            }
            val safeTitle = title.trim().ifBlank { "Моя работа" }.replace(Regex("[^A-Za-zА-Яа-яЁё0-9._ -]"), "_").take(70)
            val file = java.io.File(artDir, "${System.currentTimeMillis()}-$safeTitle.png")
            file.outputStream().buffered().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
            savedFiles = artDir.listFiles { item -> item.extension.equals("png", true) }?.sortedByDescending { it.lastModified() } ?: emptyList()
            status = "Сохранено: ${file.name}. Создан отдельный файл, прежние работы не перезаписаны."
        }.onFailure { status = "Не удалось сохранить холст: ${it.message}" }
    }

    Column(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("IRA ART SPACE", style = MaterialTheme.typography.headlineSmall)
        Text("Нативная художественная мастерская · локальная библиотека")
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            OutlinedButton(onClick = { if (strokes.isNotEmpty()) { redo.add(strokes.removeAt(strokes.lastIndex)); status = "Последний штрих отменён." } }, enabled = strokes.isNotEmpty()) { Text("↶ Отмена") }
            OutlinedButton(onClick = { if (redo.isNotEmpty()) { strokes.add(redo.removeAt(redo.lastIndex)); status = "Штрих восстановлен." } }, enabled = redo.isNotEmpty()) { Text("↷ Повтор") }
            OutlinedButton(onClick = { imagePicker.launch("image/*") }) { Text("＋ Фото") }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf(Color(0xFF342A40), Color(0xFF8A5A72), Color(0xFFB88A42), Color(0xFF315B62), Color(0xFF202020), Color(0xFF2D6CDF), Color(0xFFB83B36), Color.White).forEach { color ->
                Box(Modifier.size(30.dp).background(color, androidx.compose.foundation.shape.CircleShape)
                    .border(1.dp, Color(0xFFB9B0BC), androidx.compose.foundation.shape.CircleShape)
                    .clickable { selectedColor = color; erasing = false })
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = { erasing = !erasing; selectedColor = if (erasing) Color.White else Color(0xFF342A40) }) { Text(if (erasing) "Ластик включён" else "Ластик") }
            Text("Размер кисти: ${brushWidth.toInt()}")
        }
        Slider(value = brushWidth, onValueChange = { brushWidth = it }, valueRange = 2f..36f)
        Canvas(Modifier.fillMaxWidth().aspectRatio(4f / 3f).background(Color.White).border(1.dp, Color(0xFFD8CEDB))
            .onSizeChanged { canvasSize = it }
            .pointerInput(selectedColor, brushWidth, erasing) {
                detectDragGestures(
                    onDragStart = { point -> livePoints.clear(); livePoints.add(point) },
                    onDrag = { change, _ -> livePoints.add(change.position); change.consume() },
                    onDragEnd = {
                        if (livePoints.isNotEmpty()) {
                            strokes.add(NativeArtStroke(livePoints.toList(), if (erasing) Color.White else selectedColor, brushWidth))
                            redo.clear()
                            livePoints.clear()
                        }
                    },
                    onDragCancel = { livePoints.clear() }
                )
            }) {
            importedBitmap?.let { drawImage(it.asImageBitmap(), dstSize = IntSize(size.width.toInt(), size.height.toInt())) }
            (strokes.toList() + if (livePoints.isNotEmpty()) listOf(NativeArtStroke(livePoints.toList(), if (erasing) Color.White else selectedColor, brushWidth)) else emptyList()).forEach { stroke ->
                if (stroke.points.size == 1) drawCircle(stroke.color, radius = stroke.width / 2f, center = stroke.points.first())
                else {
                    val path = Path().apply {
                        moveTo(stroke.points.first().x, stroke.points.first().y)
                        stroke.points.drop(1).forEach { lineTo(it.x, it.y) }
                    }
                    drawPath(path, stroke.color, style = Stroke(width = stroke.width, cap = StrokeCap.Round))
                }
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = { saveArtwork() }) { Text("Сохранить PNG") }
            OutlinedButton(onClick = { strokes.clear(); livePoints.clear(); importedBitmap = null; redo.clear(); status = "Создан чистый холст. Сохранённые работы не затронуты." }) { Text("Новый холст") }
        }
        TextField(value = title, onValueChange = { title = it }, label = { Text("Название картины") }, singleLine = true, modifier = Modifier.fillMaxWidth())
        Text(status, style = MaterialTheme.typography.bodySmall)
        Divider()
        Text("Мои сохранённые работы · ${savedFiles.size}", style = MaterialTheme.typography.titleMedium)
        LazyColumn(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            items(savedFiles, key = { it.absolutePath }) { file ->
                Card(Modifier.fillMaxWidth()) {
                    Row(Modifier.fillMaxWidth().padding(10.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                        Column(Modifier.weight(1f)) {
                            Text(file.nameWithoutExtension, style = MaterialTheme.typography.titleSmall)
                            Text("${file.length()} байт · PNG · локальная копия", style = MaterialTheme.typography.bodySmall)
                        }
                        OutlinedButton(onClick = {
                            runCatching {
                                val uri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", file)
                                context.startActivity(Intent(Intent.ACTION_VIEW).setDataAndType(uri, "image/png").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))
                            }.onFailure { status = "Не удалось открыть картину: ${it.message}" }
                        }) { Text("Открыть") }
                    }
                }
            }
        }
        Text("Работы хранятся в закрытой папке приложения ira-art-native. Они не отправляются в облако и не попадают в публичный репозиторий.", style = MaterialTheme.typography.labelSmall)
    }
}

