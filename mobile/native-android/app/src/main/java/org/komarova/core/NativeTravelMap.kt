package org.komarova.core

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.location.LocationManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import org.maplibre.android.MapLibre
import org.maplibre.android.camera.CameraPosition
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.maps.MapView
import org.maplibre.geojson.Feature
import org.maplibre.geojson.FeatureCollection
import org.maplibre.geojson.LineString
import org.maplibre.geojson.Point
import org.maplibre.android.style.layers.LineLayer
import org.maplibre.android.style.layers.PropertyFactory.lineColor
import org.maplibre.android.style.layers.PropertyFactory.lineWidth
import org.maplibre.android.style.sources.GeoJsonSource

private data class NativeCity(val name: String, val latitude: Double, val longitude: Double)
private val nativeCities = listOf(
    NativeCity("Пекин",39.9042,116.4074),
    NativeCity("Венеция",45.4408,12.3155),
    NativeCity("Москва",55.7558,37.6173),
    NativeCity("Санкт-Петербург",59.9398,30.3146),
    NativeCity("Владивосток",43.1155,131.8855),
    NativeCity("Тбилиси",41.7151,44.8271)
)
private val spbWalk = listOf(
    LatLng(59.9398,30.3146), LatLng(59.9375,30.3086), LatLng(59.9362,30.3020),
    LatLng(59.9343,30.3061), LatLng(59.9343,30.3240), LatLng(59.9407,30.3280)
)

@Composable
fun NativeTravelMap() {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    var selectedCity by remember { mutableStateOf(nativeCities[3]) }
    var tilted by remember { mutableStateOf(true) }
    var status by remember { mutableStateOf("Карта загружается. Для подложки требуется интернет.") }
    var mapReady by remember { mutableStateOf(false) }
    var gpsPoint by remember { mutableStateOf<LatLng?>(null) }
    val mapView = remember { MapLibre.getInstance(context); MapView(context).also { it.onCreate(null) } }

    val locationPermission = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { grants ->
        val allowed = grants[Manifest.permission.ACCESS_FINE_LOCATION] == true || grants[Manifest.permission.ACCESS_COARSE_LOCATION] == true
        if (!allowed) {
            status = "Доступ к геолокации не предоставлен. Карта работает без GPS."
        } else {
            runCatching {
                val manager = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
                val location = if (ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                    manager.getLastKnownLocation(LocationManager.GPS_PROVIDER) ?: manager.getLastKnownLocation(LocationManager.NETWORK_PROVIDER)
                } else manager.getLastKnownLocation(LocationManager.NETWORK_PROVIDER)
                if (location != null) {
                    gpsPoint = LatLng(location.latitude, location.longitude)
                    status = "Получена последняя известная позиция устройства. Это не непрерывное GPS-слежение."
                } else status = "Позиция пока недоступна. Включите геолокацию и повторите попытку."
            }.onFailure { status = "Не удалось получить позицию: ${it.message ?: "ошибка доступа"}" }
        }
    }

    DisposableEffect(mapView, lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_START -> mapView.onStart()
                Lifecycle.Event.ON_RESUME -> mapView.onResume()
                Lifecycle.Event.ON_PAUSE -> mapView.onPause()
                Lifecycle.Event.ON_STOP -> mapView.onStop()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        if (lifecycleOwner.lifecycle.currentState.isAtLeast(Lifecycle.State.STARTED)) mapView.onStart()
        if (lifecycleOwner.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)) mapView.onResume()
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            mapView.onPause()
            mapView.onStop()
            mapView.onDestroy()
        }
    }

    LaunchedEffect(selectedCity, tilted) {
        if (mapReady) mapView.getMapAsync { map ->
            map.cameraPosition = CameraPosition.Builder()
                .target(LatLng(selectedCity.latitude,selectedCity.longitude))
                .zoom(if (selectedCity.name == "Санкт-Петербург") 13.2 else 11.0)
                .tilt(if (tilted) 35.0 else 0.0)
                .build()
        }
    }
    LaunchedEffect(gpsPoint) {
        gpsPoint?.let { point -> mapView.getMapAsync { map ->
            map.cameraPosition = CameraPosition.Builder().target(point).zoom(15.5).tilt(if (tilted) 35.0 else 0.0).build()
        } }
    }

    Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()),verticalArrangement=Arrangement.spacedBy(10.dp)) {
        Text("Путешествия и города",style=MaterialTheme.typography.headlineSmall)
        Text("Нативная векторная карта MapLibre. Облегчённый режим 2.5D, без постоянно работающего 3D-движка.")
        Text("Выберите город")
        Row(horizontalArrangement=Arrangement.spacedBy(6.dp)) {
            nativeCities.take(3).forEach { city -> Button(onClick={selectedCity=city}) { Text(city.name) } }
        }
        Row(horizontalArrangement=Arrangement.spacedBy(6.dp)) {
            nativeCities.drop(3).forEach { city -> Button(onClick={selectedCity=city}) { Text(city.name) } }
        }
        Row(horizontalArrangement=Arrangement.spacedBy(8.dp)) {
            Button(onClick={tilted=true}) { Text("2.5D") }
            Button(onClick={tilted=false}) { Text("Плоская карта") }
            Button(onClick={
                val fine=ContextCompat.checkSelfPermission(context,Manifest.permission.ACCESS_FINE_LOCATION)==PackageManager.PERMISSION_GRANTED
                val coarse=ContextCompat.checkSelfPermission(context,Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED
                if(fine||coarse) locationPermission.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION))
                else locationPermission.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION))
            }) { Text("Моё место") }
        }
        Card(Modifier.fillMaxWidth()) {
            Box(Modifier.fillMaxWidth().height(390.dp)) {
                AndroidView(factory={ mapView },modifier=Modifier.fillMaxSize(),update={ view ->
                    if (!mapReady) {
                        view.getMapAsync { map ->
                            map.setStyle("https://tiles.openfreemap.org/styles/liberty") { style ->
                                if (selectedCity.name == "Санкт-Петербург") {
                                    val coordinates=spbWalk.map { Point.fromLngLat(it.longitude,it.latitude) }
                                    val feature=Feature.fromGeometry(LineString.fromLngLats(coordinates))
                                    style.addSource(GeoJsonSource("family-walk-route",FeatureCollection.fromFeatures(arrayOf(feature))))
                                    style.addLayer(LineLayer("family-walk-route-line","family-walk-route").withProperties(lineColor("#9B7952"),lineWidth(4f)))
                                }
                                mapReady=true
                                map.cameraPosition=CameraPosition.Builder().target(LatLng(selectedCity.latitude,selectedCity.longitude)).zoom(13.2).tilt(35.0).build()
                                status="Карта загружена. Маршрут шести остановок показан для Санкт-Петербурга."
                            }
                        }
                    }
                })
                if (!mapReady) {
                    Column(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.surface).padding(18.dp),verticalArrangement=Arrangement.spacedBy(10.dp)) {
                        Text("Автономный режим маршрута",style=MaterialTheme.typography.titleLarge)
                        Text(selectedCity.name,style=MaterialTheme.typography.titleMedium)
                        Text("Картографическая подложка пока недоступна. Основные сведения о городе и маршрут остаются доступны без сети; платный картографический сервис не требуется.")
                        if (selectedCity.name == "Санкт-Петербург") {
                            spbWalk.forEachIndexed { index, point ->
                                Text("${index+1}. ${listOf("Дворцовая площадь","Адмиралтейство","Медный всадник","Исаакиевский собор","Казанский собор","Спас на Крови")[index]} · ${point.latitude}, ${point.longitude}",style=MaterialTheme.typography.bodySmall)
                            }
                        } else {
                            Text("Координаты центра: ${selectedCity.latitude}, ${selectedCity.longitude}",style=MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            }
        }
        Text("Маршрут Петербурга · 6 точек",style=MaterialTheme.typography.titleMedium)
        spbWalk.forEachIndexed { index, point ->
            Text("${index+1}. ${listOf("Дворцовая площадь","Адмиралтейство","Медный всадник","Исаакиевский собор","Казанский собор","Спас на Крови")[index]} · ${point.latitude}, ${point.longitude}")
        }
        Text("GPS запрашивается только после нажатия. Сейчас приложение получает последнюю известную позицию, а не ведёт фоновое слежение.",style=MaterialTheme.typography.bodySmall)
        Text(status,style=MaterialTheme.typography.bodySmall)
        Text("Карта: © OpenStreetMap contributors · OpenFreeMap",style=MaterialTheme.typography.labelSmall)
    }
}
