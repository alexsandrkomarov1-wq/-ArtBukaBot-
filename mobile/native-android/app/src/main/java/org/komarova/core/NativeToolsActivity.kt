package org.komarova.core

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

private data class LocalEntry(
    val id: Long,
    val module: String,
    val title: String,
    val body: String,
    val date: String,
    val done: Boolean
)

private class LocalToolsDb(context: Context, moduleName: String) : SQLiteOpenHelper(context, "komarova_${moduleName}_local.db", null, 1) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE entries (id INTEGER PRIMARY KEY AUTOINCREMENT, module TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', date TEXT NOT NULL DEFAULT '', done INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)")
        db.execSQL("CREATE INDEX entries_module_idx ON entries(module, created_at DESC)")
    }
    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) = Unit

    fun all(module: String): List<LocalEntry> {
        val result = mutableListOf<LocalEntry>()
        readableDatabase.query("entries", arrayOf("id", "module", "title", "body", "date", "done"), "module=?", arrayOf(module), null, null, "created_at DESC").use { c ->
            while (c.moveToNext()) result += LocalEntry(c.getLong(0), c.getString(1), c.getString(2), c.getString(3), c.getString(4), c.getInt(5) != 0)
        }
        return result
    }

    fun save(entry: LocalEntry) {
        val values = ContentValues().apply {
            put("module", entry.module); put("title", entry.title); put("body", entry.body)
            put("date", entry.date); put("done", if (entry.done) 1 else 0); put("created_at", System.currentTimeMillis())
        }
        if (entry.id == 0L) writableDatabase.insertOrThrow("entries", null, values)
        else writableDatabase.update("entries", values, "id=?", arrayOf(entry.id.toString()))
    }

    fun setDone(id: Long, done: Boolean) {
        writableDatabase.execSQL("UPDATE entries SET done=? WHERE id=?", arrayOf(if (done) 1 else 0, id))
    }

    fun delete(id: Long) {
        writableDatabase.delete("entries", "id=?", arrayOf(id.toString()))
    }
}

class NativeToolsActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { LocalToolsScreen(onClose = { finish() }) }
    }
}

private data class ToolModule(val key: String, val title: String, val description: String)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun LocalToolsScreen(onClose: () -> Unit) {
    val context = LocalContext.current
    val modules = listOf(
        ToolModule("notes", "Заметки", "Личные записи, идеи и списки."),
        ToolModule("calendar", "Календарь", "События и даты на устройстве."),
        ToolModule("tasks", "Задачи", "Дела, сроки и отметки выполнения.")
    )
    var selected by remember { mutableStateOf("notes") }
    val db = remember(selected) { LocalToolsDb(context, selected) }
    val entries = remember { mutableStateListOf<LocalEntry>() }
    var error by remember { mutableStateOf("") }
    var editing by remember { mutableStateOf<LocalEntry?>(null) }
    var showEditor by remember { mutableStateOf(false) }

    fun reload() {
        try {
            entries.clear()
            entries.addAll(db.all(selected))
            error = ""
        } catch (e: Exception) {
            error = "Не удалось открыть раздел «$selected»: ${e.message ?: "ошибка локальной базы"}"
        }
    }

    LaunchedEffect(selected) { reload() }

    MaterialTheme {
        Scaffold(
            floatingActionButton = {
                FloatingActionButton(onClick = { editing = null; showEditor = true }) { Text("+") }
            }
        ) { padding ->
            BoxWithConstraints(Modifier.fillMaxSize().padding(padding)) {
                val wide = maxWidth >= 700.dp
                if (wide) {
                    Row(Modifier.fillMaxSize().padding(20.dp), horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                        Column(Modifier.weight(0.34f), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Text("KOMAROVA_CORE", style = MaterialTheme.typography.labelLarge)
                            Text("Локальные приложения", style = MaterialTheme.typography.headlineSmall)
                            Text("Данные хранятся на этом устройстве. Подключение к облаку не требуется.")
                            modules.forEach { module ->
                                Card(Modifier.fillMaxWidth()) {
                                    Column(Modifier.fillMaxWidth().padding(12.dp)) {
                                        Text(module.title, style = MaterialTheme.typography.titleMedium)
                                        Text(module.description, style = MaterialTheme.typography.bodySmall)
                                        Button(onClick = { selected = module.key }) { Text(if (selected == module.key) "Открыто" else "Открыть") }
                                    }
                                }
                            }
                            Button(onClick = { onClose() }) { Text("← Назад") }
                        }
                        ModuleEntries(selected, modules, entries, error, onAdd = { editing = null; showEditor = true }, onEdit = { editing = it; showEditor = true }, onToggle = { item, checked ->
                            runCatching { db.setDone(item.id, checked); reload() }.onFailure { error = "Не удалось обновить запись: ${it.message}" }
                        }, onDelete = { item ->
                            runCatching { db.delete(item.id); reload() }.onFailure { error = "Не удалось удалить запись: ${it.message}" }
                        }, modifier = Modifier.weight(0.66f))
                    }
                } else {
                    Column(Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(onClick = onClose) { Text("← Назад") }
                            Column {
                                Text("KOMAROVA_CORE", style = MaterialTheme.typography.labelLarge)
                                Text("Локальные приложения", style = MaterialTheme.typography.titleLarge)
                            }
                        }
                        TabRow(selectedTabIndex = modules.indexOfFirst { it.key == selected }.coerceAtLeast(0)) {
                            modules.forEach { module ->
                                Tab(selected = selected == module.key, onClick = { selected = module.key }, text = { Text(module.title) })
                            }
                        }
                        ModuleEntries(selected, modules, entries, error, onAdd = { editing = null; showEditor = true }, onEdit = { editing = it; showEditor = true }, onToggle = { item, checked ->
                            runCatching { db.setDone(item.id, checked); reload() }.onFailure { error = "Не удалось обновить запись: ${it.message}" }
                        }, onDelete = { item ->
                            runCatching { db.delete(item.id); reload() }.onFailure { error = "Не удалось удалить запись: ${it.message}" }
                        }, modifier = Modifier.weight(1f))
                    }
                }
            }
        }
    }

    if (showEditor) {
        EntryEditor(
            moduleTitle = modules.first { it.key == selected }.title,
            initial = editing,
            onDismiss = { showEditor = false },
            onSave = { title, body, date ->
                try {
                    db.save(LocalEntry(editing?.id ?: 0L, selected, title.trim(), body.trim(), date.trim(), editing?.done ?: false))
                    showEditor = false
                    reload()
                } catch (e: Exception) {
                    error = "Не удалось сохранить запись: ${e.message ?: "ошибка локальной базы"}"
                }
            }
        )
    }
}

@Composable
private fun ModuleEntries(
    selected: String,
    modules: List<ToolModule>,
    entries: List<LocalEntry>,
    error: String,
    onAdd: () -> Unit,
    onEdit: (LocalEntry) -> Unit,
    onToggle: (LocalEntry, Boolean) -> Unit,
    onDelete: (LocalEntry) -> Unit,
    modifier: Modifier = Modifier
) {
    val module = modules.first { it.key == selected }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(module.title, style = MaterialTheme.typography.headlineSmall)
        Text(module.description)
        if (error.isNotBlank()) Text(error, color = MaterialTheme.colorScheme.error)
        if (entries.isEmpty()) Text("Пока записей нет. Нажми «Добавить», чтобы создать первую.")
        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(entries, key = { it.id }) { item ->
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(item.title, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                            if (selected == "tasks") Checkbox(checked = item.done, onCheckedChange = { onToggle(item, it) })
                        }
                        if (item.date.isNotBlank()) Text("Дата: ${item.date}", style = MaterialTheme.typography.labelMedium)
                        if (item.body.isNotBlank()) Text(item.body)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            TextButton(onClick = { onEdit(item) }) { Text("Изменить") }
                            TextButton(onClick = { onDelete(item) }) { Text("Удалить") }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun EntryEditor(
    moduleTitle: String,
    initial: LocalEntry?,
    onDismiss: () -> Unit,
    onSave: (String, String, String) -> Unit
) {
    var title by remember(initial) { mutableStateOf(initial?.title ?: "") }
    var body by remember(initial) { mutableStateOf(initial?.body ?: "") }
    var date by remember(initial) { mutableStateOf(initial?.date ?: "") }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(if (initial == null) "Новая запись · $moduleTitle" else "Изменить запись") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("Название") }, singleLine = true)
                OutlinedTextField(value = date, onValueChange = { date = it }, label = { Text("Дата (необязательно)") }, singleLine = true)
                OutlinedTextField(value = body, onValueChange = { body = it }, label = { Text("Описание") }, minLines = 3)
            }
        },
        confirmButton = { Button(onClick = { if (title.isNotBlank()) onSave(title, body, date) }, enabled = title.isNotBlank()) { Text("Сохранить") } },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Отмена") } }
    )
}
