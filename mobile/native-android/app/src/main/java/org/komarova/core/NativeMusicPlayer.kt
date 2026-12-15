package org.komarova.core

import android.media.MediaPlayer
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.weight
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

private data class LocalTrack(val uri: Uri, val name: String)

@Composable
fun NativeMusicPlayer() {
    val context = LocalContext.current
    val tracks = remember { mutableStateListOf<LocalTrack>() }
    var currentIndex by remember { mutableStateOf(-1) }
    var isPlaying by remember { mutableStateOf(false) }
    var status by remember { mutableStateOf("Выберите аудиофайлы на устройстве. Они не загружаются в облако.") }
    val player = remember { mutableStateOf<MediaPlayer?>(null) }

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
        uris.forEach { uri ->
            runCatching {
                context.contentResolver.takePersistableUriPermission(uri, android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
                val name = context.contentResolver.query(uri, arrayOf(android.provider.OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
                    if (cursor.moveToFirst()) cursor.getString(0) else null
                } ?: "Аудиофайл"
                if (tracks.none { it.uri == uri }) tracks.add(LocalTrack(uri, name))
            }.onFailure { status = "Не удалось добавить файл: ${it.message ?: "ошибка доступа"}" }
        }
        if (uris.isNotEmpty()) status = "В библиотеке: ${tracks.size} композиций. Выберите запись для воспроизведения."
    }

    DisposableEffect(Unit) {
        onDispose {
            player.value?.release()
            player.value = null
        }
    }

    fun play(index: Int) {
        if (index !in tracks.indices) return
        player.value?.release()
        player.value = null
        isPlaying = false
        status = "Подготовка: ${tracks[index].name}"
        runCatching {
            val next = MediaPlayer()
            next.setDataSource(context, tracks[index].uri)
            next.setOnPreparedListener { ready ->
                player.value = ready
                currentIndex = index
                isPlaying = true
                status = "Сейчас играет: ${tracks[index].name}"
                ready.start()
            }
            next.setOnCompletionListener {
                isPlaying = false
                status = "Завершено: ${tracks[index].name}"
            }
            next.setOnErrorListener { _, _, _ ->
                isPlaying = false
                status = "Не удалось воспроизвести файл. Проверьте формат и доступ."
                true
            }
            next.prepareAsync()
        }.onFailure {
            status = "Ошибка воспроизведения: ${it.message ?: "неподдерживаемый файл"}"
        }
    }

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Музыкальная комната", style = MaterialTheme.typography.headlineSmall)
        Text("Локальный нативный плеер. Воспроизведение начинается только после выбора пользователя.")
        Button(onClick = { picker.launch(arrayOf("audio/*")) }) { Text("＋ Добавить аудиофайлы") }
        Card(Modifier.fillMaxWidth()) {
            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(if (currentIndex in tracks.indices) tracks[currentIndex].name else "Ничего не выбрано", style = MaterialTheme.typography.titleMedium)
                Text(status, style = MaterialTheme.typography.bodySmall)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(enabled = currentIndex > 0, onClick = { play(currentIndex - 1) }) { Text("Предыдущая") }
                    Button(enabled = player.value != null, onClick = {
                        val active = player.value ?: return@Button
                        if (active.isPlaying) {
                            active.pause()
                            isPlaying = false
                            status = "Пауза"
                        } else {
                            active.start()
                            isPlaying = true
                            status = "Сейчас играет: ${tracks.getOrNull(currentIndex)?.name ?: "аудио"}"
                        }
                    }) { Text(if (isPlaying) "Пауза" else "Продолжить") }
                    Button(enabled = currentIndex >= 0 && currentIndex < tracks.lastIndex, onClick = { play(currentIndex + 1) }) { Text("Следующая") }
                }
            }
        }
        Text("Моя музыка · ${tracks.size}", style = MaterialTheme.typography.titleMedium)
        LazyColumn(Modifier.fillMaxWidth().weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            itemsIndexed(tracks, key = { _, track -> track.uri.toString() }) { index, track ->
                Card(Modifier.fillMaxWidth()) {
                    Row(Modifier.fillMaxWidth().padding(10.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(track.name, Modifier.weight(1f), maxLines = 2)
                        Button(onClick = { play(index) }) { Text(if (index == currentIndex && isPlaying) "Играет" else "Слушать") }
                    }
                }
            }
        }
    }
}
