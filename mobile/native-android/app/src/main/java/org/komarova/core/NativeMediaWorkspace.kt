package org.komarova.core
import android.net.Uri
import android.widget.ImageView
import android.widget.MediaController
import android.widget.VideoView
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import kotlin.math.abs
@Composable
fun NativeMediaWorkspace(items: List<ArchiveItem>) {
    var index by remember(items.map { it.uri }) { mutableIntStateOf(0) }
    var tiltX by remember { mutableFloatStateOf(0f) }
    var tiltY by remember { mutableFloatStateOf(0f) }
    var swipeDistance by remember { mutableFloatStateOf(0f) }
    val current = items.getOrNull(index)
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Медиатека", style = MaterialTheme.typography.headlineSmall)
        Text("Локальная коллекция · ${items.size} материалов · 2.5D")
        if (current == null) {
            Card(Modifier.fillMaxWidth()) { Text("Добавьте фото или видео через кнопку ＋. Материалы останутся на устройстве.", Modifier.padding(20.dp)) }
        } else {
            Card(Modifier.fillMaxWidth().height(360.dp).graphicsLayer {
                rotationX = tiltX
                rotationY = tiltY
                cameraDistance = 24f * density
            }.pointerInput(items.size) {
                detectDragGestures(onDragEnd = {
                    if (abs(swipeDistance) > 72f && items.size > 1) index = (index + (if (swipeDistance < 0f) 1 else -1) + items.size) % items.size
                    swipeDistance = 0f
                    tiltX = 0f
                    tiltY = 0f
                }, onDragCancel = {
                    swipeDistance = 0f
                    tiltX = 0f
                    tiltY = 0f
                }, onDrag = { change, amount ->
                    change.consume()
                    swipeDistance += amount.x
                    tiltY = (tiltY - amount.x / 18f).coerceIn(-5f, 5f)
                    tiltX = (tiltX + amount.y / 20f).coerceIn(-3f, 3f)
                })
            }) {
                Column(Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(current.name, style = MaterialTheme.typography.titleMedium, maxLines = 1)
                    if (current.mime.startsWith("image/")) {
                        AndroidView(factory = { viewContext -> ImageView(viewContext).apply {
                            scaleType = ImageView.ScaleType.FIT_CENTER
                            tag = current.uri
                            setImageURI(Uri.parse(current.uri))
                        } }, update = { view -> if (view.tag != current.uri) { view.tag = current.uri; view.setImageURI(Uri.parse(current.uri)) } }, modifier = Modifier.fillMaxWidth().weight(1f))
                    } else if (current.mime.startsWith("video/")) {
                        AndroidView(factory = { viewContext -> VideoView(viewContext).apply {
                            setVideoURI(Uri.parse(current.uri))
                            setMediaController(MediaController(viewContext).also { controller -> controller.setAnchorView(this) })
                        } }, update = { view -> if (view.tag != current.uri) { view.tag = current.uri; view.setVideoURI(Uri.parse(current.uri)) } }, modifier = Modifier.fillMaxWidth().weight(1f))
                    } else {
                        Text(current.mime, Modifier.weight(1f).padding(20.dp))
                    }
                    Text("${index + 1} / ${items.size} · Проведите по карточке, чтобы повернуть и перелистнуть")
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { index = (index - 1 + items.size) % items.size; tiltX = 0f; tiltY = 0f }, enabled = items.size > 1) { Text("‹ Назад") }
                Button(onClick = { index = (index + 1) % items.size; tiltX = 0f; tiltY = 0f }, enabled = items.size > 1) { Text("Вперёд ›") }
            }
        }
        Text("Оригиналы и локальные копии не изменяются. Синхронизация не запускается автоматически.", style = MaterialTheme.typography.bodySmall)
    }
}
