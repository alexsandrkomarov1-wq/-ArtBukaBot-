package org.komarova.irochka

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewClientCompat
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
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
 private var speechRecognizer:SpeechRecognizer?=null
 private var textToSpeech:TextToSpeech?=null
 private var ttsReady=false
 private var pendingSpeech:String?=null
 @Volatile private var modelStartedByIra=false
 @Volatile private var activeServerUrl:String?=null
 @Volatile private var activeRequests=0
 private val worker=Executors.newSingleThreadExecutor()
 private val mainHandler=Handler(Looper.getMainLooper())
 private var partialRecognitionText=""
 private var recognitionResultDelivered=false
 private var recognitionFallbackTried=false
 private var recognitionUsingOnDevice=false
 private val recognitionFallback=Runnable{finishRecognition(partialRecognitionText)}
 private val recognitionTimeout=Runnable{
  mainHandler.removeCallbacks(recognitionFallback)
  if(partialRecognitionText.isNotBlank())finishRecognition(partialRecognitionText)
  else if(recognitionUsingOnDevice&&!recognitionFallbackTried){recognitionFallbackTried=true;notifyJs("onListening","Офлайн-служба не ответила. Переключаюсь на системную службу распознавания Android…");startRecognition(retry=true,forceSystem=true)}
  else{speechRecognizer?.cancel();notifyJs("onError","Служба распознавания Android не вернула текст за 20 секунд. Проверь выбранную службу распознавания и русский языковой пакет.")}
 }
 private val idleStop=Runnable{if(activeRequests==0&&modelStartedByIra)stopOwnedModel()}
 private val requestMicPermission=registerForActivityResult(ActivityResultContracts.RequestPermission()){granted->if(granted)startRecognition()else notifyJs("onError","Разрешение на микрофон не выдано.")}
 private val requestTermuxPermission=registerForActivityResult(ActivityResultContracts.RequestPermission()){granted->
  if(granted){
   worker.execute{
    val result=runCatching{ensureLocalServer();val id=loadedModelId()?:throw IOException("Termux запустился, но локальная модель не появилась в /v1/models.");id to modelStartedByIra}
    runOnUiThread{if(result.isSuccess){val (id,owned)=result.getOrThrow();notifyJs(if(owned)"onModelStarted" else "onExternalModel",if(owned)"Собственный runtime Ирочки запущен через Termux: $id" else "Подключена уже работающая внешняя модель: $id. Её процесс остаётся под управлением исходного приложения.")}else notifyJs("onError",result.exceptionOrNull()?.message?:"Не удалось запустить локальную модель.")}
   }
  }else notifyJs("onError","Доступ к Termux не разрешён. Разрешение можно включить в настройках Android для приложения «Ирочка».")
 }

 inner class IraBridge {
  @JavascriptInterface fun chat(payloadJson:String,callbackId:String){
   if(callbackId.isBlank()||callbackId.length>80||payloadJson.length>24000)return
   worker.execute{
    activeRequests++;mainHandler.removeCallbacks(idleStop)
    val result=runCatching{ensureLocalServer();requestLocalChat(payloadJson)}.getOrElse{e->JSONObject().put("ok",false).put("error",e.message?:"Не удалось обратиться к локальной модели.")}
    activeRequests--;deliverChat(callbackId,result)
    if(activeRequests==0&&modelStartedByIra)mainHandler.postDelayed(idleStop,120_000L)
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
  @JavascriptInterface fun copyText(value:String){runOnUiThread{val text=value.take(12000);if(text.isNotBlank()){val clipboard=getSystemService(CLIPBOARD_SERVICE) as android.content.ClipboardManager;clipboard.setPrimaryClip(android.content.ClipData.newPlainText("Команды диагностики Ирочки",text));notifyJs("onStatusMessage","Команды диагностики скопированы. Вставь их в Termux вручную.")}}}
  @JavascriptInterface fun toggleModel(){
   runOnUiThread{
    mainHandler.removeCallbacks(idleStop)
    if(checkSelfPermission(TERMUX_PERMISSION)!=PackageManager.PERMISSION_GRANTED){
     requestTermuxPermission.launch(TERMUX_PERMISSION)
     return@runOnUiThread
    }
    worker.execute{
     val active=loadedModelId()
     if(active.isNullOrBlank()){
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
   mainHandler.removeCallbacks(idleStop)
   worker.execute{val result=runCatching{stopOwnedModel(force=true)};runOnUiThread{
    val msg=if(result.isSuccess)"Локальная модель выключена." else "Не удалось остановить модель: ${result.exceptionOrNull()?.message}"
    notifyJs("onModelStopped",msg)
   }}
  }}
  @JavascriptInterface fun closeApp(){runOnUiThread{finish()}}
 }

 override fun onCreate(savedInstanceState:Bundle?){
  super.onCreate(savedInstanceState)
  WindowCompat.setDecorFitsSystemWindows(window,false)
  WindowInsetsControllerCompat(window,window.decorView).apply{hide(WindowInsetsCompat.Type.systemBars());systemBarsBehavior=WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE}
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
    if(uri.scheme=="https"&&uri.host=="appassets.androidplatform.net")return false
    if(uri.scheme=="https")runCatching{startActivity(Intent(Intent.ACTION_VIEW,uri))}
    return true
   }
  }
  webView=view;setContentView(view);view.loadUrl("https://appassets.androidplatform.net/irochka/index.html")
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
  val response=JSONObject(httpRequest("$base/v1/chat/completions","POST",request.toString()))
  val message=response.optJSONArray("choices")?.optJSONObject(0)?.optJSONObject("message")?:throw IOException("Локальный сервер вернул ответ без message.")
  val raw=message.opt("content")
  val answer=when(raw){is String->raw;is JSONArray->buildString{for(i in 0 until raw.length())append(raw.optJSONObject(i)?.optString("text").orEmpty())};else->""}.trim()
  if(answer.isBlank())throw IOException("Локальная модель вернула пустой ответ.")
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
 private fun stopOwnedModel(force:Boolean=false){
  mainHandler.removeCallbacks(idleStop)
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
      if(recognitionUsingOnDevice&&!recognitionFallbackTried&&(error==SpeechRecognizer.ERROR_SERVER_DISCONNECTED||error==SpeechRecognizer.ERROR_NO_MATCH)){
       recognitionFallbackTried=true
       notifyJs("onListening","Офлайн-распознаватель не справился. Пробую системную службу Android…")
       mainHandler.postDelayed({startRecognition(retry=true,forceSystem=true)},650L)
       return
      }
      val message=when(error){
       SpeechRecognizer.ERROR_NO_MATCH->"Обе службы распознавания не разобрали фразу. Проверь русский языковой пакет и попробуй говорить ближе к микрофону."
       SpeechRecognizer.ERROR_SERVER_DISCONNECTED->"Офлайн- и системная службы распознавания Android отключились. Проверь службу распознавания речи в настройках телефона."
       SpeechRecognizer.ERROR_NETWORK,SpeechRecognizer.ERROR_NETWORK_TIMEOUT->"Системная служба распознавания недоступна по сети. Проверь её офлайн-пакет русского языка и повтори."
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
     putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);putExtra(RecognizerIntent.EXTRA_LANGUAGE,"ru-RU");putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE,"ru-RU");putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1);putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS,true);putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true)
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
  mainHandler.removeCallbacks(idleStop);mainHandler.removeCallbacks(recognitionTimeout);mainHandler.removeCallbacks(recognitionFallback);speechRecognizer?.cancel();speechRecognizer?.destroy();speechRecognizer=null
  textToSpeech?.stop();textToSpeech?.shutdown();textToSpeech=null
  if(modelStartedByIra)runCatching{stopOwnedModel()}
  worker.shutdownNow();webView?.let{it.stopLoading();it.removeJavascriptInterface("IraAppBridge");it.destroy()};webView=null
  super.onDestroy()
 }
}
