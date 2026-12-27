package org.komarova.core

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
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

private data class LibraryBook(
    val id: Long,
    val title: String,
    val author: String,
    val status: String,
    val page: Int,
    val note: String,
    val updatedAt: Long
)

private class BooksDb(context: Context) : SQLiteOpenHelper(context, "komarova_books.db", null, 1) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE books(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT NOT NULL,author TEXT NOT NULL DEFAULT '',status TEXT NOT NULL,page INTEGER NOT NULL DEFAULT 0,note TEXT NOT NULL DEFAULT '',updated_at INTEGER NOT NULL)")
    }
    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) = Unit
    fun all(query: String): List<LibraryBook> {
        val result = mutableListOf<LibraryBook>()
        val sql = if (query.isBlank()) "SELECT id,title,author,status,page,note,updated_at FROM books ORDER BY updated_at DESC" else "SELECT id,title,author,status,page,note,updated_at FROM books WHERE title LIKE ? OR author LIKE ? ORDER BY updated_at DESC"
        readableDatabase.rawQuery(sql, if (query.isBlank()) null else arrayOf("%$query%", "%$query%")).use { c ->
            while (c.moveToNext()) result += LibraryBook(c.getLong(0),c.getString(1),c.getString(2),c.getString(3),c.getInt(4),c.getString(5),c.getLong(6))
        }
        return result
    }
    fun save(book: LibraryBook) {
        val v = ContentValues().apply {
            put("title",book.title.trim()); put("author",book.author.trim()); put("status",book.status)
            put("page",book.page.coerceAtLeast(0)); put("note",book.note); put("updated_at",System.currentTimeMillis())
        }
        if (book.id == 0L) writableDatabase.insert("books",null,v) else writableDatabase.update("books",v,"id=?",arrayOf(book.id.toString()))
    }
    fun delete(id: Long) { writableDatabase.delete("books","id=?",arrayOf(id.toString())) }
}

@Composable
fun NativeBooksLibrary() {
    val context = LocalContext.current
    val db = remember { BooksDb(context) }
    val books = remember { mutableStateListOf<LibraryBook>() }
    var title by remember { mutableStateOf("") }
    var author by remember { mutableStateOf("") }
    var search by remember { mutableStateOf("") }
    var status by remember { mutableStateOf("Хочу прочитать") }
    var page by remember { mutableStateOf("0") }
    var editingId by remember { mutableStateOf(0L) }
    var message by remember { mutableStateOf("Каталог хранится локально в базе приложения.") }

    fun refresh() { books.clear(); books.addAll(db.all(search)) }
    fun resetForm() { editingId=0L; title=""; author=""; status="Хочу прочитать"; page="0" }

    LaunchedEffect(Unit) { refresh() }

    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("Книги и истории", style = MaterialTheme.typography.headlineSmall)
        Text("Личная библиотека: каталог, список чтения и сохранение прогресса на устройстве.")
        OutlinedTextField(value=search,onValueChange={search=it;refresh()},label={Text("Поиск по названию или автору")},modifier=Modifier.fillMaxWidth(),singleLine=true)
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(12.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                Text(if (editingId==0L) "Добавить книгу" else "Изменить запись",style=MaterialTheme.typography.titleMedium)
                OutlinedTextField(value=title,onValueChange={title=it},label={Text("Название")},modifier=Modifier.fillMaxWidth(),singleLine=true)
                OutlinedTextField(value=author,onValueChange={author=it},label={Text("Автор / рассказчик")},modifier=Modifier.fillMaxWidth(),singleLine=true)
                OutlinedTextField(value=page,onValueChange={page=it.filter(Char::isDigit).take(7)},label={Text("Текущая страница / позиция")},modifier=Modifier.fillMaxWidth(),singleLine=true)
                Text("Статус: $status")
                Row(horizontalArrangement=Arrangement.spacedBy(6.dp)) {
                    Button(onClick={status="Хочу прочитать"}) { Text("В планах") }
                    Button(onClick={status="Читаю"}) { Text("Читаю") }
                    Button(onClick={status="Прочитано"}) { Text("Готово") }
                }
                Row(horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                    Button(enabled=title.isNotBlank(),onClick={
                        db.save(LibraryBook(editingId,title,author,status,page.toIntOrNull()?:0,"",System.currentTimeMillis()))
                        message=if(editingId==0L) "Книга добавлена." else "Изменения сохранены."
                        resetForm();refresh()
                    }) { Text("Сохранить") }
                    if(editingId!=0L) Button(onClick={resetForm()}) { Text("Отмена") }
                }
                Text(message,style=MaterialTheme.typography.bodySmall)
            }
        }
        Text("Моя полка · ${books.size}",style=MaterialTheme.typography.titleMedium)
        LazyColumn(Modifier.fillMaxWidth().weight(1f),verticalArrangement=Arrangement.spacedBy(8.dp)) {
            items(books,key={it.id}) { book ->
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(12.dp),verticalArrangement=Arrangement.spacedBy(5.dp)) {
                        Text(book.title,style=MaterialTheme.typography.titleMedium)
                        if(book.author.isNotBlank()) Text(book.author,style=MaterialTheme.typography.bodySmall)
                        Text("${book.status} · страница ${book.page}",style=MaterialTheme.typography.bodySmall)
                        Row(horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                            Button(onClick={editingId=book.id;title=book.title;author=book.author;status=book.status;page=book.page.toString()}) { Text("Изменить") }
                            Button(onClick={db.delete(book.id);refresh();message="Запись удалена."}) { Text("Удалить") }
                        }
                    }
                }
            }
        }
        if(books.isEmpty()) Text("Пока нет записей. Добавьте книгу, аудиокнигу или семейную историю в каталог.")
    }
}
