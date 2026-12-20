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
import androidx.compose.runtime.produceState
import android.util.Size
import android.graphics.Bitmap
import androidx.compose.foundation.gestures.transformable
import androidx.compose.foundation.gestures.rememberTransformableState
import androidx.compose.ui.geometry.Offset
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.material3.FilterChip
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.lazy.grid.items as gridItems
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.clickable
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
import androidx.compose.ui.window.DialogProperties
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.graphics.Color
import androidx.compose.material3.Surface
import androidx.compose.foundation.layout.Box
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
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import androidx.compose.runtime.rememberCoroutineScope

@Composable
private fun DeviceGalleryImage(item: ArchiveItem, modifier: Modifier, scaleType: ImageView.ScaleType, edgePx: Int) {
    val context = LocalContext.current
    val bitmap by produceState<Bitmap?>(null, item.uri, edgePx) {
        value = withContext(Dispatchers.IO) {
            val uri = Uri.parse(item.uri)
            runCatching {
                if (Build.VERSION.SDK_INT >= 29) {
                    context.contentResolver.loadThumbnail(uri, Size(edgePx, edgePx), null)
                } else {
                    val mediaId = uri.lastPathSegment?.toLongOrNull()
                    if (mediaId != null) MediaStore.Images.Thumbnails.getThumbnail(context.contentResolver, mediaId, MediaStore.Images.Thumbnails.MINI_KIND, null) else null
                }
            }.getOrNull()
        }
    }
    AndroidView(
        factory = { viewContext -> ImageView(viewContext).apply { this.scaleType = scaleType; if (bitmap != null) setImageBitmap(bitmap) } },
        update = { view ->
            view.scaleType = scaleType
            if (bitmap != null && view.tag != bitmap) {
                view.tag = bitmap
                view.setImageBitmap(bitmap)
            }
        },
        modifier = modifier
    )
}

private fun localMediaUri(item: ArchiveItem): Uri = File(item.localPath).takeIf { it.isFile }?.let { Uri.fromFile(it) } ?: Uri.parse(item.uri)

@Composable
fun NativeMediaWorkspace(items: List<ArchiveItem>) {
    var index by remember(items.map { it.uri }) { mutableIntStateOf(0) }
    var tiltX by remember { mutableFloatStateOf(0f) }
    var tiltY by remember { mutableFloatStateOf(0f) }
    var swipeDistance by remember { mutableFloatStateOf(0f) }
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var galleryLoading by remember { mutableStateOf(false) }
    val galleryItems = remember { mutableStateListOf<ArchiveItem>() }
    val galleryAlbums = remember { mutableStateMapOf<String, String>() }
    var selectedAlbum by remember { mutableStateOf("Все альбомы") }
    var galleryViewingPhoto by remember { mutableStateOf(false) }
    var imageScale by remember { mutableFloatStateOf(1f) }
    var imagePan by remember { mutableStateOf(Offset.Zero) }
    val imageTransform = rememberTransformableState { zoomChange, panChange, _ -> imageScale = (imageScale * zoomChange).coerceIn(1f, 5f); imagePan += panChange }
    var showingGallery by remember { mutableStateOf(false) }
    val visibleItems = if (showingGallery) galleryItems.filter { selectedAlbum == "Все альбомы" || galleryAlbums[it.uri] == selectedAlbum } else items
    var galleryStatus by remember { mutableStateOf("Галерея устройства открывается только после разрешения пользователя.") }
    fun loadDeviceGallery() {
        galleryLoading = true
        scope.launch {
            val loaded = runCatching {
                withContext(Dispatchers.IO) {
                    val collection = if (Build.VERSION.SDK_INT >= 29) MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL) else MediaStore.Images.Media.EXTERNAL_CONTENT_URI
                    val projection = arrayOf(MediaStore.Images.Media._ID, MediaStore.Images.Media.DISPLAY_NAME, MediaStore.Images.Media.MIME_TYPE, MediaStore.Images.Media.DATE_ADDED, MediaStore.Images.Media.SIZE, MediaStore.Images.Media.BUCKET_DISPLAY_NAME)
                    val result = mutableListOf<Pair<ArchiveItem, String>>()
                    context.contentResolver.query(collection, projection, null, null, MediaStore.Images.Media.DATE_ADDED + " DESC")?.use { cursor ->
                        val idColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID)
                        val nameColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DISPLAY_NAME)
                        val mimeColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.MIME_TYPE)
                        val dateColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATE_ADDED)
                        val sizeColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.SIZE)
                        val albumColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.BUCKET_DISPLAY_NAME)
                        while (cursor.moveToNext()) {
                            val id = cursor.getLong(idColumn)
                            val uri = Uri.withAppendedPath(collection, id.toString()).toString()
                            val item = ArchiveItem(uri, cursor.getString(nameColumn) ?: "Фото", cursor.getString(mimeColumn) ?: "image/*", cursor.getLong(dateColumn) * 1000L, "", "", cursor.getLong(sizeColumn))
                            result += item to (cursor.getString(albumColumn) ?: "Без альбома")
                        }
                    }
                    result
                }
            }
            loaded.onSuccess { result ->
                galleryItems.clear()
                galleryAlbums.clear()
                result.forEach { (item, album) ->
                    galleryItems += item
                    galleryAlbums[item.uri] = album
                }
                galleryStatus = if (result.isEmpty()) "Доступных фотографий не найдено. Проверьте выбранный доступ к фото." else "Найдено фотографий: ${result.size}. Оригиналы не копируются и не изменяются."
                showingGallery = true
                galleryViewingPhoto = false
                selectedAlbum = "Все альбомы"
                index = 0
            }.onFailure { galleryStatus = "Не удалось прочитать галерею: ${it.message ?: "ошибка доступа"}" }
            galleryLoading = false
        }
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
            Button(onClick = { showingGallery = false; galleryViewingPhoto = false; index = 0 }) { Text("Семейный архив") }
            Button(onClick = { openDeviceGallery() }) { Text("Галерея устройства") }
            Button(onClick = { if (Build.VERSION.SDK_INT >= 34) galleryPermission.launch(arrayOf(Manifest.permission.READ_MEDIA_IMAGES, Manifest.permission.READ_MEDIA_VISUAL_USER_SELECTED)) else openDeviceGallery() }, enabled = showingGallery) { Text("Доступ") }
            Button(onClick = { loadDeviceGallery() }, enabled = showingGallery && !galleryLoading) { Text(if (galleryLoading) "Обновление…" else "Обновить") }
        }
        Text(if (showingGallery) galleryStatus else "Архив приложения и системная галерея разделены.")
        if (showingGallery && !galleryViewingPhoto) {
            val albums = listOf("Все альбомы") + galleryAlbums.values.distinct().sorted()
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                albums.forEach { album ->
                    FilterChip(selected = selectedAlbum == album, onClick = { selectedAlbum = album; index = 0 }, label = { Text(album) })
                }
            }
            Text("Фотографий: ${visibleItems.size} · Оригиналы остаются на устройстве")
            if (visibleItems.isEmpty()) {
                Card(Modifier.fillMaxWidth()) { Text(galleryStatus, Modifier.padding(16.dp)) }
            } else {
                LazyVerticalGrid(columns = GridCells.Adaptive(112.dp), modifier = Modifier.fillMaxSize(), contentPadding = PaddingValues(4.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    gridItems(visibleItems, key = { it.uri }) { photo ->
                        Card(Modifier.fillMaxWidth().clickable {
                            index = visibleItems.indexOfFirst { it.uri == photo.uri }
                            galleryViewingPhoto = true
                            imageScale = 1f
                            imagePan = Offset.Zero
                        }) {
                            Column {
                                DeviceGalleryImage(photo, Modifier.fillMaxWidth().height(116.dp), ImageView.ScaleType.CENTER_CROP, 360)
                                Text(photo.name, Modifier.padding(6.dp), maxLines = 1)
                            }
                        }
                    }
                }
            }
        } else if (showingGallery && galleryViewingPhoto) {
            Text("Полноэкранный просмотр фотографии открыт.")
        } else if (current == null) {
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
                        } }, update = { view -> if (view.tag != current.uri) { view.tag = current.uri; view.setImageURI(localMediaUri(current)) } }, modifier = Modifier.fillMaxWidth().weight(1f).graphicsLayer { scaleX = imageScale; scaleY = imageScale; translationX = imagePan.x; translationY = imagePan.y }.transformable(imageTransform))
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
                Button(onClick = { index = (index - 1 + visibleItems.size) % visibleItems.size; tiltX = 0f; tiltY = 0f; imageScale = 1f; imagePan = Offset.Zero }, enabled = visibleItems.size > 1) { Text("‹ Назад") }
                Button(onClick = { index = (index + 1) % visibleItems.size; tiltX = 0f; tiltY = 0f; imageScale = 1f; imagePan = Offset.Zero }, enabled = visibleItems.size > 1) { Text("Вперёд ›") }
            }
        }
        Text("Android: альбомы, сетка, полноэкранный просмотр, свайп, кнопки и масштабирование двумя пальцами. Windows использует системный выбор папки и файлов; браузеры и iOS используют собственный системный выбор. Оригиналы не изменяются.", style = MaterialTheme.typography.bodySmall)
    }
    if (showingGallery && galleryViewingPhoto && current != null) {
        Dialog(onDismissRequest = { galleryViewingPhoto = false; imageScale = 1f; imagePan = Offset.Zero }, properties = DialogProperties(usePlatformDefaultWidth = false)) {
            Surface(Modifier.fillMaxSize(), color = Color.Black) {
                Column(Modifier.fillMaxSize().padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("${index + 1} / ${visibleItems.size} · ${galleryAlbums[current.uri] ?: "Фото"}", color = Color.White)
                        Button(onClick = { galleryViewingPhoto = false; imageScale = 1f; imagePan = Offset.Zero }) { Text("Закрыть ✕") }
                    }
                    DeviceGalleryImage(
                        current,
                        Modifier.fillMaxWidth().weight(1f).graphicsLayer {
                            scaleX = imageScale
                            scaleY = imageScale
                            translationX = imagePan.x
                            translationY = imagePan.y
                        }.transformable(imageTransform).pointerInput(index, visibleItems.size) {
                            detectDragGestures(onDragEnd = {
                                if (abs(swipeDistance) > 65f && visibleItems.size > 1) {
                                    index = (index + (if (swipeDistance < 0f) 1 else -1) + visibleItems.size) % visibleItems.size
                                    imageScale = 1f
                                    imagePan = Offset.Zero
                                }
                                swipeDistance = 0f
                            }, onDragCancel = { swipeDistance = 0f }, onDrag = { change, amount ->
                                change.consume()
                                swipeDistance += amount.x
                            })
                        },
                        ImageView.ScaleType.FIT_CENTER,
                        2048
                    )
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Button(onClick = { index = (index - 1 + visibleItems.size) % visibleItems.size; imageScale = 1f; imagePan = Offset.Zero }, enabled = visibleItems.size > 1) { Text("‹ Назад") }
                        Button(onClick = { imageScale = 1f; imagePan = Offset.Zero }) { Text("100%") }
                        Button(onClick = { index = (index + 1) % visibleItems.size; imageScale = 1f; imagePan = Offset.Zero }, enabled = visibleItems.size > 1) { Text("Вперёд ›") }
                    }
                }
            }
        }
    }
}
