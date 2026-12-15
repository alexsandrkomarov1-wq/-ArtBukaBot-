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
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.weight
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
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

data class ArchiveItem(val uri: String, val name: String, val mime: String, val addedAt: Long)

class ArchiveDb(context: Context) : SQLiteOpenHelper(context, "komarova_archive.db", null, 1) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE archive_items(uri TEXT PRIMARY KEY, name TEXT NOT NULL, mime TEXT NOT NULL, added_at INTEGER NOT NULL)")
    }
    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) = Unit
    fun add(item: ArchiveItem) {
        val values = ContentValues().apply {
            put("uri", item.uri); put("name", item.name); put("mime", item.mime); put("added_at", item.addedAt)
        }
        writableDatabase.insertWithOnConflict("archive_items", null, values, SQLiteDatabase.CONFLICT_REPLACE)
    }
    fun all(): List<ArchiveItem> {
        val result = mutableListOf<ArchiveItem>()
        readableDatabase.rawQuery("SELECT uri,name,mime,added_at FROM archive_items ORDER BY added_at DESC", null).use { c ->
            while (c.moveToNext()) result += ArchiveItem(c.getString(0), c.getString(1), c.getString(2), c.getLong(3))
        }
        return result
    }
}

class MainActivity : ComponentActivity() {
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
    var page by remember { mutableStateOf("Главная") }
    var message by remember { mutableStateOf("Локальный режим готов. Файлы остаются на этом устройстве.") }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
        uris.forEach { uri ->
            runCatching {
                context.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
                val file = DocumentFile.fromSingleUri(context, uri)
                db.add(ArchiveItem(uri.toString(), file?.name ?: "Файл", file?.type ?: "application/octet-stream", System.currentTimeMillis()))
            }.onFailure { message = "Не удалось добавить файл: ${it.message ?: "ошибка доступа"}" }
        }
        archive.clear(); archive.addAll(db.all())
        if (uris.isNotEmpty()) message = "Добавлено файлов: ${uris.size}. Оригиналы не копировались и не отправлялись в облако."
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
            bottomBar = {
                NavigationBar {
                    listOf("Главная", "Архив", "Путешествия", "Библиотека", "Музыка", "Система").forEach { label ->
                        NavigationBarItem(selected = page == label, onClick = { page = label }, icon = {}, label = { Text(label) })
                    }
                }
            }
        ) { padding ->
            Surface(Modifier.fillMaxSize().padding(padding)) {
                Column(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    Text("KOMAROVA_CORE", style = MaterialTheme.typography.headlineMedium)
                    Text("Ира Комарова · Нативное приложение Android", style = MaterialTheme.typography.titleMedium)
                    when (page) {
                        "Главная" -> {
                            Text("Семейный мир. Локальная библиотека и культурные маршруты.")
                            Card(Modifier.fillMaxWidth()) { Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("Приватность и контроль")
                                Text("Файлы открываются только после твоего выбора. Автоматическая отправка данных отключена.")
                            } }
                            Button(onClick = { page = "Архив" }) { Text("Открыть семейный архив") }
                        }
                        "Архив" -> {
                            Text("Локальный архив · ${archive.size} записей")
                            Button(onClick = { picker.launch(arrayOf("*/*")) }) { Text("＋ Добавить файлы с устройства") }
                            Text(message)
                            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                items(archive, key = { it.uri }) { item ->
                                    Card(Modifier.fillMaxWidth()) { Row(Modifier.padding(12.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                                        Column(Modifier.weight(1f)) { Text(item.name); Text(item.mime, style = MaterialTheme.typography.bodySmall) }
                                        Button(onClick = {
                                            val intent = Intent(Intent.ACTION_VIEW).apply { setDataAndType(Uri.parse(item.uri), item.mime); addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION) }
                                            runCatching { context.startActivity(intent) }.onFailure { message = "Нет приложения для открытия этого файла." }
                                        }) { Text("Открыть") }
                                    } }
                                }
                            }
                        }
                        "Путешествия" -> NativeInfo("Путешествия", "Раздел подготовлен под нативные карты и маршруты. Онлайн-карты и GPS пока не подключены.")
                        "Библиотека" -> NativeInfo("Книги и истории", "Нативная библиотека будет использовать локальные записи и файлы. Синхронизация пока не подключена.")
                        "Музыка" -> NativeInfo("Музыка", "Локальные аудиофайлы можно добавить в архив. Фоновый музыкальный плеер ещё не реализован.")
                        else -> NativeInfo("Состояние устройства", "Режим: локальный\n$thermal\nОблачная синхронизация: не подключена")
                    }
                    Text("KOMAROVA_CORE · LOCAL-FIRST", style = MaterialTheme.typography.labelSmall)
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
