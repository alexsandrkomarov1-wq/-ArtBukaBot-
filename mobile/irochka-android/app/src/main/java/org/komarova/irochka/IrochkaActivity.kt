package org.komarova.irochka

import android.Manifest
import android.content.Intent
import android.content.ClipData
import android.content.ComponentName
import android.net.Uri
import android.content.pm.PermissionInfo
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.ValueCallback
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewClientCompat
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.io.File
import java.io.FileOutputStream
import android.util.Base64
import java.net.HttpURLConnection
import java.net.URL
import java.net.InetAddress
import java.util.Locale
import java.util.concurrent.Executors

class IrochkaActivity : ComponentActivity() {
 companion object {
  private const val TERMUX_PACKAGE="com.termux"
  private const val TERMUX_SERVICE="com.termux.app.RunCommandService"
  private const val TERMUX_ACTION="com.termux.RUN_COMMAND"
  private const val TERMUX_PERMISSION="com.termux.permission.RUN_COMMAND"
  private const val TERMUX_BASH="/data/data/com.termux/files/usr/bin/bash"
  private const val TERMUX_HOME="/data/data/com.termux/files/home"
  private const val SERVER_URL="http://127.0.0.1:8080"
 }
 private var webView:WebView?=null
 private val browserLauncher=registerForActivityResult(ActivityResultContracts.StartActivityForResult()){result->
  if(result.resultCode==RESULT_OK){
   val data=result.data?:return@registerForActivityResult
   val title=data.getStringExtra(IrochkaBrowserActivity.EXTRA_TITLE).orEmpty()
   val url=data.getStringExtra(IrochkaBrowserActivity.EXTRA_URL).orEmpty()
   val text=data.getStringExtra(IrochkaBrowserActivity.EXTRA_TEXT).orEmpty()
   if(text.isNotBlank()){
    val js="window.IraApp&&window.IraApp.receiveBrowserContext&&window.IraApp.receiveBrowserContext(${JSONObject.quote(title)},${JSONObject.quote(url)},${JSONObject.quote(text)})"
    webView?.evaluateJavascript(js,null)
   }
  }
 }
 private var pendingMediaPermission:PermissionRequest?=null
 private var pendingMediaResources:Array<String>?=null
 private var pendingFileChooser:ValueCallback<Array<Uri>>?=null
 private val requestMediaFiles=registerForActivityResult(ActivityResultContracts.StartActivityForResult()){result->
  val callback=pendingFileChooser;pendingFileChooser=null
  if(callback!=null){
   val data=result.data
   val uris=mutableListOf<Uri>()
   if(result.resultCode==RESULT_OK&&data!=null){
    val clips=data.clipData
    if(clips!=null)for(i in 0 until clips.itemCount)uris.add(clips.getItemAt(i).uri)
    else data.data?.let(uris::add)
   }
   callback.onReceiveValue(uris.distinct().toTypedArray())
  }
 }
 private val requestWebMediaPermissions=registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()){ _ ->
  val request=pendingMediaPermission
  val resources=pendingMediaResources
  pendingMediaPermission=null;pendingMediaResources=null
  if(request!=null&&resources!=null){
   val granted=resources.all{resource->
    val permission=when(resource){PermissionRequest.RESOURCE_AUDIO_CAPTURE->Manifest.permission.RECORD_AUDIO;PermissionRequest.RESOURCE_VIDEO_CAPTURE->Manifest.permission.CAMERA;else->null}
    permission!=null&&ContextCompat.checkSelfPermission(this,permission)==PackageManager.PERMISSION_GRANTED
   }
   if(granted)request.grant(resources)else request.deny()
  }
 }
 private var speechRecognizer:SpeechRecognizer?=null
 private var textToSpeech:TextToSpeech?=null
 private var ttsReady=false
 private var pendingSpeech:String?=null
 private var startRuntimeAfterTermuxGrant=false
 private var termuxPermissionSettingsOpened=false
 @Volatile private var modelStartedByIra=false
 @Volatile private var activeServerUrl:String?=null
 @Volatile private var activeRequests=0
 @Volatile private var pendingTermuxChat:Pair<String,String>?=null
 private val worker=Executors.newSingleThreadExecutor()
 private val mainHandler=Handler(Looper.getMainLooper())
 private var partialRecognitionText=""
 private var recognitionResultDelivered=false
 private var recognitionFallbackTried=false
 private var recognitionUsingOnDevice=false
 private val recognitionFallback=Runnable{if(partialRecognitionText.isNotBlank())finishRecognition(partialRecognitionText)else if(recognitionUsingOnDevice&&!recognitionFallbackTried){recognitionFallbackTried=true;notifyJs("onListening","Офлайн-распознаватель не вернул текст. Пробую системное распознавание русской речи…");startRecognition(retry=true,forceSystem=true)}}
 private val recognitionTimeout=Runnable{
  mainHandler.removeCallbacks(recognitionFallback)
  if(partialRecognitionText.isNotBlank())finishRecognition(partialRecognitionText)
  else if(recognitionUsingOnDevice&&!recognitionFallbackTried){recognitionFallbackTried=true;notifyJs("onListening","Офлайн-служба не ответила. Переключаюсь на системную службу распознавания Android…");startRecognition(retry=true,forceSystem=true)}
  else{speechRecognizer?.cancel();notifyJs("onError","Служба распознавания Android не вернула текст за 20 секунд. Проверь выбранную службу распознавания и русский языковой пакет.")}
 }
 private val requestMicPermission=registerForActivityResult(ActivityResultContracts.RequestPermission()){granted->if(granted)startRecognition()else notifyJs("onError","Разрешение на микрофон не выдано.")}
 private var pendingCameraPermissionCallback=""
 private val requestCameraHardwarePermission=registerForActivityResult(ActivityResultContracts.RequestPermission()){granted->
  val callback=pendingCameraPermissionCallback
  pendingCameraPermissionCallback=""
  if(callback.isNotBlank())runOnUiThread{
   webView?.evaluateJavascript("window.KCIraMediaShare&&window.KCIraMediaShare.resolveCameraPermission(${JSONObject.quote(callback)},${granted})",null)
  }
 }
 private val requestAppPermissions=registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()){ _ -> notifyJs("onPermissionsChanged",permissionSnapshot().toString()) }
 private fun permissionGranted(permission:String)=ContextCompat.checkSelfPermission(this,permission)==PackageManager.PERMISSION_GRANTED
 private fun mediaPermissionState(permission:String):String=when{permissionGranted(permission)->"full";Build.VERSION.SDK_INT>=34&&permissionGranted("android.permission.READ_MEDIA_VISUAL_USER_SELECTED")->"selected";else->"denied"}
 private fun permissionSnapshot():JSONObject{
  val notifications=if(Build.VERSION.SDK_INT<33)"not_required" else if(permissionGranted("android.permission.POST_NOTIFICATIONS"))"granted" else "denied"
  return JSONObject().put("camera",if(permissionGranted(Manifest.permission.CAMERA))"granted" else "denied").put("microphone",if(permissionGranted(Manifest.permission.RECORD_AUDIO))"granted" else "denied").put("photos",mediaPermissionState("android.permission.READ_MEDIA_IMAGES")).put("videos",mediaPermissionState("android.permission.READ_MEDIA_VIDEO")).put("location",if(permissionGranted(Manifest.permission.ACCESS_FINE_LOCATION))"precise" else if(permissionGranted(Manifest.permission.ACCESS_COARSE_LOCATION))"approximate" else "denied").put("notifications",notifications).put("localNetwork",if(permissionGranted(Manifest.permission.INTERNET))"available" else "denied").put("termux",if(permissionGranted(TERMUX_PERMISSION))"granted" else "denied")
 }
 private fun launchDevicePermissionRequest(){
  val requested=mutableListOf(Manifest.permission.CAMERA,Manifest.permission.RECORD_AUDIO,Manifest.permission.ACCESS_COARSE_LOCATION,Manifest.permission.ACCESS_FINE_LOCATION,"android.permission.READ_MEDIA_IMAGES","android.permission.READ_MEDIA_VIDEO")
  if(Build.VERSION.SDK_INT>=34)requested.add("android.permission.READ_MEDIA_VISUAL_USER_SELECTED")
  if(Build.VERSION.SDK_INT>=33)requested.add("android.permission.POST_NOTIFICATIONS")
  val missing=requested.distinct().filterNot(::permissionGranted)
  if(missing.isEmpty()){notifyJs("onPermissionsChanged",permissionSnapshot().toString());return}
  requestAppPermissions.launch(missing.toTypedArray())
 }
 private fun launchApplicationSettings(){val intent=Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,Uri.fromParts("package",packageName,null));runCatching{startActivity(intent)}.onFailure{notifyJs("onStatusMessage","Не удалось открыть системные настройки Ирочки.")}}
 inner class IraBridge {
  @JavascriptInterface fun shareMedia(base64:String,mimeType:String,fileName:String):Boolean{
   if(base64.isBlank()||base64.length>36_000_000)return false
   val mime=mimeType.lowercase()
   if(!mime.startsWith("image/")&&!mime.startsWith("video/"))return false
   return runCatching{
    val bytes=Base64.decode(base64,Base64.DEFAULT)
    if(bytes.isEmpty()||bytes.size>26_000_000)throw IOException("Файл слишком большой для безопасной передачи из WebView.")
    val safeName=fileName.substringAfterLast('/').replace(Regex("[^A-Za-z0-9._-]"),"_").take(100).ifBlank{"irochka-media"}
    val dir=File(cacheDir,"shared-media").apply{mkdirs()}
    val file=File(dir,safeName)
    FileOutputStream(file).use{it.write(bytes)}
    val uri=FileProvider.getUriForFile(this@IrochkaActivity,"$packageName.fileprovider",file)
    val send=Intent(Intent.ACTION_SEND).apply{
     type=mime
     putExtra(Intent.EXTRA_STREAM,uri)
     clipData=ClipData.newUri(contentResolver,safeName,uri)
     addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    }
    runOnUiThread{startActivity(Intent.createChooser(send,"Поделиться фото или видео"))}
    true
   }.getOrElse{error->notifyJs("onStatusMessage","Не удалось подготовить файл к отправке: "+(error.message?:"ошибка"));false}
  }
  @JavascriptInterface fun getPermissionStatus():String=permissionSnapshot().toString()
  @JavascriptInterface fun requestCameraPermission(callbackId:String){
   if(callbackId.isBlank()||callbackId.length>80)return
   runOnUiThread{
    if(permissionGranted(Manifest.permission.CAMERA)){
     webView?.evaluateJavascript("window.KCIraMediaShare&&window.KCIraMediaShare.resolveCameraPermission(${JSONObject.quote(callbackId)},true)",null)
    }else if(pendingCameraPermissionCallback.isNotBlank()){
     webView?.evaluateJavascript("window.KCIraMediaShare&&window.KCIraMediaShare.resolveCameraPermission(${JSONObject.quote(callbackId)},false)",null)
    }else{
     pendingCameraPermissionCallback=callbackId
     requestCameraHardwarePermission.launch(Manifest.permission.CAMERA)
    }
   }
  }
  @JavascriptInterface fun requestDevicePermissions(){runOnUiThread{this@IrochkaActivity.launchDevicePermissionRequest()}}
  @JavascriptInterface fun requestTermuxAccess(){runOnUiThread{this@IrochkaActivity.requestTermuxPermissionHelp()}}
  @JavascriptInterface fun openApplicationSettings(){runOnUiThread{this@IrochkaActivity.launchApplicationSettings()}}
  @JavascriptInterface fun chat(payloadJson:String,callbackId:String){
   if(callbackId.isBlank()||callbackId.length>80||payloadJson.length>24000)return
   worker.execute{
    activeRequests++
    if(discoverModelServer()==null&&!permissionGranted(TERMUX_PERMISSION)){
     runOnUiThread{
      pendingTermuxChat=payloadJson to callbackId
      startRuntimeAfterTermuxGrant=true
      notifyJs("onStatusMessage","Для первого локального ответа Android запрашивает разрешение Termux. После подтверждения Ирочка запустит установленную Qwen и продолжит это сообщение.")
      requestTermuxPermissionHelp()
     }
     activeRequests--
     return@execute
    }
    val result=runCatching{
     // Reuse an already-running local API (including PocketPal/llama.cpp) without requiring Termux control permission.
     if(discoverModelServer()==null)ensureLocalServer()
     requestLocalChat(payloadJson)
    }.getOrElse{e->JSONObject().put("ok",false).put("error",e.message?:"Не удалось обратиться к локальной модели.")}
    activeRequests--
    deliverChat(callbackId,result)
   }
  }
  @JavascriptInterface fun analyzeImage(payloadJson:String,serverUrl:String,callbackId:String){
   if(callbackId.isBlank()||callbackId.length>80||payloadJson.length>12000000)return
   worker.execute{
    val result=runCatching{
     val uri=Uri.parse(serverUrl.trim().trimEnd('/'))
     val host=uri.host?.lowercase(Locale.ROOT)
     if(uri.scheme!="http"||host !in setOf("127.0.0.1","localhost")||uri.port !in 1024..65535)throw SecurityException("Зрение Ирочки разрешено подключать только к локальному серверу 127.0.0.1/localhost.")
     val base=serverUrl.trim().trimEnd('/')
     ensureVisionRuntime(base)
     val request=JSONObject(payloadJson)
     if(request.optString("model").isBlank()){
      val models=JSONObject(httpRequest("${base}/v1/models","GET",null,6000,10000))
      val entries=models.optJSONArray("data")?:models.optJSONArray("models")
      val first=entries?.optJSONObject(0)
      val model=first?.optString("id",first.optString("name","")).orEmpty()
      if(model.isBlank())throw IOException("Локальный сервер зрения не сообщил ID модели в /v1/models.")
      request.put("model",model)
     }
     val response=JSONObject(httpRequest("${base}/v1/chat/completions","POST",request.toString(),8000,180000))
     val message=response.optJSONArray("choices")?.optJSONObject(0)?.optJSONObject("message")?:throw IOException("Визуальная модель вернула ответ без message.")
     val raw=message.opt("content")
     val text=when(raw){is String->raw;is JSONArray->buildString{for(index in 0 until raw.length())append(raw.optJSONObject(index)?.optString("text").orEmpty())};else->""}.trim()
     if(text.isBlank())throw IOException("Визуальная модель вернула пустой результат.")
     JSONObject().put("ok",true).put("model",response.optString("model","local-vision")).put("text",text).put("mode","local-vision")
    }.getOrElse{error->JSONObject().put("ok",false).put("error",error.message?:"Не удалось выполнить локальный визуальный анализ.")}
    val js="window.KCIraVision&&window.KCIraVision.resolveNativeAnalysis(${JSONObject.quote(callbackId)},$result)"
    runOnUiThread{webView?.evaluateJavascript(js,null)}
   }
  }
  @JavascriptInterface fun researchWeb(query:String,callbackId:String){
   if(callbackId.isBlank()||callbackId.length>80||query.isBlank()||query.length>400)return
   worker.execute{
    val result=runCatching{performWebResearch(query)}.fold({it},{e->JSONObject().put("ok",false).put("error",e.message?:"Не удалось выполнить интернет-поиск.")})
    val js="window.IraApp&&window.IraApp.resolveWebResearch(${JSONObject.quote(callbackId)},$result)"
    runOnUiThread{webView?.evaluateJavascript(js,null)}
   }
  }
  @JavascriptInterface fun checkConnection(callbackId:String){
   if(callbackId.isBlank()||callbackId.length>80)return
   worker.execute{
    val result=runCatching{
     if(!serverHealthy())throw IOException("Локальный сервер пока не запущен.")
     val server=discoverModelServer()?:throw IOException("На устройстве не найден локальный OpenAI-совместимый runtime с доступной моделью.")
     JSONObject().put("ok",true).put("model",server.second.first()).put("endpoint",server.first).put("ownedByIra",modelStartedByIra).put("mode","local-only")
    }.getOrElse{e->JSONObject().put("ok",false).put("error",e.message?:"Проверка локальной связи не удалась.")}
    val js="window.IraApp&&window.IraApp.resolveConnection&&window.IraApp.resolveConnection($result)"
    runOnUiThread{webView?.evaluateJavascript(js,null)}
   }
  }
  @JavascriptInterface fun startListening(){runOnUiThread{
   if(ContextCompat.checkSelfPermission(this@IrochkaActivity,Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)startRecognition()
   else requestMicPermission.launch(Manifest.permission.RECORD_AUDIO)
  }}
  @JavascriptInterface fun speak(text:String){runOnUiThread{val msg=text.take(1800);if(ttsReady)speakNative(msg)else pendingSpeech=msg}}
  @JavascriptInterface fun stopSpeaking(){runOnUiThread{pendingSpeech=null;textToSpeech?.stop()}}
  @JavascriptInterface fun openBrowser(url:String){
   val target=runCatching{Uri.parse(url.trim())}.getOrNull()
   val safe=if(target?.scheme=="https"&&!target.host.isNullOrBlank()&&target.userInfo.isNullOrBlank())target.toString() else "https://www.google.com/"
   runOnUiThread{browserLauncher.launch(Intent(this@IrochkaActivity,IrochkaBrowserActivity::class.java).putExtra(IrochkaBrowserActivity.EXTRA_URL,safe))}
  }
  @JavascriptInterface fun openChrome(url:String){
   val target=runCatching{android.net.Uri.parse(url.trim())}.getOrElse{return}
   if(target.scheme!="https"||target.host.isNullOrBlank()||!target.userInfo.isNullOrBlank())return
   runOnUiThread{
    val chromeIntent=Intent(Intent.ACTION_VIEW,target).apply{setPackage("com.android.chrome")}
    try{startActivity(chromeIntent)}catch(_:Exception){
     runCatching{startActivity(Intent(Intent.ACTION_VIEW,target))}
      .onFailure{notifyJs("onStatusMessage","Google Chrome недоступен, и Android не смог открыть HTTPS-ссылку другим браузером.")}
    }
   }
  }
  @JavascriptInterface fun openSpeechSettings(){runOnUiThread{openSpeechRecognitionSettings()}}
  @JavascriptInterface fun copyText(value:String){runOnUiThread{val text=value.take(12000);if(text.isNotBlank()){val clipboard=getSystemService(CLIPBOARD_SERVICE) as android.content.ClipboardManager;clipboard.setPrimaryClip(android.content.ClipData.newPlainText("Команды диагностики Ирочки",text));notifyJs("onStatusMessage","Команды диагностики скопированы. Вставь их в Termux вручную.")}}}
  @JavascriptInterface fun toggleModel(){
   runOnUiThread{
    
    worker.execute{
     val active=loadedModelId()
     if(active.isNullOrBlank()&&checkSelfPermission(TERMUX_PERMISSION)!=PackageManager.PERMISSION_GRANTED){
      runOnUiThread{startRuntimeAfterTermuxGrant=true;requestTermuxPermissionHelp()}
     }else if(active.isNullOrBlank()){
      val result=runCatching{ensureLocalServer();val id=loadedModelId()?:throw IOException("Runtime запущен, но модель не появилась в /v1/models.");id to modelStartedByIra}
      runOnUiThread{if(result.isSuccess){val (id,owned)=result.getOrThrow();notifyJs(if(owned)"onModelStarted" else "onExternalModel",if(owned)"Собственный runtime Ирочки запущен через Termux: $id" else "Подключена уже работающая внешняя модель: $id.")}else notifyJs("onError",result.exceptionOrNull()?.message?:"Не удалось запустить локальную модель.")}
     }else if(!modelStartedByIra){
      runOnUiThread{notifyJs("onExternalModel","Обнаружена работающая внешняя модель: $active. Подключаю чат к ней, но не останавливаю чужой процесс.")}
     }else{
      val stopped=runCatching{runTermuxCommand("stop");repeat(15){Thread.sleep(1000L);if(loadedModelId().isNullOrBlank())return@runCatching true};false}
      runOnUiThread{
       if(stopped.isSuccess&&stopped.getOrNull()==true){modelStartedByIra=false;notifyJs("onModelStopped","Собственный локальный процесс Ирочки остановлен.")}
       else notifyJs("onError","Termux не подтвердил остановку собственного процесса Ирочки. Чужие процессы не затрагивались.")
      }
     }
    }
   }
  }
  @JavascriptInterface fun stopModel(){runOnUiThread{
   
   worker.execute{val result=runCatching{stopOwnedModel(force=true)};runOnUiThread{
    val msg=if(result.isSuccess)"Локальная модель выключена." else "Не удалось остановить модель: ${result.exceptionOrNull()?.message}"
    notifyJs("onModelStopped",msg)
   }}
  }}
  @JavascriptInterface fun closeApp(){runOnUiThread{finish()}}
 }

 override fun onResume(){
  super.onResume()
  if(webView!=null){
   notifyJs("onPermissionsChanged",permissionSnapshot().toString())
   if(termuxPermissionSettingsOpened){
    termuxPermissionSettingsOpened=false
    if(permissionGranted(TERMUX_PERMISSION)){
     if(startRuntimeAfterTermuxGrant)startOwnedRuntimeAfterPermission()
     else notifyJs("onStatusMessage","Разрешение Termux подтверждено в настройках Android.")
    }else{
     notifyJs("onStatusMessage","Разрешение Termux пока выключено. Включи «Run commands in Termux environment» в дополнительных разрешениях приложения Ирочка.")
    }
   }
  }
 }

 override fun onCreate(savedInstanceState:Bundle?){
  super.onCreate(savedInstanceState)
  WindowCompat.setDecorFitsSystemWindows(window,true)
  window.statusBarColor=android.graphics.Color.rgb(250,247,242)
  window.navigationBarColor=android.graphics.Color.rgb(250,247,242)
  WindowInsetsControllerCompat(window,window.decorView).apply{isAppearanceLightStatusBars=true;isAppearanceLightNavigationBars=true}
  textToSpeech=TextToSpeech(this){result->
   ttsReady=result==TextToSpeech.SUCCESS
   if(ttsReady){
    val localRussianVoice=textToSpeech?.voices?.filter{it.locale.language=="ru"&&!it.isNetworkConnectionRequired}?.maxByOrNull{it.quality}
    if(localRussianVoice!=null)textToSpeech?.voice=localRussianVoice
    else{
     val language=textToSpeech?.setLanguage(java.util.Locale("ru","RU"))
     if(language==TextToSpeech.LANG_MISSING_DATA||language==TextToSpeech.LANG_NOT_SUPPORTED){ttsReady=false;notifyJs("onError","На телефоне не установлен русский голос Android TTS.")}
    }
    textToSpeech?.setOnUtteranceProgressListener(object:UtteranceProgressListener(){
     override fun onStart(id:String?){if(id=="ira-voice")notifyJs("onSpeechStart","")}
     override fun onDone(id:String?){if(id=="ira-voice")notifyJs("onSpeechDone","")}
     override fun onError(id:String?){notifyJs("onError","Не удалось воспроизвести голосовой ответ.")}
    })
    pendingSpeech?.let{pendingSpeech=null;speakNative(it)}
   }else notifyJs("onError","Не удалось запустить системный синтез речи Android.")
  }
  val loader=WebViewAssetLoader.Builder().setDomain("appassets.androidplatform.net").addPathHandler("/",WebViewAssetLoader.AssetsPathHandler(this)).build()
  val view=WebView(this)
  view.settings.javaScriptEnabled=true;view.settings.domStorageEnabled=true;view.settings.allowFileAccess=false;view.settings.allowContentAccess=false
  view.settings.safeBrowsingEnabled=true;view.settings.mediaPlaybackRequiresUserGesture=true;view.settings.mixedContentMode=android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
  view.addJavascriptInterface(IraBridge(),"IraAppBridge")
  view.webViewClient=object:WebViewClientCompat(){
   override fun shouldInterceptRequest(view:WebView,request:WebResourceRequest):WebResourceResponse?=loader.shouldInterceptRequest(request.url)?:super.shouldInterceptRequest(view,request)
   override fun shouldOverrideUrlLoading(view:WebView,request:WebResourceRequest):Boolean{
    val uri=request.url
    if(uri.scheme=="https"&&(uri.host=="appassets.androidplatform.net"||(uri.host=="alexsandrkomarov1-wq.github.io"&&uri.path?.startsWith("/-ArtBukaBot-/")==true)))return false
    if(uri.scheme=="https")runCatching{startActivity(Intent(Intent.ACTION_VIEW,uri))}
    return true
   }
  }
  view.webChromeClient=object:WebChromeClient(){
   override fun onPermissionRequest(request:PermissionRequest){
    runOnUiThread{
     val origin=request.origin
     if(origin.scheme!="https"||origin.host!="appassets.androidplatform.net"){request.deny();return@runOnUiThread}
     val approved=mutableListOf<String>()
     val missing=mutableListOf<String>()
     for(resource in request.resources){
      val permission=when(resource){PermissionRequest.RESOURCE_AUDIO_CAPTURE->Manifest.permission.RECORD_AUDIO;PermissionRequest.RESOURCE_VIDEO_CAPTURE->Manifest.permission.CAMERA;else->{request.deny();return@runOnUiThread}}
      approved.add(resource)
      if(ContextCompat.checkSelfPermission(this@IrochkaActivity,permission)!=PackageManager.PERMISSION_GRANTED&&!missing.contains(permission))missing.add(permission)
     }
     if(approved.isEmpty()){request.deny();return@runOnUiThread}
     if(missing.isEmpty()){request.grant(approved.toTypedArray());return@runOnUiThread}
     pendingMediaPermission?.deny()
     pendingMediaPermission=request
     pendingMediaResources=approved.toTypedArray()
     requestWebMediaPermissions.launch(missing.toTypedArray())
    }
   }
   override fun onPermissionRequestCanceled(request:PermissionRequest){
    if(pendingMediaPermission===request){pendingMediaPermission=null;pendingMediaResources=null}
   }
   override fun onShowFileChooser(view:WebView,callback:ValueCallback<Array<Uri>>,params:WebChromeClient.FileChooserParams):Boolean{
    pendingFileChooser?.onReceiveValue(null)
    pendingFileChooser=callback
    val intent=Intent(Intent.ACTION_OPEN_DOCUMENT).apply{
     addCategory(Intent.CATEGORY_OPENABLE)
     type="*/*"
     putExtra(Intent.EXTRA_MIME_TYPES,arrayOf("image/*","video/*"))
     putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true)
    }
    return runCatching{requestMediaFiles.launch(intent);true}.getOrElse{pendingFileChooser=null;callback.onReceiveValue(null);false}
   }
  }
  webView=view;setContentView(view);view.loadUrl("https://appassets.androidplatform.net/irochka/index.html")
  requestTermuxPermissionOnFirstLaunch()
 }

  private fun openSpeechRecognitionSettings(){
  val intents=listOf(
   Intent("android.settings.VOICE_INPUT_SETTINGS"),
   Intent("android.settings.SPEECH_SETTINGS"),
   Intent(Settings.ACTION_SETTINGS)
  )
  for(intent in intents){
   if(runCatching{startActivity(intent)}.isSuccess){
    notifyJs("onStatusMessage","Открой раздел «Голосовой ввод» или «Распознавание речи» и проверь, что для русского языка установлен пакет распознавания. Затем вернись в Ирочку.")
    return
   }
  }
  notifyJs("onError","Не удалось открыть настройки голосового ввода Android.")
 }
 private fun requestTermuxPermissionOnFirstLaunch(){
  worker.execute{
   val prefs=getSharedPreferences("irochka_permissions",MODE_PRIVATE)
   if(prefs.getBoolean("termux_run_command_prompted",false))return@execute
   if(!packageInstalled(TERMUX_PACKAGE)||checkSelfPermission(TERMUX_PERMISSION)==PackageManager.PERMISSION_GRANTED)return@execute
   if(discoverModelServer()!=null)return@execute
   prefs.edit().putBoolean("termux_run_command_prompted",true).apply()
   // Do not preflight Termux metadata here. A failed metadata lookup must never suppress
   // the Android permission request that the user needs to grant this app.
   runOnUiThread{requestTermuxPermissionHelp()}
  }
 }
 private fun requestTermuxPermissionHelp(){
  if(!packageInstalled(TERMUX_PACKAGE)){
   val message="Termux не найден (пакет com.termux). Установи и один раз открой Termux. Файлы модели Ирочки не затрагиваются."
   if(!failPendingTermuxChat(message))notifyJs("onError",message)
   return
  }
  if(permissionGranted(TERMUX_PERMISSION)){
   startOwnedRuntimeAfterPermission()
   return
  }
  // Termux documents RUN_COMMAND as an app-info Additional permission, not a normal runtime prompt.
  // Open Irochka App Info directly; onResume() rechecks the grant and resumes the queued chat.
  termuxPermissionSettingsOpened=true
  notifyJs("onStatusMessage","Открываю разрешения Ирочки. Включи «Run commands in Termux environment» в разделе «Дополнительные разрешения», затем вернись сюда.")
  launchApplicationSettings()
 }
 private fun failPendingTermuxChat(message:String):Boolean{
  val pending=pendingTermuxChat?:return false
  pendingTermuxChat=null
  deliverChat(pending.second,JSONObject().put("ok",false).put("error",message))
  return true
 }
 private fun startOwnedRuntimeAfterPermission(){
  startRuntimeAfterTermuxGrant=false
  val pending=pendingTermuxChat
  pendingTermuxChat=null
  notifyJs("onStatusMessage","Разрешение Termux подтверждено. Запускаю собственный локальный runtime…")
  worker.execute{
   val result=runCatching{
    ensureLocalServer()
    val model=loadedModelId()?:throw IOException("Termux запустился, но модель не появилась в /v1/models.")
    val answer=pending?.let{requestLocalChat(it.first)}
    model to answer
   }
   runOnUiThread{
    if(result.isSuccess){
     val (model,answer)=result.getOrThrow()
     notifyJs("onModelStarted","Собственный локальный runtime Ирочки запущен: $model")
     if(pending!=null&&answer!=null)deliverChat(pending.second,answer)
    }else{
     val message=result.exceptionOrNull()?.message?:"Разрешение получено, но локальный runtime не запустился."
     notifyJs("onError",message)
     if(pending!=null)deliverChat(pending.second,JSONObject().put("ok",false).put("error",message))
    }
   }
  }
 }
 private fun ensureLocalServer(){
  if(!loadedModelId().isNullOrBlank())return
  if(!packageInstalled(TERMUX_PACKAGE))throw IOException("Termux не найден на устройстве.")
  if(checkSelfPermission(TERMUX_PERMISSION)!=PackageManager.PERMISSION_GRANTED)throw SecurityException("Разреши Ирочке право «Run commands in Termux environment» в дополнительных разрешениях Android.")
  runTermuxCommand("start");modelStartedByIra=true
  repeat(90){Thread.sleep(1000);if(serverHealthy())return}
  throw IOException("Termux не поднял локальный сервер за 90 секунд. Проверь allow-external-apps=true и лог ~/.irochka-runtime/llama-server.log.")
 }
 private fun discoverModelServer():Pair<String,List<String>>? {
  val ports=listOf(8080,1234,12345,11434,8000,8081,8082)
  val candidates=(listOfNotNull(activeServerUrl)+ports.map{"http://127.0.0.1:$it"}).distinct()
  for(base in candidates){
   val ids=runCatching{
    val response=JSONObject(httpRequest("$base/v1/models","GET",null,700,1200))
    val entries=response.optJSONArray("data")?:response.optJSONArray("models")
    val found=mutableListOf<String>()
    if(entries!=null){
     for(index in 0 until entries.length()){
      val item=entries.optJSONObject(index)
      if(item!=null){
       val id=item.optString("id",item.optString("name","")).trim()
       if(id.isNotEmpty()&&!found.contains(id))found.add(id)
      }
     }
    }
    found
   }.getOrDefault(emptyList())
   if(ids.isNotEmpty()){activeServerUrl=base;return base to ids}
  }
  return null
 }
 private fun loadedModelId():String?=discoverModelServer()?.second?.firstOrNull()
 private fun serverHealthy():Boolean=discoverModelServer()!=null

 private fun requestLocalChat(payloadJson:String):JSONObject{
  val server=discoverModelServer()?:throw IOException("На устройстве не найден локальный OpenAI-совместимый runtime с доступной моделью.")
  val base=server.first
  val modelId=server.second.first()
  val request=JSONObject(payloadJson).put("model",modelId).put("stream",false)
   // Qwen3 must return a user-facing answer, not spend the short-chat token budget on hidden reasoning.
   request.put("chat_template_kwargs",JSONObject().put("enable_thinking",false))
  val response=JSONObject(httpRequest("$base/v1/chat/completions","POST",request.toString()))
  val message=response.optJSONArray("choices")?.optJSONObject(0)?.optJSONObject("message")?:throw IOException("Локальный сервер вернул ответ без message.")
  val raw=message.opt("content")
  val answer=when(raw){is String->raw;is JSONArray->buildString{for(i in 0 until raw.length())append(raw.optJSONObject(i)?.optString("text").orEmpty())};else->""}.trim()
  if(answer.isBlank()){
    val reasoning=message.optString("reasoning_content","").trim()
    val finishReason=response.optJSONArray("choices")?.optJSONObject(0)?.optString("finish_reason").orEmpty()
    val detail=if(reasoning.isNotBlank()) "Модель вернула только канал рассуждений без итогового ответа (finish_reason=$finishReason). Проверьте поддержку chat_template_kwargs в установленном llama-server." else "Локальная модель вернула пустой ответ."
    throw IOException(detail)
   }
  return JSONObject().put("ok",true).put("model",response.optString("model",modelId)).put("text",answer).put("mode","local-only")
 }
 private fun httpRequest(address:String,method:String,body:String?,connectTimeout:Int=8000,readTimeout:Int=180000):String{
  val c=URL(address).openConnection() as HttpURLConnection
  try{
   c.requestMethod=method;c.connectTimeout=connectTimeout;c.readTimeout=readTimeout;c.setRequestProperty("Accept","application/json")
   if(body!=null){c.doOutput=true;c.setRequestProperty("Content-Type","application/json; charset=utf-8");c.outputStream.use{it.write(body.toByteArray(Charsets.UTF_8))}}
   val code=c.responseCode;val stream=if(code in 200..299)c.inputStream else c.errorStream
   val text=stream?.bufferedReader(Charsets.UTF_8)?.use{it.readText()}.orEmpty()
   if(code !in 200..299)throw IOException("Локальный сервер HTTP $code: \${text.take(500)}")
   return text
  }finally{c.disconnect()}
 }
 private fun validatePublicHttps(address:String):URL{
  val uri=runCatching{java.net.URI(address)}.getOrElse{throw IOException("Некорректный адрес страницы.")}
  if(!uri.scheme.equals("https",true)||uri.host.isNullOrBlank()||uri.userInfo!=null||uri.port !in listOf(-1,443))throw IOException("Разрешены только публичные HTTPS-страницы.")
  val host=uri.host.lowercase(java.util.Locale.ROOT)
  if(host=="localhost"||host.endsWith(".localhost")||host.endsWith(".local")||host.endsWith(".internal"))throw IOException("Локальные адреса недоступны интернет-модулю.")
  val addresses=runCatching{InetAddress.getAllByName(host)}.getOrElse{throw IOException("Не удалось определить адрес сайта: $host")}
  if(addresses.isEmpty()||addresses.any{a->
   val b=a.address.map{it.toInt() and 255}
   val privateV4=a is java.net.Inet4Address && (
    b[0]==0||b[0]==10||b[0]==127||b[0]>=224||
    (b[0]==169&&b[1]==254)||(b[0]==172&&b[1] in 16..31)||
    (b[0]==192&&b[1]==168)||(b[0]==100&&b[1] in 64..127)||
    (b[0]==192&&b[1]==0)||(b[0]==198&&b[1] in 18..19))
   a.isAnyLocalAddress||a.isLoopbackAddress||a.isLinkLocalAddress||a.isSiteLocalAddress||a.isMulticastAddress||privateV4||
    (a is java.net.Inet6Address && (b[0] and 0xfe)==0xfc)
  })throw IOException("Сайт разрешается в локальный или служебный IP-адрес. Запрос заблокирован.")
  return URL(uri.toASCIIString())
 }
 private fun getPublicPage(address:String,maxBytes:Int=1_500_000):Pair<String,String>{
  var current=validatePublicHttps(address)
  for(redirect in 0..3){
   val c=current.openConnection() as HttpURLConnection
   try{
    c.instanceFollowRedirects=false;c.requestMethod="GET";c.connectTimeout=10000;c.readTimeout=15000
    c.setRequestProperty("User-Agent","Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36")
    c.setRequestProperty("Accept","text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.1")
    val code=c.responseCode
    if(code in 300..399){
     if(redirect==3)throw IOException("Слишком много перенаправлений сайта.")
     val location=c.getHeaderField("Location")?:throw IOException("Сайт вернул перенаправление без адреса.")
     current=validatePublicHttps(URL(current,location).toString())
    }else{
     if(code !in 200..299)throw IOException("Сайт вернул HTTP $code: ${current.host}")
     val type=c.contentType?.lowercase(java.util.Locale.ROOT).orEmpty()
     if(!type.contains("text/html")&&!type.contains("application/xhtml")&&!type.contains("text/plain"))throw IOException("Страница не содержит читаемый HTML или текст: $type")
     val output=java.io.ByteArrayOutputStream()
     c.inputStream.use{input->val buffer=ByteArray(8192);var total=0;while(true){val n=input.read(buffer);if(n<0)break;total+=n;if(total>maxBytes)throw IOException("Страница слишком большая для безопасного чтения.");output.write(buffer,0,n)}}
     return current.toString() to output.toString(Charsets.UTF_8.name())
    }
   }finally{c.disconnect()}
  }
  throw IOException("Не удалось прочитать страницу.")
 }
 private fun htmlText(raw:String):String{
  val cleaned=raw.replace(Regex("(?is)<!--.*?-->"),"")
   .replace(Regex("(?is)<(script|style|noscript|svg|canvas|iframe|nav|footer|header|form|aside)\\b[^>]*>.*?</\\1\\s*>")," ")
   .replace(Regex("(?is)<(br|p|div|li|h[1-6]|article|section|tr)\\b[^>]*>"),"\n")
  return android.text.Html.fromHtml(cleaned,android.text.Html.FROM_HTML_MODE_COMPACT).toString()
   .replace(Regex("[\\t\\x0B\\f\\r ]+")," ").replace(Regex(" *\\n *"),"\n").replace(Regex("\\n{3,}"),"\n\n").trim()
 }
 private fun extractPublicationDate(source:String):String{
  val meta=Regex("(?is)<meta\\b[^>]*(?:property|name)\\s*=\\s*[\"'](?:article:published_time|datePublished|datepublished|pubdate|publishdate|date)[\"'][^>]*>").find(source)
  val metaTag=meta?.value.orEmpty()
  val content=Regex("(?i)content\\s*=\\s*[\"']([^\"']+)[\"']").find(metaTag)?.groupValues?.get(1)
  val jsonDate=Regex("(?is)[\"']datePublished[\"']\\s*:\\s*[\"']([^\"']+)[\"']").find(source)?.groupValues?.get(1)
  val timeDate=Regex("(?is)<time\\b[^>]*datetime\\s*=\\s*[\"']([^\"']+)[\"']").find(source)?.groupValues?.get(1)
  val visibleDate=Regex("\\b20\\d{2}-\\d{2}-\\d{2}(?:T[0-9:.+Z-]+)?|\\b\\d{1,2}[./]\\d{1,2}[./]20\\d{2}").find(source)?.value
  val candidate=sequenceOf(content,jsonDate,timeDate,visibleDate).filterNotNull().firstOrNull{Regex("^(?:20\\d{2}-\\d{2}-\\d{2}|\\d{1,2}[./]\\d{1,2}[./]20\\d{2})").containsMatchIn(it.trim())}
  return candidate?.trim()?.take(40).orEmpty()
 }
 private fun publicationDateSortKey(value:String):String{
  val v=value.trim()
  if(Regex("^20\\d{2}-\\d{2}-\\d{2}").containsMatchIn(v))return v.take(10)
  val ru=Regex("^(\\d{1,2})[./](\\d{1,2})[./](20\\d{2})").find(v)?:return "0000-00-00"
  return ru.groupValues[3]+"-"+ru.groupValues[2].padStart(2,'0')+"-"+ru.groupValues[1].padStart(2,'0')
 }
 private fun parseGoogleCandidates(html:String,searchUrl:String):List<Triple<String,String,String>>{
  val resultPattern=Regex("(?is)<a\\b([^>]*)href\\s*=\\s*[\"']([^\"']+)[\"']([^>]*)>\\s*<h3\\b[^>]*>(.*?)</h3>")
  val candidates=mutableListOf<Triple<String,String,String>>()
  for(match in resultPattern.findAll(html)){
   val rawHref=match.groupValues[2]
   val title=android.text.Html.fromHtml(match.groupValues[4],android.text.Html.FROM_HTML_MODE_COMPACT).toString().trim()
   val resolved=runCatching{
    val candidate=URL(URL(searchUrl),rawHref)
    val redirected=candidate.query?.let{q->Regex("(?:^|&)q=([^&]+)").find(q)?.groupValues?.get(1)?.let{java.net.URLDecoder.decode(it,"UTF-8")}}?:candidate.toString()
    validatePublicHttps(redirected).toString()
   }.getOrNull()?:continue
   if(title.isBlank()||resolved.contains("google.com/search")||candidates.any{it.second==resolved})continue
   val from=maxOf(0,match.range.first-1400);val to=minOf(html.length,match.range.last+1800)
   val excerpt=android.text.Html.fromHtml(html.substring(from,to),android.text.Html.FROM_HTML_MODE_COMPACT).toString().replace(Regex("\\s+")," ").trim().take(700)
   candidates.add(Triple(title.take(180),resolved,excerpt))
   if(candidates.size>=5)break
  }
  return candidates
 }
 private fun parseYandexCandidates(html:String,searchUrl:String):List<Triple<String,String,String>>{
  val anchorPattern=Regex("(?is)<a\\b[^>]*href\\s*=\\s*[\"']([^\"']+)[\"'][^>]*>(.*?)</a>")
  val candidates=mutableListOf<Triple<String,String,String>>()
  for(match in anchorPattern.findAll(html)){
   val title=android.text.Html.fromHtml(Regex("(?is)<svg\\b.*?</svg>").replace(match.groupValues[2]," "),android.text.Html.FROM_HTML_MODE_COMPACT).toString().replace(Regex("\\s+")," ").trim()
   if(title.length<5||title.length>180||title.lowercase() in setOf("картинки","видео","карты","переводчик","маркет","картинки и видео"))continue
   val resolved=runCatching{
    val candidate=URL(URL(searchUrl),match.groupValues[1])
    val queryParts=candidate.query.orEmpty()
    val redirected=Regex("(?:^|&)(?:url|target|to)=([^&]+)").find(queryParts)?.groupValues?.get(1)?.let{java.net.URLDecoder.decode(it,"UTF-8")}?:candidate.toString()
    val safe=validatePublicHttps(redirected)
    if(safe.host.contains("yandex.")||safe.host.contains("google."))throw IOException("Ссылка ведёт обратно в поисковик.")
    safe.toString()
   }.getOrNull()?:continue
   if(candidates.any{it.second==resolved})continue
   val from=maxOf(0,match.range.first-900);val to=minOf(html.length,match.range.last+1400)
   val excerpt=android.text.Html.fromHtml(html.substring(from,to),android.text.Html.FROM_HTML_MODE_COMPACT).toString().replace(Regex("\\s+")," ").trim().take(700)
   candidates.add(Triple(title,resolved,excerpt))
   if(candidates.size>=5)break
  }
  return candidates
 }
 private fun performWebResearch(query:String):JSONObject{
  val directUrl=Regex("https://[^\\s<>\\\"']+").find(query)?.value?.trimEnd('.',',',';',')',']')
  if(!directUrl.isNullOrBlank()){
   val (_,page)=getPublicPage(directUrl)
   val text=htmlText(page).take(3600)
   if(text.isBlank())throw IOException("Не удалось извлечь текст из указанной страницы.")
   val title=Regex("(?is)<title[^>]*>(.*?)</title>").find(page)?.groupValues?.get(1)?.let{android.text.Html.fromHtml(it,android.text.Html.FROM_HTML_MODE_COMPACT).toString().trim()}?.take(180).orEmpty().ifBlank{directUrl}
   val date=extractPublicationDate(page)
   return JSONObject().put("ok",true).put("query",query.take(300)).put("engine","direct-https").put("results",JSONArray().put(JSONObject().put("title",title).put("url",directUrl).put("text",text).put("publishedAt",date).put("dateStatus",if(date.isBlank())"Дата публикации не подтверждена" else "Дата публикации: $date")))
  }
  var engine="Google Search"
  var searchUrl="https://www.google.com/search?q="+java.net.URLEncoder.encode(query.take(300),"UTF-8")+"&num=5&filter=0"
  var candidates=runCatching{
   val html=getPublicPage(searchUrl,1_500_000).second
   if(Regex("(?is)(unusual traffic|our systems have detected|sorry/index)").containsMatchIn(html))throw IOException("Google ограничил автоматический запрос или потребовал подтверждение.")
   parseGoogleCandidates(html,searchUrl)
  }.getOrElse{emptyList()}
  if(candidates.isEmpty()){
   engine="Yandex Search"
   searchUrl="https://yandex.com/search/?text="+java.net.URLEncoder.encode(query.take(300),"UTF-8")+"&numdoc=5"
   candidates=runCatching{
    val html=getPublicPage(searchUrl,1_500_000).second
    if(Regex("(?is)(captcha|showcaptcha|робот|подтвердите, что вы не робот)").containsMatchIn(html))throw IOException("Яндекс запросил подтверждение, что запрос выполняет человек.")
    parseYandexCandidates(html,searchUrl)
   }.getOrElse{throw IOException("Google не вернул доступные результаты; резервный поиск Яндекса тоже не удался: "+(it.message?:"ошибка запроса"))}
  }
  if(candidates.isEmpty())throw IOException("Google и Яндекс не вернули доступных ссылок. Возможно, поисковая выдача изменилась или требуется подтверждение.")
  val collected=mutableListOf<JSONObject>()
  for((title,url,excerpt) in candidates.take(5)){
   val page=runCatching{getPublicPage(url).second}.getOrElse{""}
   val body=if(page.isBlank())"" else htmlText(page).take(3600)
   val pageTitle=Regex("(?is)<title[^>]*>(.*?)</title>").find(page)?.groupValues?.get(1)?.let{android.text.Html.fromHtml(it,android.text.Html.FROM_HTML_MODE_COMPACT).toString().trim()}?.take(180).orEmpty().ifBlank{title}
   val date=if(page.isBlank())extractPublicationDate(excerpt) else extractPublicationDate(page).ifBlank{extractPublicationDate(excerpt)}
   val content=body.ifBlank{excerpt}
   if(content.isNotBlank())collected.add(JSONObject().put("title",pageTitle).put("url",url).put("text",content).put("publishedAt",date).put("dateStatus",if(date.isBlank())"Дата публикации не подтверждена" else "Дата публикации: $date"))
  }
  if(collected.isEmpty())throw IOException("Google показал результаты, но не удалось получить текст ни одной из пяти страниц.")
  val sorted=collected.sortedWith(compareByDescending<JSONObject>{publicationDateSortKey(it.optString("publishedAt"))})
  val output=JSONArray();sorted.forEach{output.put(it)}
  return JSONObject().put("ok",true).put("query",query.take(300)).put("engine",engine).put("requestedResults",5).put("analyzedResults",output.length()).put("dateOrder","publication-date-descending; unknown dates last").put("results",output)
 }
 private fun packageInstalled(name:String):Boolean=runCatching{packageManager.getPackageInfo(name,0)}.isSuccess

 private fun runTermuxCommand(action:String){
  if(checkSelfPermission(TERMUX_PERMISSION)!=PackageManager.PERMISSION_GRANTED)throw SecurityException("Нет разрешения Android на запуск команд Termux.")
  val script=assets.open("termux/irochka-llama-control.sh").bufferedReader(Charsets.UTF_8).use{it.readText()}
  val intent=Intent(TERMUX_ACTION).apply{
   setClassName(TERMUX_PACKAGE,TERMUX_SERVICE)
   putExtra("com.termux.RUN_COMMAND_PATH",TERMUX_BASH)
   putExtra("com.termux.RUN_COMMAND_ARGUMENTS",arrayOf("-s","--",action))
   putExtra("com.termux.RUN_COMMAND_STDIN",script)
   putExtra("com.termux.RUN_COMMAND_WORKDIR",TERMUX_HOME)
   putExtra("com.termux.RUN_COMMAND_RUNNER","app-shell")
   putExtra("com.termux.RUN_COMMAND_BACKGROUND",true)
   putExtra("com.termux.RUN_COMMAND_COMMAND_LABEL",if(action=="start")"Ирочка: запуск локального ИИ" else "Ирочка: остановка собственного ИИ")
   putExtra("com.termux.RUN_COMMAND_COMMAND_DESCRIPTION","Управление локальным llama-server Ирочки в Termux. Используется только 127.0.0.1:8080; чужие процессы не останавливаются.")
   putExtra("com.termux.RUN_COMMAND_COMMAND_HELP","Разреши com.termux.permission.RUN_COMMAND для приложения Ирочка и allow-external-apps=true в ~/.termux/termux.properties.")
  }
  val started=startService(intent)
  if(started==null)throw IOException("Android не смог передать команду сервису com.termux.app.RunCommandService.")
 }
 private fun ensureVisionRuntime(base:String){
  fun ready():Boolean=runCatching{
   val models=JSONObject(httpRequest("$"+"{base}/v1/models","GET",null,1000,1500))
   val entries=models.optJSONArray("data")?:models.optJSONArray("models")
   entries!=null&&entries.length()>0
  }.getOrDefault(false)
  if(ready())return
  if(base !in setOf("http://127.0.0.1:8081","http://localhost:8081"))throw IOException("Визуальный сервер не отвечает на $base. Автозапуск Ирочки настроен на 127.0.0.1:8081.")
  runVisionTermuxCommand("start")
  repeat(30){Thread.sleep(1000);if(ready())return}
  throw IOException("Ирочка не нашла готовую локальную vision-модель. Нужны GGUF-модель с поддержкой изображений и файл mmproj*.gguf в одной папке. Текстовая Qwen 2.5 Instruct не подходит; загрузка не выполнялась.")
 }
 private fun runVisionTermuxCommand(action:String){
  if(checkSelfPermission(TERMUX_PERMISSION)!=PackageManager.PERMISSION_GRANTED)throw SecurityException("Для автоматического запуска локального зрения нужно разрешение Termux «Run commands in Termux environment».")
  val script=assets.open("termux/irochka-vision-control.sh").bufferedReader(Charsets.UTF_8).use{it.readText()}
  val intent=Intent(TERMUX_ACTION).apply{
   setClassName(TERMUX_PACKAGE,TERMUX_SERVICE)
   putExtra("com.termux.RUN_COMMAND_PATH",TERMUX_BASH)
   putExtra("com.termux.RUN_COMMAND_ARGUMENTS",arrayOf("-s","--",action))
   putExtra("com.termux.RUN_COMMAND_STDIN",script)
   putExtra("com.termux.RUN_COMMAND_WORKDIR",TERMUX_HOME)
   putExtra("com.termux.RUN_COMMAND_RUNNER","app-shell")
   putExtra("com.termux.RUN_COMMAND_BACKGROUND",true)
   putExtra("com.termux.RUN_COMMAND_COMMAND_LABEL","Ирочка: запуск локального зрения")
   putExtra("com.termux.RUN_COMMAND_COMMAND_DESCRIPTION","Запускает отдельную локальную мультимодальную модель на 127.0.0.1:8081. Не скачивает модели и не останавливает чужие процессы.")
   putExtra("com.termux.RUN_COMMAND_COMMAND_HELP","Поместите совместимую GGUF vision-модель и mmproj*.gguf в одну папку ~/models. Требуется allow-external-apps=true и разрешение RUN_COMMAND.")
  }
  if(startService(intent)==null)throw IOException("Android не смог передать команду запуска локального зрения в Termux.")
 }
 private fun stopOwnedModel(force:Boolean=false){
  
  if((modelStartedByIra||force)&&packageInstalled(TERMUX_PACKAGE)&&checkSelfPermission(TERMUX_PERMISSION)==PackageManager.PERMISSION_GRANTED)runTermuxCommand("stop")
  modelStartedByIra=false
 }

 private fun finishRecognition(value:String){
  if(recognitionResultDelivered)return
  val text=value.trim()
  if(text.isBlank())return
  recognitionResultDelivered=true
  mainHandler.removeCallbacks(recognitionTimeout)
  mainHandler.removeCallbacks(recognitionFallback)
  notifyJs("onResult",text)
 }

 private fun startRecognition(retry:Boolean=false,forceSystem:Boolean=false){
  if(!SpeechRecognizer.isRecognitionAvailable(this)){notifyJs("onError","На устройстве недоступно системное распознавание речи.");return}
  runCatching{
   mainHandler.removeCallbacks(recognitionTimeout)
   mainHandler.removeCallbacks(recognitionFallback)
   if(!retry){partialRecognitionText="";recognitionResultDelivered=false;recognitionFallbackTried=false}
   speechRecognizer?.cancel()
   speechRecognizer?.destroy()
   recognitionUsingOnDevice=Build.VERSION.SDK_INT>=Build.VERSION_CODES.S&&SpeechRecognizer.isOnDeviceRecognitionAvailable(this)&&!forceSystem
   speechRecognizer=(if(recognitionUsingOnDevice)SpeechRecognizer.createOnDeviceSpeechRecognizer(this)else SpeechRecognizer.createSpeechRecognizer(this)).also{r->
    r.setRecognitionListener(object:RecognitionListener{
     override fun onReadyForSpeech(params:Bundle?){notifyJs("onListening","")}
     override fun onBeginningOfSpeech(){notifyJs("onListening","")}
     override fun onRmsChanged(rmsdB:Float){}
     override fun onBufferReceived(buffer:ByteArray?){}
     override fun onEndOfSpeech(){mainHandler.removeCallbacks(recognitionFallback);mainHandler.postDelayed(recognitionFallback,1800L)}
     override fun onError(error:Int){
      mainHandler.removeCallbacks(recognitionTimeout)
      mainHandler.removeCallbacks(recognitionFallback)
      if(recognitionResultDelivered)return
      if(partialRecognitionText.isNotBlank()&&(error==SpeechRecognizer.ERROR_SERVER_DISCONNECTED||error==SpeechRecognizer.ERROR_NO_MATCH)){
       finishRecognition(partialRecognitionText);return
      }
      if(recognitionUsingOnDevice&&!recognitionFallbackTried&&(error==SpeechRecognizer.ERROR_SERVER_DISCONNECTED||error==SpeechRecognizer.ERROR_NO_MATCH||error==SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED||error==SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE)){
       recognitionFallbackTried=true
       notifyJs("onListening","Офлайн-распознаватель не справился. Пробую системную службу Android…")
       mainHandler.postDelayed({startRecognition(retry=true,forceSystem=true)},650L)
       return
      }
      val message=when(error){
       SpeechRecognizer.ERROR_NO_MATCH->"Распознаватель не разобрал русскую речь. Проверь микрофон и русский языковой пакет; открой настройки голосового ввода ниже."
       SpeechRecognizer.ERROR_SERVER_DISCONNECTED->"Офлайн- и системная службы распознавания Android отключились. Проверь службу распознавания речи в настройках телефона."
       SpeechRecognizer.ERROR_NETWORK,SpeechRecognizer.ERROR_NETWORK_TIMEOUT->"Системной службе распознавания нужна сеть или загруженный офлайн-пакет русского языка. Проверь подключение и пакет распознавания."
        SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED,SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE->"Служба распознавания не поддерживает русский язык или русский пакет не установлен. Открой настройки голосового ввода."
       else->"Ошибка распознавания речи Android: $error"
      }
      notifyJs("onError",message)
     }
     override fun onResults(results:Bundle?){
      mainHandler.removeCallbacks(recognitionTimeout)
      mainHandler.removeCallbacks(recognitionFallback)
      val text=results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty()
      if(text.isBlank()&&partialRecognitionText.isNotBlank())finishRecognition(partialRecognitionText)else if(text.isBlank())notifyJs("onError","Android не вернул распознанный текст. Попробуй сказать фразу ещё раз.")else finishRecognition(text)
     }
     override fun onPartialResults(partialResults:Bundle?){
      val text=partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty().trim()
      if(text.isNotBlank()){partialRecognitionText=text;notifyJs("onPartialResult",text)}
     }
     override fun onEvent(eventType:Int,params:Bundle?){}
    })
    val intent=Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply{
     putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);putExtra(RecognizerIntent.EXTRA_LANGUAGE,"ru-RU");putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE,"ru-RU");putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1);putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS,true);putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,!forceSystem)
    }
    mainHandler.removeCallbacks(recognitionTimeout);mainHandler.postDelayed(recognitionTimeout,20_000L)
    r.startListening(intent)
   }
  }.onFailure{notifyJs("onError",it.message?:"Не удалось включить микрофон.")}
 }
 private fun speakNative(message:String){if(textToSpeech?.speak(message,TextToSpeech.QUEUE_FLUSH,null,"ira-voice")==TextToSpeech.ERROR)notifyJs("onError","Android не смог запустить голосовой ответ.")}
 private fun deliverChat(id:String,result:JSONObject){val js="window.IraApp&&window.IraApp.resolveChat(${JSONObject.quote(id)},$result)";runOnUiThread{webView?.evaluateJavascript(js,null)}}
 private fun notifyJs(function:String,value:String){val js="window.IraApp&&window.IraApp.$function(${JSONObject.quote(value)})";runOnUiThread{webView?.evaluateJavascript(js,null)}}

 override fun onDestroy(){
  mainHandler.removeCallbacks(recognitionTimeout);mainHandler.removeCallbacks(recognitionFallback);speechRecognizer?.cancel();speechRecognizer?.destroy();speechRecognizer=null
  textToSpeech?.stop();textToSpeech?.shutdown();textToSpeech=null
  pendingMediaPermission?.deny();pendingMediaPermission=null;pendingMediaResources=null;pendingCameraPermissionCallback=""
  if(modelStartedByIra)runCatching{stopOwnedModel()}
  worker.shutdownNow();webView?.let{it.stopLoading();it.removeJavascriptInterface("IraAppBridge");it.destroy()};webView=null
  super.onDestroy()
 }
}
