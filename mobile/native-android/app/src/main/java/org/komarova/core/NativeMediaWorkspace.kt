package org.komarova.core
import android.net.Uri
import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.provider.MediaStore
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.compose.runtime.mutableStateListOf
import android.widget.ImageView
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
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import kotlin.math.abs
import java.io.File
private fun localMediaUri(item: ArchiveItem): Uri = File(item.localPath).takeIf { it.isFile }?.let { Uri.fromFile(it) } ?: Uri.parse(item.uri)

@Composable
fun NativeMediaWorkspace(items: List<ArchiveItem>) {
    var index by remember(items.map { it.uri }) { mutableIntStateOf(0) }
    var tiltX by remember { mutableFloatStateOf(0f) }
    var tiltY by remember { mutableFloatStateOf(0f) }
    var swipeDistance by remember { mutableFloatStateOf(0f) }
    val context = LocalContext.current
    val galleryItems = remember { mutableStateListOf<ArchiveItem>() }
    var showingGallery by remember { mutableStateOf(false) }
    val visibleItems = if (showingGallery) galleryItems.toList() else items
    var galleryStatus by remember { mutableStateOf("Галерея устройства открывается только после разрешения пользователя.") }
    fun loadDeviceGallery() {
        galleryItems.clear()
        val collection = MediaStore.Images.Media.EXTERNAL_CONTENT_URI
        val projection = arrayOf(MediaStore.Images.Media._ID, MediaStore.Images.Media.DISPLAY_NAME, MediaStore.Images.Media.MIME_TYPE, MediaStore.Images.Media.DATE_ADDED, MediaStore.Images.Media.SIZE)
        runCatching {
            context.contentResolver.query(collection, projection, null, null, MediaStore.Images.Media.DATE_ADDED + " DESC")?.use { cursor ->
                val idColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID)
                val nameColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DISPLAY_NAME)
                val mimeColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.MIME_TYPE)
                val dateColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATE_ADDED)
                val sizeColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.SIZE)
                while (cursor.moveToNext()) {
                    val id = cursor.getLong(idColumn)
                    val uri = Uri.withAppendedPath(collection, id.toString()).toString()
                    galleryItems += ArchiveItem(uri, cursor.getString(nameColumn) ?: "Фото", cursor.getString(mimeColumn) ?: "image/*", cursor.getLong(dateColumn) * 1000L, "", "", cursor.getLong(sizeColumn))
                }
            }
            galleryStatus = if (galleryItems.isEmpty()) "Доступных фотографий не найдено. Проверьте выбранный доступ к фото." else "Найдено фотографий: ${galleryItems.size}. Оригиналы не копируются и не изменяются."
            showingGallery = true
            index = 0
        }.onFailure { galleryStatus = "Не удалось прочитать галерею: ${it.message ?: "ошибка доступа"}" }
    }
    val galleryPermission = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { grants ->
        val allowed = grants.values.any { it } || (Build.VERSION.SDK_INT >= 34 && ContextCompat.checkSelfPermission(context, "android.permission.READ_MEDIA_VISUAL_USER_SELECTED") == PackageManager.PERMISSION_GRANTED)
        if (allowed) loadDeviceGallery() else galleryStatus = "Доступ к фотографиям не предоставлен. Архив приложения продолжает работать."
    }
    fun openDeviceGallery() {
        val permissions = when {
            Build.VERSION.SDK_INT >= 34 -> arrayOf(Manifest.permission.READ_MEDIA_IMAGES, "android.permission.READ_MEDIA_VISUAL_USER_SELECTED")
            Build.VERSION.SDK_INT >= 33 -> arrayOf(Manifest.permission.READ_MEDIA_IMAGES)
            else -> arrayOf(Manifest.permission.READ_EXTERNAL_STORAGE)
        }
        if (permissions.any { ContextCompat.checkSelfPermission(context, it) == PackageManager.PERMISSION_GRANTED }) loadDeviceGallery()
        else galleryPermission.launch(permissions)
    }
    val current = visibleItems.getOrNull(index)
    val mediaPlayer = remember(current?.uri) {
        current?.takeIf { it.mime.startsWith("video/") || it.mime.startsWith("audio/") }?.let { item ->
            ExoPlayer.Builder(context).build().apply {
                setMediaItem(MediaItem.fromUri(localMediaUri(item)))
                playWhenReady = false
                prepare()
            }
        }
    }
    DisposableEffect(mediaPlayer) {
        onDispose { mediaPlayer?.release() }
    }
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Медиатека", style = MaterialTheme.typography.headlineSmall)
        Text("Локальная коллекция · ${items.size} материалов · 2.5D · Media3")
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(onClick = { showingGallery = false; index = 0 }) { Text("Семейный архив") }
            Button(onClick = { openDeviceGallery() }) { Text("Галерея устройства") }
        }
        Text(if (showingGallery) galleryStatus else "Архив приложения и системная галерея разделены.")
        if (current == null) {
            Card(Modifier.fillMaxWidth()) { Text("Добавьте фото или видео через кнопку ＋. Материалы останутся на устройстве.", Modifier.padding(20.dp)) }
        } else {
            Card(Modifier.fillMaxWidth().height(360.dp).graphicsLayer {
                rotationX = tiltX
                rotationY = tiltY
                cameraDistance = 24f * density
            }.pointerInput(showingGallery, visibleItems.size) {
                detectDragGestures(onDragEnd = {
                    if (abs(swipeDistance) > 72f && visibleItems.size > 1) index = (index + (if (swipeDistance < 0f) 1 else -1) + visibleItems.size) % visibleItems.size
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
                            setImageURI(localMediaUri(current))
                        } }, update = { view -> if (view.tag != current.uri) { view.tag = current.uri; view.setImageURI(Uri.parse(current.uri)) } }, modifier = Modifier.fillMaxWidth().weight(1f))
                    } else if (current.mime.startsWith("video/") || current.mime.startsWith("audio/")) {
                        AndroidView(factory = { viewContext -> PlayerView(viewContext).apply {
                            useController = true
                            player = mediaPlayer
                            keepScreenOn = current.mime.startsWith("video/")
                        } }, update = { view -> view.player = mediaPlayer }, modifier = Modifier.fillMaxWidth().weight(1f))
                    } else {
                        Text(current.mime, Modifier.weight(1f).padding(20.dp))
                    }
                    Text("${index + 1} / ${visibleItems.size} · Проведите по карточке, чтобы перелистнуть")
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = { index = (index - 1 + visibleItems.size) % visibleItems.size; tiltX = 0f; tiltY = 0f }, enabled = visibleItems.size > 1) { Text("‹ Назад") }
                Button(onClick = { index = (index + 1) % visibleItems.size; tiltX = 0f; tiltY = 0f }, enabled = visibleItems.size > 1) { Text("Вперёд ›") }
            }
        }
        Text("Галерея устройства доступна только на Android. Фото читаются без копирования и изменения оригиналов; семейный архив остаётся отдельным.", style = MaterialTheme.typography.bodySmall)
    }
}
