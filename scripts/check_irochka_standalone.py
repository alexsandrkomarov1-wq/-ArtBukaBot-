from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(path): return (ROOT/path).read_text(encoding="utf-8")
page=read("irochka/index.md")
worker=read("cloudflare/worker/src/index.js")
activity=read("mobile/irochka-android/app/src/main/java/org/komarova/irochka/IrochkaActivity.kt")
manifest=read("mobile/irochka-android/app/src/main/AndroidManifest.xml")
runtime=read("mobile/irochka-android/app/src/main/assets/termux/irochka-llama-control.sh")
packaged_root=ROOT/"mobile/irochka-android/app/src/main/assets"
packaged_html_path=packaged_root/"irochka/index.html"
packaged_html=packaged_html_path.read_text(encoding="utf-8") if packaged_html_path.is_file() else ""
packaged_context_path=packaged_root/"assets/js/ira-page-context.js"
packaged_context=packaged_context_path.read_text(encoding="utf-8") if packaged_context_path.is_file() else ""
packaged_travel_path=packaged_root/"assets/js/irochka-travel-vlog.js"
packaged_travel=packaged_travel_path.read_text(encoding="utf-8") if packaged_travel_path.is_file() else ""
packaged_vision_path=packaged_root/"assets/js/ira-vision.js"
packaged_vision=packaged_vision_path.read_text(encoding="utf-8") if packaged_vision_path.is_file() else ""
packaged_chat_media_path=packaged_root/"assets/js/ira-chat-media.js"
packaged_chat_media=packaged_chat_media_path.read_text(encoding="utf-8") if packaged_chat_media_path.is_file() else ""
packaged_ai_mode_path=packaged_root/"assets/js/ira-ai-mode.js"
packaged_ai_mode=packaged_ai_mode_path.read_text(encoding="utf-8") if packaged_ai_mode_path.is_file() else ""
packaged_avatar_motion_path=packaged_root/"assets/js/ira-avatar-speech-motion.js"
packaged_avatar_motion=packaged_avatar_motion_path.read_text(encoding="utf-8") if packaged_avatar_motion_path.is_file() else ""
packaged_portrait_path=packaged_root/"assets/images/ira-fullbody.webp.b64"
packaged_portrait=packaged_portrait_path.read_text(encoding="utf-8") if packaged_portrait_path.is_file() else ""
gradle=read("mobile/irochka-android/app/build.gradle.kts")
security=read("mobile/irochka-android/app/src/main/res/xml/network_security_config.xml")
pipeline=read(".github/workflows/platform-installers.yml")
gradle_props=read("mobile/irochka-android/gradle.properties")
checks={
"Android internet research bridge is present":"fun researchWeb(query:String,callbackId:String)" in activity and "performWebResearch(query)" in activity and "resolveWebResearch" in activity,
"web research validates HTTPS destinations and blocks private network targets":"validatePublicHttps(address:String)" in activity and "isLoopbackAddress" in activity and "isSiteLocalAddress" in activity and "instanceFollowRedirects=false" in activity,
"web research uses Google first and Yandex fallback, extracting up to five results":"www.google.com/search?q=" in activity and "&num=5&filter=0" in activity and "Google Search" in activity and "Yandex Search" in activity and "parseGoogleCandidates" in activity and "parseYandexCandidates" in activity and "candidates.take(5)" in activity,
"web research reads five result pages and extracts publication dates":"collected.sortedWith" in activity and "extractPublicationDate(page)" in activity and "publicationDateSortKey" in activity and "publishedAt" in activity and "dateStatus" in activity,
"web research can open a user-provided HTTPS URL directly":"val directUrl=Regex" in activity and '"engine","direct-https"' in activity,
"web mode is explicitly opt-in and defaults off; greetings stay local and search is intent-gated":"internetModeEnabled=false" in page and 'aria-pressed="false"' in page and "webmode.addEventListener" in page and "isConversationalTurn(prompt)" in page and "wantsExplicitWebSearch(prompt)" in page and "shouldSearchWeb" in page,
"Google Chrome voice/text command opens the browser without local Termux chat and accepts common Russian spelling":"handleBrowserCommand(prompt)" in page and "bridge.openChrome(url)" in page and "Открываю Google Chrome" in page and "гугол" in page,
"Android opens arbitrary HTTPS sites in Chrome with a generic-browser fallback and rejects malformed targets":"fun openChrome(url:String)" in activity and 'setPackage("com.android.chrome")' in activity and 'target.scheme!="https"' in activity and "target.host.isNullOrBlank()" in activity and "target.userInfo.isNullOrBlank()" in activity and "Intent(Intent.ACTION_VIEW,target)" in activity and "Google Chrome недоступен" in activity,
"web research remains visible when local model permission or runtime fails":"failed?.sources?.length" in page and "локальный ИИ сейчас недоступен" in page and "addAssistantLink(source.url" in page,
"web sources with publication dates are supplied to all three local triad roles":"ПРОЧИТАННЫЕ ВЕБ-ИСТОЧНИКИ" in page and "sources:webSources" in page and "Источник " in page and "Дата публикации:" in page and "сопоставь даты публикации" in page,
"web sources are linked in final response":"Прочитанные источники:" in page and "addAssistantLink(source.url" in page,
"native and browser web research have bounded timeouts and a five-page limit":"120000" in page and "60000" in page and "до пяти страниц" in page and "results||[]).filter(item=>item.url&&item.text).slice(0,5)" in page,
"astrology keywords force web research without leaking birth profile data":"wantsAstrologyResearch(prompt)" in page and "forcedAstrologySearch" in page and "webQueryForPrompt(prompt" in page and "эфемериды расчёт положений планет" in page and "||forcedAstrologySearch" in page,
 "astrology search failure fails closed":"Для астрологического запроса не буду подменять проверенные данные догадками." in page and "if(forcedAstrologySearch||forcedDomainResearch){status.textContent=" in page,
 "three roles have astrology anti-hallucination rules":"ОБЯЗАТЕЛЬНЫЕ ПРАВИЛА АСТРОЛОГИЧЕСКОГО ЗАПРОСА" in page and "Не называй общий текст персональным прогнозом" in page,
 "astrology keyword does not use a local fabricated horoscope":"if(wantsHoroscope)return false" in page and "астроразбор|астропоиск|гороскоп" in page,
 "failed web research does not fabricate sources":"webSources=[];" in page and "не буду подменять проверенные данные догадками." in page and 'if(forcedAstrologySearch||forcedDomainResearch){status.textContent="Поиск источников недоступен' in page,
"local-first routing endpoints are explicit":'http://127.0.0.1:8080/v1/chat/completions' in page and 'http://127.0.0.1:8080/v1/models' in page,
"browser chat uses Google Chrome built-in Prompt API and never routes public Pages to localhost":"dispatchBrowserBuiltInAI" in page and "window.LanguageModel||window.ai?.languageModel" in page and "api.create({expectedInputs" in page and "initialPrompts:prompts.map" in page and "session.prompt(last.content)" in page and "await dispatchBrowserBuiltInAI(payload,id)" in page and "127.0.0.1:8080" not in page[page.index("async function dispatchChat"):page.index("const SKY_ATLAS_URL")],
"mobile browser can use only consent-gated free Workers AI when Chrome Prompt API is unavailable":"window.KCIraAI.browserChat(prompt)" in page and "ira-ai-cloud-consent" in page and "ira-ai-google-signin" in page and "assets/js/ira-ai-mode.js" in page and "const freeOnly=Array.isArray(config?.providers)" in read("assets/js/ira-ai-mode.js") and "config.providers.length===1" in read("assets/js/ira-ai-mode.js") and "cloudflare-workers-ai" in read("assets/js/ira-ai-mode.js"),
 "Irochka routes natal chart and horoscope requests before LLM calls":"handleSkyCommand(prompt)" in page and "SKY_ATLAS_URL" in page and "wantsNatal" in page and "wantsHoroscope" in page,
 "horoscope refuses fabricated local daily text and supports explicit dates and zodiac signs":"requestedDate(prompt)" in page and "zodiacFromPrompt(prompt)" in page and "localIsoDate" in page and "Не буду придумывать прогноз" in page and "HOROSCOPE_THEMES" not in page,
 "Irochka creates a tappable link to the existing sky atlas":"function addAssistantLink(url,label)" in page and "SKY_ATLAS_URL" in page and 'addAssistantLink(url,"Открыть построение натальной карты")' in page,
 "sky atlas accepts Irochka deep links for natal and horoscope tabs":"pageParams.get(\"tab\")" in read("assets/js/kc-natal-chart.js") and "params.get(\"date\")" in read("assets/js/kc-horoscope.js") and "params.get(\"sign\")" in read("assets/js/kc-horoscope.js"),
 "horoscope page refuses date-indexed motivational filler":"Общий прогноз по знаку здесь намеренно не генерируется случайным текстом" in read("assets/js/kc-horoscope.js") and "const themes=" not in read("assets/js/kc-horoscope.js"),
 "deep-linked horoscope uses local calendar date rather than UTC date":"localDate(new Date())" in read("assets/js/kc-horoscope.js") and "toISOString().slice(0,10)" not in read("assets/js/kc-horoscope.js"),
"OpenAI and Anthropic helpers remain disabled without paid API":'https://api.openai.com/v1/responses' in page and 'https://api.anthropic.com/v1/messages' in page and 'paidApiAllowed:false' in page and 'enabled:false' in page,
"external routing forbids history and secrets":'sendConversationHistory:false' in page and 'sendSecrets:false' in page and 'externalFallback:false' in page,
"three-role local answer pipeline":'Первый товарищ · аналитик' in page and 'Второй товарищ · проверяющий' in page and 'Третий товарищ · синтезатор' in page and 'runTriadPhase();' in page,
"triad output is bounded and every role uses respectful tone":"max:192" in page and "max:160" in page and "max:256" in page and "const respectfulTone" in page and "roles.analyst.system+=respectfulTone" in page and "не говори, что он должен был разобраться за минуту" in page,
"triad hides private reasoning and shows synthesized answer":'не раскрывай внутреннюю цепочку рассуждений' in page and 'Три проверки завершены' in page,
"creative text skills and video/photo guidance":'создавай оригинальные' in page and 'раскадровку' in page and 'инструкции по улучшению фотографии' in page,
"native local connection reuses actual OpenAI-compatible model IDs":'fun checkConnection(callbackId:String)' in activity and 'loadedModelId()' in activity and '/v1/models' in activity and 'mode","local-only"' in activity,
"native engine has an explicit start/stop toggle":'fun toggleModel()' in activity and 'bridge.toggleModel()' in page and 'onModelStarted' in page and 'onModelStopped' in page,
"native engine does not stop externally owned runtime":'onExternalModel' in activity and 'process_matches' in runtime and 'чужие процессы не трогаю' in runtime,
"on-device voice recognition is preferred":'createOnDeviceSpeechRecognizer' in activity and 'isOnDeviceRecognitionAvailable' in activity,
"offline Russian TTS voice is preferred":'isNetworkConnectionRequired' in activity and 'locale.language=="ru"' in activity,
"Termux action argument expands safely":'ACTION="${1:-start}"' in runtime and 'ACTION="\\${1:-start}"' not in runtime,
"Termux start and stop actions are explicit":' start)' in runtime and ' stop)' in runtime,
"Termux runtime prefers the existing on-device Qwen GGUF and never downloads models":'$HOME/models/qwen2.5-1.5b-instruct-q4_k_m.gguf' in runtime and 'for root in "$HOME/models"' in runtime and 'find "$root"' in runtime and '*.gguf' in runtime and 'model.path' in runtime and 'curl ' not in runtime and 'wget ' not in runtime,
"Termux server binds only to loopback":'--host 127.0.0.1 --port 8080' in runtime,
"separate Android package":'applicationId="org.komarova.irochka"' in gradle,
"separate launcher label and icon":'android:label="Ирочка"' in manifest and "ira_launcher_icon" in manifest,
"full-body local portrait":"ira-fullbody.webp.b64" in page and "Полнофигурная фотография Ирочки" in page,
"standalone portrait validates WebP payload and uses an inline decoded image":"bytes.length<16" in page and "RIFF" in page and "WEBP" in page and "data:image/webp;base64," in page and "portrait.naturalWidth" not in page,
"standalone portrait strips actual whitespace from Base64 payload":".replace(/\\s/g,\"\")" in page,
"large portrait stage":".stage{" in page and ".figure{" in page and "height:min(62vh,610px)" in page,

"Android has its own persistent bottom navigation and a direct camera control":"android-dock" in page and 'id="androidSectionsOpen"' in page and 'id="cameraDockOpen"' in page and 'data-chat-selfie-toggle' in page and 'cameraDockOpen?.addEventListener("click"' in page and "Включить или выключить камеру" in page,
"Android section sheet contains all four family categories":"Память и медиа" in page and "Прогулки и звук" in page and "Досуг и творчество" in page and "Дела и система" in page,
"Android category navigation links to existing family routes":'"/family-board/"' in page and '"/travel/"' in page and '"/books/"' in page and '"/tasks/"' in page and '"/settings/"' in page,
"Android section sheet supports close, back and Escape":"androidSectionsClose" in page and "androidSectionsBack" in page and 'event.key==="Escape"' in page,
"Android layout reserves space for the bottom dock and safe area":".app{padding-bottom:calc(78px + env(safe-area-inset-bottom))}" in page and "env(safe-area-inset-right)" in page,
"Android WebView keeps status and navigation bars visible":"WindowCompat.setDecorFitsSystemWindows(window,true)" in activity and "isAppearanceLightStatusBars=true" in activity and "isAppearanceLightNavigationBars=true" in activity,

"standalone power control is a start-stop toggle":'id="power" type="button">Запустить ИИ' in page and 'bridge.toggleModel()' in page,
"standalone text chat is model-agnostic while the vision panel explains the text-only Qwen limitation":'id="model-name"' not in page and 'Qwen 2.5 1.5B Instruct текстовая и сама по себе фото не видит.' in page,
"transparent living portrait overlay":"opacity:.94" in page and "mix-blend-mode:normal" in page and "@keyframes ira-idle" in page,
"WebView uses supported Android asset HTTPS origin":"appassets.androidplatform.net" in activity and "https://appassets.androidplatform.net/irochka/index.html" in activity and "https://localhost/irochka/" not in activity,
"idle/listening/speaking motion":"@keyframes ira-idle" in page and "@keyframes ira-listening" in page and "@keyframes ira-speaking" in page,
"native Russian speech recognition":"SpeechRecognizer.createSpeechRecognizer" in activity and '"ru-RU"' in activity,
"partial voice transcript is returned to the visible input":'onPartialResults(partialResults:Bundle?)' in activity and 'notifyJs("onPartialResult",text)' in activity and 'onPartialResult(text)' in page,
"recognition has an explicit timeout and offline preference":'recognitionTimeout=Runnable' in activity and 'EXTRA_PREFER_OFFLINE,!forceSystem' in activity and 'EXTRA_PARTIAL_RESULTS,true' in activity,
"partial transcript survives Android recognizer disconnect 11":'ERROR_SERVER_DISCONNECTED' in activity and 'finishRecognition(partialRecognitionText)' in activity and 'onError(error:Int)' in activity,
"system fallback does not force offline mode and exposes Russian speech settings":'EXTRA_PREFER_OFFLINE,!forceSystem' in activity and 'openSpeechSettings()' in activity and 'openSpeechRecognitionSettings()' in activity and 'android.settings.VOICE_INPUT_SETTINGS' in activity,
"recognition language-unavailable errors trigger system fallback and actionable settings":'ERROR_LANGUAGE_NOT_SUPPORTED' in activity and 'ERROR_LANGUAGE_UNAVAILABLE' in activity and 'Настройки русского распознавания' in page,
"on-device recognition falls back to system recognizer on errors 7 and 11":'recognitionUsingOnDevice' in activity and 'recognitionFallbackTried' in activity and 'forceSystem=true' in activity and 'ERROR_NO_MATCH' in activity and 'ERROR_SERVER_DISCONNECTED' in activity,
"on-device recognizer timeout falls back once to system recognizer":'recognitionTimeout=Runnable' in activity and 'recognitionUsingOnDevice&&!recognitionFallbackTried' in activity and 'startRecognition(retry=true,forceSystem=true)' in activity,
"speech end has a delayed partial-result fallback":'postDelayed(recognitionFallback,1800L)' in activity and 'onEndOfSpeech()' in activity,
"recognized text is delivered exactly once":'recognitionResultDelivered' in activity and 'private fun finishRecognition(value:String)' in activity and 'if(recognitionResultDelivered)return' in activity,
"recognition session resets old state and destroys old recognizer":'partialRecognitionText=""' in activity and 'speechRecognizer?.cancel()' in activity and 'speechRecognizer?.destroy()' in activity,
"standalone app supports Android 14 through 16":'minSdk=34' in gradle and 'compileSdk=36' in gradle and 'targetSdk=36' in gradle,
"short conversational and voice requests use one local request with a bounded timeout":'quickLocalRequest' in page and 'needsDeepReview' in page and 'history.slice(-6)' in page and 'max_tokens:192' in page and '170000' in page,
"music search preserves musical interpretation and previous-turn context":"wantsMusicSearch(prompt)" in page and "lastWebSearchKind" in page and "Музыкальный контекст" in page and "не медицинский вопрос" in page,
"news search is date-aware and explicit":"wantsNewsSearch(prompt)" in page and "последние новости актуальные события дата публикации" in page and "НОВОСТНОЙ ЗАПРОС" in page,
"ordinary greetings never trigger the internet search":"isConversationalTurn(prompt)" in page and "shouldSearchWeb" in page and "обычный разговор остаётся локальным" in page,
"direct local reply is rendered and spoken":'if(directRequestId===id)' in page and 'addMessage("assistant",answer)' in page and 'speak(answer)' in page,
"Qwen3 thinking is disabled for standalone local chat":'chat_template_kwargs' in activity and 'enable_thinking\",false' in activity,
"empty Qwen3 reasoning-only responses are reported without exposing reasoning text":'reasoning_content' in activity and 'только канал рассуждений без итогового ответа' in activity,
"native Android TTS":"TextToSpeech(this)" in activity and "speakNative" in activity,
"web speech fallback and explicit runtime error diagnostics":"speechSynthesis" in page and "reportRuntimeError" in page and "diagnosticCommands" in page,
"triad failures are announced and include Termux diagnostics":"function finishTriadError(message)" in page and "reportRuntimeError(\"Локальная проверка не завершена: \"+message)" in page,
"Android exposes clipboard only for user-requested diagnostic command copying":"fun copyText(value:String)" in activity and "setPrimaryClip" in activity and "onStatusMessage" in page,
"chat response callback returns valid JavaScript":"resolveChat(${JSONObject.quote(id)},$result)" in activity and "resolveChat(\\${" not in activity,
"voice callbacks return valid JavaScript":"$function(${JSONObject.quote(value)})" in activity and "$function(\\${" not in activity,
"Termux RUN_COMMAND integration uses the official service, bash path and stdin script":"com.termux.app.RunCommandService" in activity and 'TERMUX_BASH="/data/data/com.termux/files/usr/bin/bash"' in activity and 'TERMUX_HOME="/data/data/com.termux/files/home"' in activity and "com.termux.RUN_COMMAND_STDIN" in activity and 'arrayOf("-s","--",action)' in activity,
"Termux RUN_COMMAND is explicitly labelled and failures are surfaced":"com.termux.RUN_COMMAND_COMMAND_LABEL" in activity and "Android не смог передать команду сервису" in activity and "val started=startService(intent)" in activity,
"external Termux model is never stopped by the app toggle":"else if(!modelStartedByIra)" in activity and "Чужие процессы не затрагивались" in activity,
"connection reports whether runtime belongs to Irochka":"ownedByIra" in activity and "result.ownedByIra" in page,
"local runtime executable is discovered from installed llama-server variants":"resolve_server()" in runtime and "llama-server-snapdragon" in runtime and '"$PREFIX"/bin/llama-server*' in runtime,
"installed Snapdragon npm runtime is discoverable":'$PREFIX/lib/node_modules/@mmmbuto/llama-cpp-termux-snapdragon/libexec/llama-server' in runtime,
"Termux RUN_COMMAND uses the documented foreground activity service entry":'startService(intent)' in activity and "startForegroundService(intent)" not in activity,
"local-only server bind":"--host 127.0.0.1 --port 8080" in runtime,
"standalone app discovers OpenAI-compatible runtimes on common loopback ports":"discoverModelServer()" in activity and "1234" in activity and "11434" in activity and "v1/models" in activity,
"Termux controller is embedded in the standalone APK, not the manual voice loop":"assets.open(\"termux/irochka-llama-control.sh\")" in activity and "irochka-voice.sh" not in activity,
"external model status does not block text and voice chat":"Внешний локальный сервер · чат доступен" in page and "dispatchChat(JSON.stringify" in page and 'bridge.chat(payload,id)' in page,
"browser PWA routes chat through Chrome built-in Prompt API and preserves the response callback":"dispatchBrowserBuiltInAI" in page and "window.LanguageModel||window.ai?.languageModel" in page and "api.create(" in page and "session.prompt(last.content)" in page and "await dispatchBrowserBuiltInAI(payload,id)" in page and "window.IraApp.resolveChat(id,{ok:true" in page and "window.IraApp.resolveChat(id,{ok:false" in page and "127.0.0.1:8080" not in page[page.index("async function dispatchChat"):page.index("const SKY_ATLAS_URL")],
"browser PWA checks Chrome built-in model availability and uses browser speech recognition fallback":"checkBrowserLocalRuntime()" in page and "window.LanguageModel||window.ai?.languageModel" in page and "api.availability" in page and "window.SpeechRecognition||window.webkitSpeechRecognition" in page,
 "browser PWA internet mode remains enabled without the Android bridge and calls the Worker research route":"webmode.title=" in page and "webmode.disabled=true" not in page and "/api/research/web" in page and "mode:\"cors\"" in page,
 "Worker browser research uses Google then Yandex and reads up to five public pages":"handleBrowserWebResearch(request)" in worker and "www.google.com/search?q=" in worker and "https://yandex.com/search/?text=" in worker and "candidates.slice(0, 5)" in worker and "analyzedResults" in worker,
 "Worker browser research limits query size, page size, public URLs and request rate":"consumeResearchQuota(request)" in worker and "query.length > 300" in worker and "researchSafePublicUrl" in worker and "researchReadLimited(response)" in worker,
 "Worker research follows only validated public redirects and enforces a strict response-byte cap":'redirect: "manual"' in worker and "researchSafePublicUrl(new URL(location, current.href).href)" in worker and "remaining = maxBytes - size" in worker,
"context and thread limits":"--ctx-size 2048 --threads 4" in runtime,
"owned process shutdown":"process_matches" in runtime and 'kill -TERM "$PID"' in runtime and "pkill" not in runtime,
"runtime remains connected while app is open":"120_000L" not in activity and "idleStop" not in activity and "if(modelStartedByIra)runCatching{stopOwnedModel()}" in activity,
"owned runtime stops on app destruction":"if(modelStartedByIra)runCatching{stopOwnedModel()}" in activity and "worker.shutdownNow()" in activity,
"no WakeLock or forced third-party runtime dependency":"WakeLock" not in activity and "com.termux" in activity,
"Termux permission":"com.termux.permission.RUN_COMMAND" in manifest,
"Android permission dashboard is present in standalone UI":'id="permissions-open"' in page and 'id="permissions-sheet"' in page and 'id="permissions-request"' in page and 'id="permissions-settings"' in page and 'id="permissions-termux"' in page and 'id="permission-location"' in page and 'precise:"Точная геопозиция"' in page and 'approximate:"Приблизительная"' in page,
"Android media camera microphone location and notification permissions are declared":all(x in manifest for x in ["android.permission.CAMERA","android.permission.RECORD_AUDIO","android.permission.READ_MEDIA_IMAGES","android.permission.READ_MEDIA_VIDEO","android.permission.READ_MEDIA_VISUAL_USER_SELECTED","android.permission.ACCESS_COARSE_LOCATION","android.permission.ACCESS_FINE_LOCATION","android.permission.POST_NOTIFICATIONS"]),
"Native permission bridge reports actual grants and refreshes after system settings":"fun getPermissionStatus():String" in activity and "fun requestDevicePermissions()" in activity and "permissionSnapshot()" in activity and "ACCESS_COARSE_LOCATION" in activity and "ACCESS_FINE_LOCATION" in activity and "requestAppPermissions.launch(missing.toTypedArray())" in activity and "override fun onResume()" in activity and "onPermissionsChanged(snapshot)" in page,
"Android 16 target SDK 36 does not request the future Android 17 local network permission":"ACCESS_LOCAL_NETWORK" not in manifest and "targetSdk=36" in gradle,
"Permission dashboard handles partial photo and video access":"READ_MEDIA_VISUAL_USER_SELECTED" in activity and '"selected"' in activity and "onPermissionsChanged" in page,
"already-running local API is usable without Termux control permission":"if(discoverModelServer()==null&&!permissionGranted(TERMUX_PERMISSION))" in activity and "if(discoverModelServer()==null)ensureLocalServer()" in activity and "com.termux.permission.RUN_COMMAND" in manifest,
 "first chat automatically requests Termux permission and resumes the pending message after local Qwen starts":"pendingTermuxChat=payloadJson to callbackId" in activity and "requestTermuxPermissionHelp()" in activity and "val answer=pending?.let{requestLocalChat(it.first)}" in activity and "deliverChat(pending.second,answer)" in activity,
 "Termux permission denial resolves the queued chat and gives a settings recovery path":"private fun failPendingTermuxChat(message:String):Boolean" in activity and "deliverChat(pending.second,JSONObject().put(\"ok\",false).put(\"error\",message))" in activity and "Termux не найден (пакет com.termux)." in activity and "Run commands in Termux environment" in activity,
"missing Termux permission opens Android app-info Additional permissions without metadata preflight":"fun requestTermuxPermissionHelp()" in activity and "termuxPermissionSettingsOpened=true" in activity and "launchApplicationSettings()" in activity and "Run commands in Termux environment" in activity and "requestTermuxPermission.launch(TERMUX_PERMISSION)" not in activity and "packageManager.getPermissionInfo(TERMUX_PERMISSION,0)" not in activity and "PermissionInfo.PROTECTION_DANGEROUS" not in activity,
"first Irochka launch opens Termux permission settings once when no local API is available":"requestTermuxPermissionOnFirstLaunch()" in activity and "termux_run_command_prompted" in activity and "requestTermuxPermissionHelp()" in activity and "launchApplicationSettings()" in activity,
"Termux permission grant resumes the queued chat after returning from app settings":"termuxPermissionSettingsOpened=true" in activity and "if(startRuntimeAfterTermuxGrant)startOwnedRuntimeAfterPermission()" in activity and "override fun onResume()" in activity and "permissionGranted(TERMUX_PERMISSION)" in activity and "pendingTermuxChat" in activity and "launchApplicationSettings()" in activity,
"Termux permission state is rechecked after returning from Android settings and pending startup resumes":"@JavascriptInterface fun requestTermuxAccess()" in activity and "requestTermuxAccess()" in page and "termuxPermissionSettingsOpened" in activity and "permissionGranted(TERMUX_PERMISSION)" in activity and "override fun onResume()" in activity and "Settings.ACTION_APPLICATION_DETAILS_SETTINGS" in activity,
"local runtime permission remains optional and does not affect microphone permission":"requestMicPermission.launch(Manifest.permission.RECORD_AUDIO)" in activity and "TERMUX_PERMISSION" in activity and "RECORD_AUDIO" in manifest,
"signed APK build verifies the merged Termux permission manifest":'aapt" dump permissions "$APK"' in pipeline and "com.termux.permission.RUN_COMMAND" in pipeline,
"permission errors do not leave the start button disabled":'$("power").disabled=false;' in page and "onError(message)" in page,
"microphone remains an explicit separate runtime permission":"requestMicPermission.launch(Manifest.permission.RECORD_AUDIO)" in activity,
"no root or broad personal-data permissions are requested":"android.permission.RECORD_AUDIO" in manifest and "READ_SMS" not in manifest and "READ_CONTACTS" not in manifest and "MANAGE_EXTERNAL_STORAGE" not in manifest,
"loopback-only cleartext":"127.0.0.1" in security and 'cleartextTrafficPermitted="false"' in security,
}
if packaged_html_path.is_file():
    checks["standalone APK packages the exact page-context JavaScript at its resolved Jekyll URL"]="ira-page-context.js" in packaged_html and "categoryCatalog" in packaged_context and "assistantGuide" in packaged_context and "data-baseurl" in packaged_html
    checks["standalone APK packages the exact portrait at its resolved Jekyll URL"]="ira-fullbody.webp.b64" in packaged_html and packaged_portrait.strip().startswith("UklGR") and len(packaged_portrait.strip())>1000
    checks["packaged standalone HTML contains the mobile section navigation"]="android-dock" in packaged_html and "Память и медиа" in packaged_html and "Прогулки и звук" in packaged_html and "Досуг и творчество" in packaged_html and "Дела и система" in packaged_html
    checks["standalone APK packages the travel vlog runtime referenced by its page"]="irochka-travel-vlog.js" in packaged_html and "new MediaRecorder" in packaged_travel and "getUserMedia" in packaged_travel
    checks["standalone APK packages the local photo vision runtime referenced by its page"]="ira-vision.js" in packaged_html and "window.KCIraVision" in packaged_vision and "analyzeInBrowser" in packaged_vision and "image_url" in packaged_vision
    checks["standalone APK packages the camera/photo attachment runtime referenced by its page"]="ira-chat-media.js" in packaged_html and "KCIraVision.attach" in packaged_chat_media and "data-chat-selfie-snap" in packaged_chat_media
    checks["standalone APK packages the browser AI mode runtime referenced by its page"]="ira-ai-mode.js" in packaged_html and "window.KCIraAI" in packaged_ai_mode
    checks["standalone APK packages the portrait speech motion runtime referenced by its page"]="ira-avatar-speech-motion.js" in packaged_html and "KCIraAvatarMotion" in packaged_avatar_motion
else:
    print("SKIP · APK package checks run after standalone assets are assembled in build-android.")
desktop_main=read("desktop/main.cjs")
float_panel=read("assets/js/assistant-floating-panel.js")
travel_runtime=read("assets/js/irochka-travel-vlog.js")
checks["Standalone Irochka travel-vlog entry and recording panel are included in the release build"] = 'id="travel-open"' in page and 'id="irochka-travel"' in page and 'id="travel-publish"' in page and "irochka-travel-vlog.js" in page
checks["Travel vlog records camera and microphone with pause, resume, playback and chat message"] = "getUserMedia" in travel_runtime and "new MediaRecorder" in travel_runtime and "recorder.pause()" in travel_runtime and "recorder.resume()" in travel_runtime and "controls=true" in travel_runtime and 'messages.appendChild(message)' in travel_runtime
checks["Android standalone grants camera and microphone only to its trusted packaged WebView"] = "RESOURCE_VIDEO_CAPTURE" in activity and "RESOURCE_AUDIO_CAPTURE" in activity and "requestWebMediaPermissions" in activity and "Manifest.permission.CAMERA" in activity and "Manifest.permission.RECORD_AUDIO" in activity
checks["Android standalone manifest declares camera and microphone permissions"] = "android.permission.CAMERA" in manifest and "android.permission.RECORD_AUDIO" in manifest
checks["Windows Electron allows media capture only for the local first-party app origin"] = "http://127.0.0.1:43871" in desktop_main and 'type === "audio" || type === "video"' in desktop_main and 'details?.mediaType === "video"' in desktop_main
checks["Windows app opens in a larger maximized window"] = "width: 1600, height: 1000" in desktop_main and "windowRef.maximize()" in desktop_main
checks["Windows assistant mini-panel is larger and opens full assistant page"] = "width:min(560px" in float_panel and "fullAssistantUrl" in float_panel and "kc-ira-panel__expand" in float_panel
checks.update({
 "Tarot internet research is intent-gated and searches historical traditions without claiming predictive proof":"function wantsTarotResearch(prompt)" in page and "Таро исторические источники традиции символические значения" in page and "if(wantsTarotResearch(t.prompt))" in page,
 "Map research distinguishes geographic data from astrology and can search current sources":"function wantsMapResearch(prompt)" in page and "географические карты геоданные координаты маршруты актуальная статистика" in page and "if(wantsMapResearch(t.prompt))" in page,
 "Tarot and map research fail closed when sources cannot be retrieved":"forcedDomainResearch=wantsTarotResearch(prompt)||wantsMapResearch(prompt)" in page and "if(forcedAstrologySearch||forcedDomainResearch)" in page and "не буду подменять проверенные источники догадками" in page,
 "Astrology web query does not include the user's raw birth date, time or place":"эфемериды расчёт положений планет традиционные толкования источники" in page and '"на "+requestedDate(prompt)' not in page and 'sign?"знак "+sign' not in page,
 "Daily horoscope uses saved private natal profiles and locally calculated transits":"kcore.natal.profiles.v1" in read("assets/js/kc-horoscope.js") and "KCNatalEngine.calculate" in read("assets/js/kc-horoscope.js") and "KCAstrologyDictionary" in read("assets/js/kc-horoscope.js") and "kcore.horoscope.daily.v1" in read("assets/js/kc-horoscope.js"),
 "Daily horoscope excludes natal Moon when birth time is unknown":'natal.timeAccuracy==="unknown"' in read("assets/js/kc-horoscope.js") and 'p.name!=="Луна"' in read("assets/js/kc-horoscope.js"),
})
failed=[name for name,ok in checks.items() if not ok]
for name,ok in checks.items(): print(("PASS " if ok else "FAIL ")+name)
if failed: raise SystemExit(f"{len(failed)} Irochka contract check(s) failed")
print(f"All {len(checks)} Irochka standalone checks passed.")
