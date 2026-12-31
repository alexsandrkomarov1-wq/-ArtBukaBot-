from pathlib import Path
import re
import sys
root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
def read(path):
    target = root / path
    if not target.is_file():
        raise SystemExit(f"Missing assistant component: {path}")
    return target.read_text(encoding="utf-8")
page = read("assistant/index.md")
media = read("media.md")
panel = read("assets/js/assistant-floating-panel.js")
runtime = read("assets/js/live-assistant.js")
avatar = read("assets/js/ira-avatar-3d.js")
ai_page = read("ai/index.md")
ai_runtime = read("assets/js/local-ai-chat.js")
ai_mode = read("assets/js/ira-ai-mode.js")
ai_bridge = read("tools/local-ai-bridge.ps1")
page_context = read("assets/js/ira-page-context.js")
android = read("mobile/native-android/app/src/main/java/org/komarova/core/NativeAssistantActivity.kt")
android_runtime = read("mobile/native-android/app/src/main/assets/termux/komarova-core-llama-control.sh")
manifest = read("mobile/native-android/app/src/main/AndroidManifest.xml")
desktop = read("desktop/main.cjs")
pwa_install = read("assets/js/pwa-install.js")
desktop_package = read("desktop/package.json")
ira_core = read("desktop/ira-core.cjs")
ira_core_test = read("desktop/scripts/test_ira_core.mjs")
android_home = read("mobile/native-android/app/src/main/java/org/komarova/core/MainActivity.java")
irochka_android = read("mobile/irochka-android/app/src/main/java/org/komarova/irochka/IrochkaActivity.kt")
irochka_manifest = read("mobile/irochka-android/app/src/main/AndroidManifest.xml")
chat_media = read("assets/js/ira-chat-media.js")
walk_media = read("assets/js/irochka-travel-vlog.js")
firn_client = read("mobile/native-android/app/src/main/java/org/komarova/core/FirnClient.kt")
checks = {
    "Windows local bridge accepts any model advertised by the local OpenAI-compatible runtime": "Get-LoadedModels" in ai_bridge and "/v1/models" in ai_bridge and "127.0.0.1:8766" in ai_bridge and "Qwen3" not in ai_bridge,
    "Windows desktop accepts any non-empty model ID returned by its discovered local runtime": "discoverLocalModelServer()" in desktop and "discovered.model" in desktop and "/v1/models" in desktop and "/Qwen3/i.test(model)" not in desktop,
    "Ira browser bridge accepts any model ID reported by the local bridge": 'typeof health.model!=="string"' in runtime and '/Qwen3/i.test' not in runtime,
    "Ira launcher instructions preserve per-device local model ownership": "собственные модели и собственный сервер" in page and "PocketPal или Firn" in page and "Qwen3 GGUF" not in page,
    "Ira assistant page uses the supplied full-body portrait asset": "ira-fullbody.webp.b64" in page and "assistant-fullbody" in page and 'alt="Ирочка"' in page,
    "assistant photo canvas is present and becomes visible after the source portrait loads": "data-ira-3d" in page and "canvas.hidden = false" in avatar and ".assistant-avatar{position:relative;display:grid!important" in page and "canvas[data-ira-3d][hidden]" in page,
    "desktop and web launcher displays the real Ira portrait": "ira-board-portrait.webp" in panel and 'createElement("img")' in panel and "kc-ira-launcher__face" in panel,
    "sitewide launcher presents a lightweight circular face beacon with mobile-safe sizing": "ira-board-portrait.webp" in panel and "width:80px;height:80px" in panel and "width:64px;height:64px" in panel and "object-fit:cover" in panel and "pointerdown" in panel,
    "Android home shows the portrait as a direct assistant entry": "buildAssistantEntry()" in android_home and "assets/images/ira-board-portrait.webp" in android_home and "NativeAssistantActivity.class" in android_home,
    "protected product identity remains unchanged": '"appId": "org.komarova.core"' in desktop_package and '"productName": "KOMAROVA_CORE"' in desktop_package and '"executableName": "Ира Комарова"' in desktop_package and 'android:label="Ира Комарова"' in manifest,
    "embedded assistant owns its layout": "html.kc-ira-embedded .kc-menu-root" in page and "html.kc-ira-embedded .assistant-grid" in page,
    "launcher opens the dedicated assistant route": 'base + "/assistant/?embed=1"' in panel and 'allow="microphone; autoplay"' in panel,
    "floating assistant provides compact, dialogue and fullscreen modes without leaving the current page": 'panel.dataset.mode = "dialog"' in panel and 'panel.dataset.mode = enabled ? "focus" : "dialog"' in panel and "setFocusMode" in panel and "backdrop.addEventListener" in panel and "window.location.assign(fullAssistantUrl)" not in panel,
    "single tap on Ira opens dialogue and requests microphone with a visible fallback": 'pendingLongPressListen = !assistantFrameReady' in panel and 'kc-ira-start-listening' in panel and "kc-ira-backdrop" in panel,
    "embedded Ira avatar area is transparent while chat remains legible": "background:transparent!important" in page and ".assistant-grid>.assistant-card:first-child{background:transparent!important" in page,
    "runtime supports Android native voice and browser speech recognition": "KCNativeVoiceBridge" in runtime and "SpeechRecognition" in runtime,
    "runtime supports spoken responses": "speechSynthesis" in runtime and "nativeVoice.speak" in runtime,
    "Android loads the packaged assistant over the local HTTPS asset origin": "https://localhost/assistant/?native=1" in android and "WebViewAssetLoader.Builder()" in android,
    "Android implements native speech recognition and TTS": "SpeechRecognizer.createSpeechRecognizer" in android and "TextToSpeech(this)" in android,
    "Android native assistant exposes an independent Termux local-runtime toggle": "fun toggleModel()" in android and "fun refreshModelStatus()" in android and "com.termux.app.RunCommandService" in android and "com.termux.permission.RUN_COMMAND" in manifest and "startOwnedLocalRuntime()" in android,
    "Android remembers its own Termux process ownership across assistant restarts": 'getSharedPreferences("core_local_runtime"' in android and 'putBoolean("termux_owned", true)' in android and 'putBoolean("termux_owned", false)' in android,
    "Android local-runtime ownership prevents stopping external model processes": "modelStartedByCore" in android and "onExternalModel" in android and "чужой процесс" in android and "komarova-core-llama-control.sh" in android,
    "Android assistant displays a native local-model start/stop control": 'assistant-local-model-toggle' in runtime and 'nativeVoice.toggleModel()' in runtime and 'onModelStarted:' in runtime and 'onModelStopped:' in runtime and 'onModelError:' in runtime,
    "Android package visibility explicitly includes Termux": '<package android:name="com.termux" />' in manifest,
    "Termux controller starts only loopback llama-server with Snapdragon linker libraries": 'LD_LIBRARY_PATH="$PREFIX/lib:$PREFIX/lib/node_modules/@mmmbuto/llama-cpp-termux-snapdragon/libexec' in android_runtime and '--host 127.0.0.1 --port 8080' in android_runtime,
    "Termux controller never kills an unverified process": 'process_matches "$PID" "$MODEL" "$SERVER"' in android_runtime and "чужие процессы не трогаю" in android_runtime,
    "Android bridge exposes startListening and speak": "fun startListening()" in android and "fun speak(text: String)" in android,
    "Android supports a hands-free voice conversation that resumes listening after spoken replies": "fun stopListening()" in android and "private fun stopNativeRecognition()" in android and "restartVoiceConversation()" in runtime and "onSpeechDone" in runtime and "«Стоп»" in runtime,
    "Android starts recognition after clearing the previous stop flag so transcripts are not discarded": "stopNativeRecognition()\n        recognitionStopRequested = false\n        if (!SpeechRecognizer.isRecognitionAvailable(this))" in android,
    "Android Auto mode reuses a saved Firn pairing before trying local PocketPal": "fun chatAuto(" in android and "FirnClient.chatPaired" in android and "firnRequest(true)" in runtime and "return await pocketpalRequest()" in runtime,
    "Firn Auto mode reuses the saved endpoint, certificate pin and Android Keystore identity": "fun chatPaired(context: Context" in firn_client and 'getString("endpoint", null)' in firn_client and 'getString("fingerprint", null)' in firn_client and "ensureKeyPair()" in firn_client,
    "Android queues speech until TTS initialization completes": "private var pendingSpeech: String? = null" in android and "pendingSpeech?.let" in android and "speakNative(message)" in android,
    "Android reports real speech start and completion to the avatar": 'evaluateVoiceCallback("onSpeechStart", "")' in android and 'evaluateVoiceCallback("onSpeechDone", "")' in android,
    "Web runtime displays actual native speech lifecycle": "onTtsQueued:" in runtime and "onSpeechStart:" in runtime and "onTtsReady:" in runtime and "Ирочка говорит…" in runtime,
    "avatar canvas uses the supplied full-body photo instead of procedural doll geometry": "ctx.drawImage(portrait" in avatar and "function sphere(" not in avatar and "data-avatar-source" in page and "fetch(source" in runtime and "image/webp" in runtime,
    "assistant voice state is reflected in the photo stage without generated facial geometry": ".assistant-avatar.is-speaking{" in page and ".assistant-avatar.is-listening{" in page and "stage.classList.contains(\"is-speaking\")" in avatar,
    "assistant has valid idle, speaking and listening figure animations": "@keyframes ira-figure-idle" in page and "@keyframes ira-figure-speaking" in page and "@keyframes ira-figure-listening" in page,
    "photo canvas visibly animates and resumes after page restoration": "pageshow" in avatar and "Math.sin(now * .0009) * .022" in avatar and "Math.sin(now * .009) * .012" in avatar,
    "Assistant full-body portrait includes an animated eyelid blink overlay": "ira-eye-overlay" in page and "ira-blink-lids" in page and "@keyframes ira-blink" in page,
    "Assistant page and runtime load the bundled full-body WebP without external image services": "assistant-fullbody" in page and "data-avatar-source" in page and "fetch(source" in runtime and "image/webp" in runtime,
    "Assistant page cache-busts the local dialogue runtime and shared context reader": all(name in page and "?v=" in page[page.find(name):page.find(name) + 200] for name in ("live-assistant.js", "ira-page-context.js", "ira-ai-mode.js")),
    "cloud config failure is reported separately and does not mislabel local AI as unavailable": "Облачный резерв недоступен" in ai_mode and 'selectedMode==="local"||selectedMode==="pocketpal"' in ai_mode,
    "Android microphone permission is declared": "android.permission.RECORD_AUDIO" in manifest,
    "Android assistant WebView grants camera and microphone only after their native runtime permissions": "RESOURCE_VIDEO_CAPTURE" in android and "RESOURCE_AUDIO_CAPTURE" in android and "requestMediaPermissions" in android and "Manifest.permission.CAMERA" in android and "Manifest.permission.RECORD_AUDIO" in android and "android.permission.CAMERA" in manifest,
    "Android speech recognition and TTS services are visible on Android 11+": "android.speech.RecognitionService" in manifest and "android.intent.action.TTS_SERVICE" in manifest,
    "Windows grants audio and video capture only to its local first-party origin": "setPermissionRequestHandler" in desktop and "supportedMedia" in desktop and 'type === "audio" || type === "video"' in desktop and "127.0.0.1:43871" in desktop,
    "Windows desktop exposes GPU and local model diagnostics over trusted loopback IPC": 'ipcMain.handle("assistant:diagnostics"' in desktop and 'app.getGPUInfo("basic")' in desktop and 'inferenceOffload: "not-reported"' in desktop,
    "desktop preload exposes runtime diagnostics without Node access": 'diagnostics: () => ipcRenderer.invoke("assistant:diagnostics")' in read("desktop/preload.cjs"),
    "assistant UI reports GPU discovery separately from confirmed model offload in the technical section": 'id="assistant-local-runtime"' in read("updates.md") and 'Ускорение инференса GPU: не подтверждено сервером.' in runtime,
    "technical updates page loads its standalone local runtime diagnostics": "desktop-runtime-diagnostics.js" in read("updates.md") and "desktop.diagnostics()" in read("assets/js/desktop-runtime-diagnostics.js"),
    "Windows desktop exposes a loopback-only local LLM chat IPC and discovers model ports": 'ipcMain.handle("assistant:chat"' in desktop and 'hostname: "127.0.0.1"' in desktop and 'port, path: pathname' in desktop and 'discoverLocalModelServer()' in desktop and 'senderOrigin !== "http://127.0.0.1:43871"' in desktop,
    "desktop preload exposes the assistant chat bridge without Node access": 'chat: payload => ipcRenderer.invoke("assistant:chat", payload)' in read("desktop/preload.cjs"),
    "Ira voice dialogue uses the existing local model bridge": "const desktop=window.komarovaDesktop" in runtime and "typeof desktop.chat" in runtime and "http://127.0.0.1:8766" in runtime and 'bridge+"/chat"' in runtime and 'bridge+"/health"' in runtime and "function randomChatter()" not in runtime,
    "separate AI page is published as its own route": "permalink: /ai/" in ai_page and "local-ai-chat.js" in ai_page and "local-ai-bridge.ps1" in ai_page,
    "separate AI page supports the desktop IPC bridge and browser loopback bridge": "window.komarovaDesktop.chat" in ai_runtime and "127.0.0.1:8766" in ai_runtime and '/chat' in ai_runtime,
    "Ira assistant exposes Local Internet Auto modes and explicit cloud consent": 'id="ira-ai-mode"' in page and 'id="ira-ai-cloud-consent"' in page and 'id="ira-ai-mode-status"' in page and 'id="ira-ai-mode"' in ai_page,
    "AI mode controller supports local, internet and auto": 'mode==="local"' in ai_mode and 'mode==="internet"' in ai_mode and 'value="auto"' in ai_page,
    "cloud fallback requires one-time explicit consent and does not send history": 'if(!$("ira-ai-cloud-consent")?.checked)' in ai_mode and "consent.checked=false" in ai_mode and 'body:JSON.stringify({prompt})' in ai_mode and "Автопереход запрещён без согласия" in ai_mode,
    "Google ID token remains in memory and AI provider secret never appears in browser code": 'let config=null,idToken="",gisLoading=null' in ai_mode and "AI_API_KEY" not in ai_mode and "localStorage" not in ai_mode and "sessionStorage" not in ai_mode,
    "main assistant delegates local, PocketPal and cloud routing to the AI mode controller": "window.KCIraAI.ask(localizedPrompt,localRequest,pocketpalRequest,terminalRequest,localCoreRequest)" in runtime and "ira-ai-mode.js" in page,
    "dedicated AI page delegates local, PocketPal and cloud dialogue to the shared AI mode controller": "window.KCIraAI.ask(prompt, localRequest, pocketpalRequest)" in ai_runtime and "ira-ai-mode.js" in ai_page,
    "PWA caches the dedicated AI page, mode controller and browser bridge": '"/ai/"' in read("service-worker.js") and "/assets/js/ira-ai-mode.js" in read("service-worker.js") and "/assets/js/ira-page-context.js" in read("service-worker.js") and "/assets/js/local-ai-chat.js" in read("service-worker.js") and "/tools/local-ai-bridge.ps1" in read("service-worker.js"),
    "browser local AI bridge binds only to loopback and forwards to a discovered local model": '$ListenPrefix = "http://127.0.0.1:8766/"' in ai_bridge and '$ModelBase = "http://127.0.0.1:8080"' in ai_bridge and 'Find-LocalModelApi' in ai_bridge and '/v1/chat/completions' in ai_bridge and "Access-Control-Allow-Private-Network" in ai_bridge,
    "Windows bridge scans active APIs first, then uses only installed runtime and model files": "Find-LocalModelApi" in ai_bridge and "Find-InstalledLlamaServer" in ai_bridge and "Find-InstalledGgufModel" in ai_bridge and "Start-Process" in ai_bridge and "DownloadFile" not in ai_bridge and "Invoke-WebRequest" not in ai_bridge,
    "Windows desktop packages the first-party Ira Core module": '"ira-core.cjs"' in desktop_package and 'require("./ira-core.cjs")' in desktop,
    "Windows desktop routes local assistant requests through Ira Core": "return await iraCore.chat(input)" in desktop and "createIraCore({ app, safeStorage, requestLocalModel, discoverLocalModelServer })" in desktop,
    "Ira Core uses OS encryption and local user profile storage": "safeStorage.isEncryptionAvailable()" in ira_core and "safeStorage.encryptString" in ira_core and "safeStorage.decryptString" in ira_core and 'require("node:path").join(app.getPath("userData"), "ira-core", "dialogue.enc")' in ira_core,
    "Ira Core is local-only and reports cloud disabled": 'const ENGINE_ID = "KOMAROVA_IRA_CORE"' in ira_core and 'inference: "local-loopback"' in ira_core and "cloud: false" in ira_core,
    "Ira Core fails closed when no local model is present": "if (!discovered)" in ira_core and "return { ok: false" in ira_core and "test without a local model" not in ira_core_test,
    "Ira Core has automated privacy, encrypted-memory and offline tests": "node:test" in ira_core_test and "persists encrypted local history" in ira_core_test and "never calls a remote provider" in ira_core_test,
    "Windows bridge reports missing installed runtime or models without downloads or process termination": "Не найден установленный llama-server*.exe" in ai_bridge and "Не найдена доступная локальная GGUF-модель" in ai_bridge and "Ничего не скачано, не заменено и не остановлено" in ai_bridge and "8766" in ai_bridge,
    "new Ira bridge is isolated from the existing 8765 process": "127.0.0.1:8765" not in runtime and "127.0.0.1:8765" not in ai_runtime and '$ListenPrefix = "http://127.0.0.1:8766/"' in ai_bridge,
    "browser bridge accepts the deployed Pages and Worker origins but stays on loopback": '"https://alexsandrkomarov1-wq.github.io"' in ai_bridge and '"https://artbukabot.alexsandr-komarov1.workers.dev"' in ai_bridge and '$ListenPrefix = "http://127.0.0.1:8766/"' in ai_bridge,
"browser AI page offers the universal Windows local bridge and per-device model instructions": 'download href="{{ \'/tools/local-ai-bridge.ps1\' | relative_url }}' in ai_page and "OpenAI-совместимым API" in ai_page and "macOS" in ai_page and "Qwen3-1.7B-Q4_K_M.gguf" not in ai_page,
    "Windows browser diagnostics use the native diagnostic IPC instead of sending a fake prompt": "window.komarovaDesktop.diagnostics()" in ai_runtime and "__health_check__" not in ai_runtime,
    "Windows desktop clears only its loopback PWA worker/cache before opening the packaged site": 'clearStorageData({' in desktop and '"serviceworkers", "cachestorage"' in desktop and 'origin: "http://127.0.0.1:" + port' in desktop,
    "Local Windows package unregisters and skips browser PWA workers": "isLocalPackage" in pwa_install and "navigator.serviceWorker.getRegistrations()" in pwa_install and 'if (!isLocalPackage && "serviceWorker" in navigator' in pwa_install,
    "media page keeps the assistant separate from the photo archive": "media-ira-family" not in media and "media-ira-assistant-frame" not in media and "assistant/?embed" not in media,
    "dedicated assistant page uses the supplied portrait in an interactive photo canvas without the unfinished GLB doll": "assistant-fullbody" in page and "data-avatar-source" in page and "data-ira-3d" in page and "ira-avatar-3d.js" in page and "data-ira-model" not in page and "model-viewer" not in page,
    "global floating launcher does not duplicate the assistant already embedded in media": 'document.querySelector("[data-ira-media-embed]")' in panel,
}
# Validate the portrait-only assistant and the explicit speech-stop control before reporting success.
checks.update({
    "shared page-context reader captures the host page and searches the site index": "window.parent.document" in page_context and "main.page-content" in page_context and 'querySelectorAll("a[href]")' in page_context and "search-index.json" in page_context and "relatedPages" in page_context,
    "Ira dialogue sends page context only to local engines": "context=await currentPageContext(prompt)" in runtime and "inputData.context" in ai_bridge and "window.KCIraAI.ask(localizedPrompt,localRequest,pocketpalRequest,terminalRequest,localCoreRequest)" in runtime,
    "dedicated AI page also supplies its current page context": "ira-page-context.js" in ai_page and "window.KCIraPageContext?.capture?.(prompt)" in ai_runtime,
    "dedicated AI page exposes the same PocketPal mode and local endpoint controls as the main assistant": 'value="pocketpal"' in ai_page and 'id="ira-pocketpal-url"' in ai_page and 'id="ira-pocketpal-key"' in ai_page and 'id="ira-pocketpal-settings"' in ai_page,
    "dedicated AI page sends current page context and recent history to PocketPal locally": "async function pocketPalRequest(prompt)" in ai_runtime and "captureContext(prompt)" in ai_runtime and "/v1/chat/completions" in ai_runtime and "history.slice(-4)" in ai_runtime and 'mode: "pocketpal"' in ai_runtime,
    "dedicated AI page explains generic on-device OpenAI-compatible API requirements": "OpenAI-совместимого API" in ai_page and "localhost" in ai_page and "CORS-разрешение" in ai_page,
    "PocketPal endpoint is restricted to this device and its API key is not persisted": 'parsed.hostname' in ai_runtime and '"127.0.0.1", "localhost"' in ai_runtime and "localStorage" not in ai_runtime and "sessionStorage" not in ai_runtime,
    "PocketPal local provider is an explicit mode with a local-only endpoint and in-memory key": 'value="pocketpal"' in page and 'id="ira-pocketpal-url"' in page and 'id="ira-pocketpal-key"' in page and 'mode==="pocketpal"' in ai_mode and "localStorage" not in ai_mode,
    "Android site WebView exposes PocketPal API only through a trusted origin and loopback bridge": "KCPocketPalBridge" in android_home and "requestPocketPalChat" in android_home and "127.0.0.1" in android_home and "caller.getHost()" in android_home and "deliverPocketPalCallback" in android_home and "contentWindow" in android_home and "startActivity(new Intent(Intent.ACTION_VIEW, uri))" in android_home,
    "Android assistant activity supports PocketPal local API": "fun chat(payloadJson: String" in android and "requestPocketPalChat" in android,
    "Android cleartext is scoped to loopback PocketPal endpoints": 'networkSecurityConfig="@xml/network_security_config"' in manifest and "127.0.0.1" in read("mobile/native-android/app/src/main/res/xml/network_security_config.xml") and 'cleartextTrafficPermitted="false"' in read("mobile/native-android/app/src/main/res/xml/network_security_config.xml"),
    "assistant portrait remains the primary visible character": "assistant-fullbody" in page and "data-avatar-source" in page,
    "assistant does not expose the unfinished GLB model": "data-ira-model" not in page and "model-viewer" not in page,
    "photo canvas has bounded pointer, wheel and keyboard perspective controls": 'addEventListener("pointerdown"' in avatar and 'addEventListener("wheel"' in avatar and 'addEventListener("keydown"' in avatar and "clamp(drag.ry" in avatar,
    "appearance presets change the photo stage without replacing the real portrait": "data-ira-appearance" in page and "appearanceIndex = (appearanceIndex+1)%looks.length" in avatar and "ctx.drawImage(portrait" in avatar,
    "photo avatar renderer is cached offline while the unfinished GLB is not": "/assets/js/ira-avatar-3d.js" in read("service-worker.js") and "/assets/models/ira/ira-avatar.glb" not in read("service-worker.js"),
    "assistant exposes a visible stop-speaking button": 'id="assistant-stop"' in page and "Остановить голос" in page,
    "stop button cancels browser speech and Android native TTS": 'stopButton.addEventListener("click"' in runtime and "speechSynthesis.cancel()" in runtime and "nativeVoice.stopSpeaking()" in runtime,
    "assistant dialogue calls the local model instead of random filler": "const desktop=window.komarovaDesktop" in runtime and "typeof desktop.chat" in runtime and "http://127.0.0.1:8766" in runtime and 'bridge+"/chat"' in runtime and 'bridge+"/health"' in runtime and "function randomChatter()" not in runtime,
})
checks.update({
    "Ira exposes six independent AI and search channels": all(f'value="{name}"' in page for name in ("browser", "terminal", "local", "pocketpal", "firn", "search")),
    "browser AI remains a consent-gated cloud route": 'mode==="browser"||mode==="internet"' in ai_mode and 'if(!consent?.checked)' in ai_mode,
    "terminal engine bypasses the built-in desktop core and uses loopback health plus chat": 'const terminalRequest=async()=>' in runtime and 'const bridge="http://127.0.0.1:8766"' in runtime and 'bridge+"/health"' in runtime and 'bridge+"/chat"' in runtime,
    "built-in local AI uses the independent Windows Desktop IPC route": 'const localCoreRequest=async()=>' in runtime and 'desktop.chat(payload)' in runtime and 'mode==="local"&&typeof localCoreRequest' in ai_mode,
    "application search uses the page index and category catalogue without calling a model provider": 'requestedMode==="search"' in runtime and 'currentPageContext(prompt)' in runtime and 'window.KCIraCatalog' in runtime and 'mode:"search"' in runtime,
    "PocketPal and Firn explicit local providers remain available": 'value="pocketpal"' in page and 'value="firn"' in page and 'const pocketpalRequest=async()=>' in runtime and 'const firnRequest=async' in runtime,
})
checks["floating Ira launcher portrait has a visible idle motion"] = "kc-ira-launcher-float" in panel and "translateY(-3px)" in panel
checks.update({
    "Ira keeps the full-height photo canvas while reducing portrait footprint": "min-height:320px" in page and "width:min(210px,96%)" in page and "min-height:310px" in page,
    "Ira keeps all ten category shortcuts in a collapsed conversation panel": '<details class="assistant-sections">' in page and '<summary data-i18n="assistant.quick.summary">Быстрые занятия · 10 категорий</summary>' in page and 'data-assistant-prompt="Открой категорию Настройки"' in page,
    "selected AI mode stays visible while advanced provider controls are collapsed": 'class="assistant-mode-picker"' in page and 'id="ira-ai-mode"' in page and '<details class="assistant-settings">' in page and 'id="ira-ai-cloud-consent"' in page and 'id="ira-pocketpal-settings"' in page,
    "Ira portrait is compact without removing the photo stage or voice animation": "min-height:240px" in page and ".assistant-avatar.is-speaking{" in page and ".assistant-avatar.is-listening{" in page and "data-ira-3d" in page,
})

checks.update({
    "Ira offers Firn as an explicit Android local-only model provider": 'value="firn"' in page and 'id="ira-firn-settings"' in page and ')==="firn")result=await firnRequest();' in runtime and 'v==="firn"' in ai_mode,
    "Ira Android chat calls the native Firn bridge and resolves its callback": "KCFirnBridge" in runtime and "resolveFirnChat" in runtime and "bridge.chat(JSON.stringify(payload),endpoint,pin,fingerprint,id)" in runtime,
    "Android MainActivity exposes Firn only to the trusted local WebView origin": '"KCFirnBridge"' in android_home and "FirnClient.INSTANCE.chat" in android_home and "deliverFirnCallback" in android_home and '"https".equals(caller.getScheme())' in android_home,
    "Firn client pairs with one-time PIN and signs requests with Ed25519": '"/v1/pair"' in firn_client and '"Firn-Ed25519:$timestamp"' in firn_client and "KeyGenParameterSpec" in firn_client,
    "Firn TLS is pinned to the QR SHA-256 fingerprint without trust-all bypass": "X509TrustManager" in firn_client and "MessageDigest.getInstance(\"SHA-256\")" in firn_client and "hostnameVerifier = HttpsURLConnection.getDefaultHostnameVerifier()" in firn_client and "Trust-all" not in firn_client,
    "Standalone Android Ira activity also exposes Firn bridge": '"KCFirnBridge"' in android and "FirnClient.chat" in android,
})
checks["browser assistant verifies loopback bridge health before posting and explains Chrome local-network denial"] = 'fetch(bridge+"/health"' in runtime and 'fetch(bridge+"/chat"' in runtime and "разрешение доступа к локальной сети" in runtime
checks.update({
    "first-party Ira Core has its own versioned orchestration identity": '$CoreEngineId = "KOMAROVA_IRA_CORE"' in ai_bridge and '$CoreEngineVersion = "1.1.0"' in ai_bridge,
    "Ira Core persists dialogue only in Windows-user DPAPI encrypted local storage": 'dialogue.dpapi' in ai_bridge and 'ConvertFrom-SecureString -SecureString $secure' in ai_bridge and 'ConvertTo-SecureString -String $cipher' in ai_bridge and 'LOCALAPPDATA' in ai_bridge,
    "Ira Core health reports local inference, local memory and cloud disabled": 'engine = $CoreEngineId' in ai_bridge and 'memory = "local-windows-dpapi"' in ai_bridge and 'cloud = $false' in ai_bridge,
    "Ira Core uses its own encrypted dialogue history before browser-supplied fallback": 'Read-IraCoreHistory' in ai_bridge and '$storedHistory=@(Read-IraCoreHistory)' in ai_bridge and 'Save-IraCoreHistory $updatedHistory' in ai_bridge,
    "Ira Core never routes local prompts to the public Worker": '$ModelBase = "http://127.0.0.1:8080"' in ai_bridge and '$ListenPrefix = "http://127.0.0.1:8766/"' in ai_bridge and 'cloud=$false' in ai_bridge,
})
catalog = read("assets/js/ira-page-context.js")
ira_core = read("desktop/ira-core.cjs")
ai_bridge = read("tools/local-ai-bridge.ps1")
worker = read("cloudflare/worker/src/index.js")
checks.update({
    "Cloud AI prompt preserves creative requests and does not redirect stories to site pages": "Выполняй просьбы рассказать историю" in worker and "Не перенаправляй творческие запросы на страницы сайта" in worker and "требуется явная команда открыть или перейти" in worker,
    "Ira exposes a versioned command guide with conversation, creative, navigation and voice examples": "const assistantGuide = {" in catalog and "Истории и сказки" in catalog and "Голосовой диалог" in catalog and "window.KCIraCommandGuide = assistantGuide" in catalog,
    "Ira help request returns the real command guide without requiring a model": "function commandHelpText()" in runtime and "isCommandHelpRequest(prompt)" in runtime and "saveDialogueHistory()" in runtime and 'data-assistant-prompt="Покажи справочник команд"' in page,
    "Ira treats creative requests as conversation and navigates only on explicit open or go-to intent": "if(!navigationIntent)return null;" in runtime and "navigationIntent=" in runtime,
    "PocketPal and Firn receive the command guide and must fulfil story and follow-up requests": "COMMAND GUIDE:" in runtime and "СПРАВОЧНИК КОМАНД:" in runtime and "Не отвечай общим приветствием вместо выполнения конкретной просьбы" in runtime,
    "Windows Ira Core and PowerShell bridge include creative-dialogue instructions and command guide": "Выполняй просьбы рассказать историю" in ira_core and "context.assistantGuide" in ira_core and "Выполняй просьбы рассказать историю" in ai_bridge and "inputData.context.assistantGuide" in ai_bridge,
})
checks.update({
    "Ira page context exposes all ten catalogue categories with natural-language aliases": catalog.count("keywords:[") == 10 and "window.KCIraCatalog = categoryCatalog" in catalog,
    "Ira dialogue resolves category requests from the multilingual page-context catalogue": "categoryIntent" in runtime and "category" in runtime and "section" in runtime and "open" in runtime and "window.KCIraCatalog" in runtime and "firstTool" in runtime and "our memories" in page_context,
})
memory_cards = read("assets/js/ira-memory-cards.js")
checks.update({
    "Ira personal photo and note cards are part of the assistant page": 'data-ira-memory-cards' in page and 'data-memory-form' in page and 'data-memory-photo' in page and 'ira-memory-cards.js' in page and 'ira-memory-cards.css' in page,
    "Ira personal cards persist locally in IndexedDB and never upload photos": 'indexedDB.open(DB_NAME, 1)' in memory_cards and 'store.add({' in memory_cards and 'fetch(' not in memory_cards and 'localStorage' not in memory_cards,
    "Ira memory cards validate image types and file size and support deletion": 'MAX_IMAGE_BYTES = 10 * 1024 * 1024' in memory_cards and 'image/jpeg' in memory_cards and 'Удалить карточку' in memory_cards and 'store.delete(item.id)' in memory_cards,
    "PWA caches the Ira personal memory card assets": '"/assets/js/ira-memory-cards.js"' in read("service-worker.js") and '"/assets/css/ira-memory-cards.css"' in read("service-worker.js"),
})

checks.update({
    "Mobile dock is integrated in the shared layout": 'kc-mobile-dock.css' in read("_layouts/default.html") and 'kc-mobile-dock.js' in read("_layouts/default.html"),
    "Mobile dock provides four grouped category sheets": 'kc-mobile-sections__grid' in read("assets/js/kc-mobile-dock.js") and 'Память и медиа' in read("assets/js/kc-mobile-dock.js") and 'Прогулки и звук' in read("assets/js/kc-mobile-dock.js") and 'Досуг и творчество' in read("assets/js/kc-mobile-dock.js") and 'Дела и система' in read("assets/js/kc-mobile-dock.js"),
    "Mobile dock keeps Ira as the centered assistant launcher": '.kc-ira-launcher' in read("assets/css/kc-mobile-dock.css") and 'Открыть чат с Ирочкой' in read("assets/js/kc-mobile-dock.js"),
    "Mobile navigation assets are included in offline cache": '"/assets/js/kc-mobile-dock.js"' in read("service-worker.js") and '"/assets/css/kc-mobile-dock.css"' in read("service-worker.js"),
})
checks.update({
    "Ira launcher supports a guarded 400ms long press voice request": 'setTimeout(() =>' in read("assets/js/assistant-floating-panel.js") and 'kc-ira-start-listening' in read("assets/js/assistant-floating-panel.js") and 'pointercancel' in read("assets/js/assistant-floating-panel.js"),
    "Ira voice request is accepted only from the same-origin parent": 'event.source!==window.parent' in read("assets/js/live-assistant.js") and 'event.origin!==window.location.origin' in read("assets/js/live-assistant.js") and 'kc-ira-start-listening' in read("assets/js/live-assistant.js"),
    "Ira state is reported to the floating launcher": 'kc-ira-state' in read("assets/js/live-assistant.js") and 'launcher.dataset.state = data.state' in read("assets/js/assistant-floating-panel.js"),
    "embedded Ira panel retains the chat and microphone card": 'html.kc-ira-embedded .assistant-grid>.assistant-card:nth-child(2){display:block!important}' in page,
    "Ira chat history and draft are restored from local storage": 'kc-ira-dialogue-v1' in read("assets/js/live-assistant.js") and 'kc-ira-draft-v1' in read("assets/js/live-assistant.js") and 'restoreDialogueHistory()' in read("assets/js/live-assistant.js"),
    "Updated Ira voice and navigation assets have cache-busting versions": '20261229-ira-desktop-panel-2' in read("_layouts/default.html") and '20261231-ira-speech-articulation-1' in read("assistant/index.md"),
})
checks.update({
    "desktop assistant exposes top-right settings panel with requested sections": 'id="ira-settings-toggle"' in page and 'id="ira-settings-panel"' in page and "Мои устройства" in page and "Утренний эфир" in page and "РБК Новости" in page and "Автоматический режим" in page,
    "Ira settings keep internet reachability separate from local AI availability": 'id="ira-network-status"' in page and 'id="ira-local-ai-status"' in page and "127.0.0.1:8766/health" in read("assets/js/ira-assistant-settings.js"),
    "Ira settings do not claim a production cross-device registry": "Общий реестр устройств ещё не развёрнут" in read("assets/js/ira-assistant-settings.js"),
    "Ira settings clear only assistant/search history and Ira-specific cache": "kc-ira-(dialogue|draft|search|search-history)" in read("assets/js/ira-assistant-settings.js") and "ira-assistant|ira-search" in read("assets/js/ira-assistant-settings.js") and "kc-ira-memory" not in read("assets/js/ira-assistant-settings.js"),
    "Ira wake phrase is explicit opt-in and uses Russian speech recognition": 'id="ira-wake-word"' in page and "SpeechRecognition" in read("assets/js/ira-assistant-settings.js") and 'lang = "ru-RU"' in read("assets/js/ira-assistant-settings.js"),
    "Ira settings script is cached for offline use": '"/assets/js/ira-assistant-settings.js"' in read("service-worker.js") and 'const CACHE_NAME = "komarova-core-offline-v' in read("service-worker.js"),
    "normal click on Ira floating launcher opens chat without requesting microphone": 'if (panel.hidden) openPanel();' in read("assets/js/assistant-floating-panel.js") and 'kc-ira-start-listening' not in read("assets/js/assistant-floating-panel.js").split('launcher.addEventListener("click", () => {', 1)[1].split('// Long press', 1)[0],
    "wake phrase pauses when the embedded assistant panel is closed": "wakeAllowed" in read("assets/js/ira-assistant-settings.js") and "kc-ira-panel-visibility" in read("assets/js/assistant-floating-panel.js"),
    "wake phrase matching supports Russian Unicode letters": "ирочк[аеиу]?" in read("assets/js/ira-assistant-settings.js") and "\\p{L}" in read("assets/js/ira-assistant-settings.js"),
    "wake phrase explains browser-side audio processing and possible Internet use": "обработка аудио зависит от браузера и может требовать интернет" in page,
    "Standalone Irochka exposes a separate embedded HTTPS browser activity without exporting it": "IrochkaBrowserActivity" in irochka_android and 'android:name=".IrochkaBrowserActivity" android:exported="false"' in irochka_manifest and "openBrowser(url:String)" in irochka_android,
    "Embedded browser returns page text only after an explicit user action and caps extracted content": "Спросить Ирочку о странице" in read("mobile/irochka-android/app/src/main/java/org/komarova/irochka/IrochkaBrowserActivity.kt") and "returnPageToAssistant()" in read("mobile/irochka-android/app/src/main/java/org/komarova/irochka/IrochkaBrowserActivity.kt") and "take(10000)" in read("mobile/irochka-android/app/src/main/java/org/komarova/irochka/IrochkaBrowserActivity.kt") and "allowFileAccess = false" in read("mobile/irochka-android/app/src/main/java/org/komarova/irochka/IrochkaBrowserActivity.kt"),
    "Embedded browser sends explicitly selected page context into Ira's existing chat without merging browser and search toggles": "receiveBrowserContext(title,url,pageText)" in read("irochka/index.md") and 'id="browser-open"' in read("irochka/index.md") and 'id="webmode"' in read("irochka/index.md"),
    "Standalone Irochka requests camera permission through the trusted WebView origin": "override fun onPermissionRequest" in irochka_android and "Manifest.permission.CAMERA" in irochka_android and 'android:name="android.permission.CAMERA"' in irochka_manifest,
    "Standalone Irochka supports photo and video selection from Android storage": "override fun onShowFileChooser" in irochka_android and "ACTION_OPEN_DOCUMENT" in irochka_android and 'data-chat-media-upload' in read("irochka/index.md"),
    "Standalone Irochka shares media through Android's native chooser and a private FileProvider": "fun shareMedia(" in irochka_android and "FileProvider.getUriForFile" in irochka_android and "androidx.core.content.FileProvider" in irochka_manifest,
    "Ira chat includes an opt-in front/rear camera preview, native permission request and photo capture": "getUserMedia" in chat_media and 'facingMode:{ideal:facing==="user"?"user":"environment"}' in chat_media and "data-chat-selfie-snap" in page and "data-chat-selfie-snap" in read("irochka/index.md") and "requestCameraPermission" in irochka_android and "resolveCameraPermission" in chat_media,
    "Walking camera captures still photos and video and exposes sharing": "MediaRecorder" in walk_media and "KCIraMediaShare.shareFile" in walk_media and "travel-share" in read("irochka/index.md") and "travel-photo" in read("irochka/index.md") and "KCIraMediaShare.addToChat" in walk_media,
    "PWA caches the new chat camera and walking media assets": '"/assets/js/ira-chat-media.js"' in read("service-worker.js") and '"/assets/js/irochka-travel-vlog.js"' in read("service-worker.js") and 'const CACHE_NAME = "komarova-core-offline-v' in read("service-worker.js"),
})
# Keep Russian interface words in Cyrillic; product names remain separate words.
def mixed_script_hyphenated_words(source):
    words = re.findall(r"[A-Za-zА-Яа-яЁё0-9]+(?:-[A-Za-zА-Яа-яЁё0-9]+)+", source)
    return sorted({word for word in words if re.search(r"[A-Za-z]", word) and re.search(r"[А-Яа-яЁё]", word)})

mixed_ui_words = {
    "assistant/index.md": mixed_script_hyphenated_words(page),
    "assets/js/live-assistant.js": mixed_script_hyphenated_words(runtime),
    "desktop/main.cjs": mixed_script_hyphenated_words(desktop),
}
checks["Russian assistant interface has no words that mix Latin and Cyrillic letters"] = not any(mixed_ui_words.values())
if any(mixed_ui_words.values()):
    print("Mixed-script assistant words:", mixed_ui_words)

vision_runtime = read("assets/js/ira-vision.js")
vision_media = read("assets/js/ira-chat-media.js")
checks.update({
    "Browser AI mode can analyze attached images with Chrome built-in multimodal AI without uploading the photo": "analyzeInBrowser(state.pending.blob, prompt)" in vision_runtime and "expectedInputs: [{ type: \"text\" }, { type: \"image\" }]" in vision_runtime and "LanguageModel.availability(options)" in vision_runtime and "selectedMode === \"browser\"" in vision_runtime,
    "Browser vision does not silently download a model and gives a clear unsupported-device status": "availability !== \"available\"" in vision_runtime and "Автоматически скачивать большую модель без подтверждения не буду" in vision_runtime and "session?.destroy?.()" in vision_runtime,
    "Ira local vision adapter accepts compressed photos and limits the endpoint to loopback": "MAX_EDGE = 1280" in vision_runtime and "MAX_OUTPUT_BYTES" in vision_runtime and "127.0.0.1" in vision_runtime and "localhost" in vision_runtime and "credentials: \"omit\"" in vision_runtime,
    "Ira vision adapter sends image content to an OpenAI-compatible multimodal model": 'type: "image_url"' in vision_runtime and '"/v1/chat/completions"' in vision_runtime and '"/v1/models"' in vision_runtime,
    "Ira photo and front-camera capture are attached to the visual analysis queue": 'window.KCIraVision.attach(file)' in vision_media and "data-chat-selfie-snap" in vision_media,
    "Ira main assistant analyses attached images before invoking the selected language channel": "window.KCIraVision?.hasPending()" in runtime and "window.KCIraVision.analyze(prompt)" in runtime and "РЕЗУЛЬТАТ ЛОКАЛЬНОГО ВИЗУАЛЬНОГО АНАЛИЗА" in runtime,
    "Standalone Irochka also routes photo observations into its local dialogue": "window.KCIraVision?.hasPending()" in read("irochka/index.md") and "modelPrompt" in read("irochka/index.md") and "window.KCIraVision?.clear()" in read("irochka/index.md"),
    "Both Ira interfaces load the vision adapter before the camera upload handler": page.index("ira-vision.js") < page.index("ira-chat-media.js") and read("irochka/index.md").index("ira-vision.js") < read("irochka/index.md").index("ira-chat-media.js"),
    "Vision adapter is cached for offline use": '"/assets/js/ira-vision.js"' in read("service-worker.js"),
    "Ira command guide documents image analysis, OCR and number-reading limits": "Зрение и анализ фотографий" in read("assets/js/ira-page-context.js") and "нечёткие номера" in read("assets/js/ira-page-context.js"),
    "Standalone Android routes visual model requests through its native loopback bridge": "fun analyzeImage(payloadJson:String,serverUrl:String,callbackId:String)" in irochka_android and "resolveNativeAnalysis" in irochka_android and "127.0.0.1" in irochka_android,
    "KOMAROVA_CORE Android routes visual model requests through its native loopback bridge": "fun analyzeImage(payloadJson: String, serverUrl: String, callbackId: String)" in android and "resolveNativeAnalysis" in android and "requestPocketPalHttp" in android,
    "Both Android apps can start only an already-installed vision GGUF plus mmproj through Termux": "ensureVisionRuntime" in irochka_android and "runVisionTermuxCommand" in irochka_android and "ensureVisionRuntime" in android and "runTermuxVisionCommand" in android and "mmproj*.gguf" in read("mobile/irochka-android/app/src/main/assets/termux/irochka-vision-control.sh") and "Nothing" not in read("mobile/irochka-android/app/src/main/assets/termux/irochka-vision-control.sh"),
    "Termux vision launcher preserves the existing LD_LIBRARY_PATH fix and refuses to stop unknown processes": 'LD_LIBRARY_PATH="$PREFIX/lib:$PREFIX/lib/node_modules/@mmmbuto/llama-cpp-termux-snapdragon/libexec' in read("mobile/irochka-android/app/src/main/assets/termux/irochka-vision-control.sh") and "process_matches" in read("mobile/irochka-android/app/src/main/assets/termux/irochka-vision-control.sh") and "Порт $PORT занят неизвестным процессом. Не останавливаю его." in read("mobile/irochka-android/app/src/main/assets/termux/irochka-vision-control.sh"),
    "Vision adapter uses native Android bridges to avoid WebView CORS for local image requests": "nativeBridge.analyzeImage(JSON.stringify(body), base, id)" in vision_runtime and "resolveNativeAnalysis" in vision_runtime,
})

speech_motion = read("assets/js/ira-avatar-speech-motion.js")
checks.update({
    "Ira avatar has distinct closed, open, wide and rounded mouth visemes": "data-ira-mouth" in page and all('data-mouth-shape="' + shape + '"' in page for shape in ("closed", "open", "wide", "round")),
    "Ira avatar speech motion uses the Web Animations API and reduced-motion preference": "mouth.animate" in speech_motion and "prefers-reduced-motion" in speech_motion,
    "Browser speech boundaries drive approximate Russian vowel mouth shapes": "utterance.onboundary" in runtime and "KCIraAvatarMotion?.onBoundary" in runtime and "toLocaleLowerCase" in speech_motion,
    "Native Android speech lifecycle starts and stops avatar articulation": "KCIraAvatarMotion?.setState(state)" in runtime and "onSpeechStart" in runtime and "onSpeechDone" in runtime,
    "Ira avatar articulation runtime is loaded locally and cached offline": "ira-avatar-speech-motion.js" in page and "ira-avatar-speech-motion.js" in read("service-worker.js"),
})


checks.update({
    "Standalone Irochka includes locally layered eyelid and mouth animation": 'class="ira-face-overlay"' in read("irochka/index.md") and "data-ira-mouth" in read("irochka/index.md") and "ira-blink-lids" in read("irochka/index.md"),
    "Standalone Irochka routes native speech states into the shared avatar motion runtime": "KCIraAvatarMotion?.setState(mode)" in read("irochka/index.md") and "onSpeechStart()" in read("irochka/index.md") and "onSpeechDone()" in read("irochka/index.md"),
    "Standalone browser TTS boundaries drive approximate mouth visemes": "utterance.onboundary" in read("irochka/index.md") and "KCIraAvatarMotion?.onBoundary" in read("irochka/index.md"),
    "Standalone Irochka loads the shared local articulation runtime and PWA caches it": "ira-avatar-speech-motion.js" in read("irochka/index.md") and "ira-avatar-speech-motion.js" in read("service-worker.js"),
})

failed = [name for name, ok in checks.items() if not ok]
for name, ok in checks.items():
    print(("PASS" if ok else "FAIL") + " · " + name)
if failed:
    raise SystemExit("Assistant cross-platform contract failed: " + "; ".join(failed))
print("Cross-platform Ira assistant contract passed.")


