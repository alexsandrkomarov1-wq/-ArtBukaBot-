package org.komarova.core

import android.net.Uri
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import java.io.File

@Composable
fun NativeMusicPlayer(items: List<ArchiveItem>) {
    val context = LocalContext.current
    val tracks = items.filter { it.mime.startsWith("audio/") && it.localPath.isNotBlank() && File(it.localPath).isFile }
    var currentIndex by remember(tracks.map { it.uri }) { mutableIntStateOf(-1) }
    var isPlaying by remember { mutableStateOf(false) }
    var status by remember { mutableStateOf("Музыка воспроизводится из локальных копий семейного архива.") }
    val player = remember { ExoPlayer.Builder(context).build() }

    DisposableEffect(player) {
        val listener = object : Player.Listener {
            override fun onIsPlayingChanged(playing: Boolean) {
                isPlaying = playing
                if (playing) status = "Сейчас играет: ${tracks.getOrNull(currentIndex)?.name ?: "аудио"}"
            }
            override fun onPlaybackStateChanged(state: Int) {
                if (state == Player.STATE_ENDED) {
                    isPlaying = false
                    status = "Воспроизведение завершено."
                }
                if (state == Player.STATE_IDLE) isPlaying = false
            }
            override fun onPlayerError(error: androidx.media3.common.PlaybackException) {
                isPlaying = false
                status = "Не удалось воспроизвести файл: ${error.errorCodeName}"
            }
        }
        player.addListener(listener)
        onDispose {
            player.removeListener(listener)
            player.release()
        }
    }

    fun play(index: Int) {
        if (index !in tracks.indices) return
        val file = File(tracks[index].localPath)
        if (!file.isFile) {
            status = "Локальная копия недоступна: ${tracks[index].name}"
            return
        }
        currentIndex = index
        status = "Подготовка: ${tracks[index].name}"
        player.setMediaItem(MediaItem.fromUri(Uri.fromFile(file)))
        player.prepare()
        player.playWhenReady = true
    }

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Музыкальная комната", style = MaterialTheme.typography.headlineSmall)
        Text("Единый локальный медиаплеер Media3. Подписка, аккаунт и облачный сервис для воспроизведения не требуются.")
        if (tracks.isEmpty()) {
            Card(Modifier.fillMaxWidth()) {
                Text("В семейном архиве пока нет аудиофайлов. Добавьте музыку через кнопку ＋ в верхнем меню.", Modifier.padding(20.dp))
            }
        } else {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(tracks.getOrNull(currentIndex)?.name ?: "Выберите композицию", style = MaterialTheme.typography.titleMedium)
                    Text(status, style = MaterialTheme.typography.bodySmall)
                    AndroidView(
                        factory = { viewContext -> PlayerView(viewContext).apply { useController = true; this.player = player } },
                        update = { it.player = player },
                        modifier = Modifier.fillMaxWidth().height(64.dp)
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(enabled = currentIndex > 0, onClick = { play(currentIndex - 1) }) { Text("Предыдущая") }
                        Button(enabled = currentIndex >= 0, onClick = {
                            if (player.isPlaying) player.pause() else player.play()
                        }) { Text(if (isPlaying) "Пауза" else "Продолжить") }
                        Button(enabled = currentIndex >= 0 && currentIndex < tracks.lastIndex, onClick = { play(currentIndex + 1) }) { Text("Следующая") }
                    }
                }
            }
            Text("Моя музыка · ${tracks.size}", style = MaterialTheme.typography.titleMedium)
            LazyColumn(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                itemsIndexed(tracks, key = { _, track -> track.uri }) { index, track ->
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
}
