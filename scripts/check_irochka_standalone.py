from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(path): return (ROOT/path).read_text(encoding="utf-8")
page=read("irochka/index.md")
activity=read("mobile/irochka-android/app/src/main/java/org/komarova/irochka/IrochkaActivity.kt")
manifest=read("mobile/irochka-android/app/src/main/AndroidManifest.xml")
runtime=read("mobile/irochka-android/app/src/main/assets/termux/irochka-llama-control.sh")
gradle=read("mobile/irochka-android/app/build.gradle.kts")
security=read("mobile/irochka-android/app/src/main/res/xml/network_security_config.xml")
pipeline=read(".github/workflows/platform-installers.yml")
gradle_props=read("mobile/irochka-android/gradle.properties")
checks={
"local-first routing endpoints are explicit":'http://127.0.0.1:8080/v1/chat/completions' in page and 'http://127.0.0.1:8080/health' in page and 'http://127.0.0.1:8080/v1/models' in page,
"OpenAI and Anthropic helpers remain disabled without paid API":'https://api.openai.com/v1/responses' in page and 'https://api.anthropic.com/v1/messages' in page and 'paidApiAllowed:false' in page and 'enabled:false' in page,
"external routing forbids history and secrets":'sendConversationHistory:false' in page and 'sendSecrets:false' in page and 'externalFallback:false' in page,
"three-role local answer pipeline":'Первый товарищ · аналитик' in page and 'Второй товарищ · проверяющий' in page and 'Третий товарищ · синтезатор' in page and 'runTriadPhase();' in page,
"triad hides private reasoning and shows synthesized answer":'не раскрывай внутреннюю цепочку рассуждений' in page and 'Три проверки завершены' in page,
"creative text skills and video/photo guidance":'создавай оригинальные' in page and 'раскадровку' in page and 'инструкции по улучшению фотографии' in page,
"native local connection health check":'fun checkConnection(callbackId:String)' in activity and '/v1/models' in activity and 'mode","local-only"' in activity,
"Termux action argument expands safely":'ACTION="${1:-start}"' in runtime and 'ACTION="\\${1:-start}"' not in runtime,
"Termux start and stop actions are explicit":' start)' in runtime and ' stop)' in runtime,
"Termux runtime validates server and existing model":'[ -x "$SERVER" ]' in runtime and '[ -s "$MODEL" ]' in runtime,
"Termux server binds only to loopback":'--host 127.0.0.1 --port 8080' in runtime,
"separate Android package":'applicationId="org.komarova.irochka"' in gradle,
"separate launcher label and icon":'android:label="Ирочка"' in manifest and "ira_launcher_icon" in manifest,
"full-body local portrait":"ira-fullbody.webp.b64" in page and "Полнофигурная фотография Ирочки" in page,
"large portrait stage":".stage{" in page and ".figure{" in page and "height:min(62vh,610px)" in page,
"transparent living portrait overlay":"opacity:.94" in page and "mix-blend-mode:normal" in page and "@keyframes ira-idle" in page,
"WebView uses supported Android asset HTTPS origin":"appassets.androidplatform.net" in activity and "https://appassets.androidplatform.net/irochka/index.html" in activity and "https://localhost/irochka/" not in activity,
"idle/listening/speaking motion":"@keyframes ira-idle" in page and "@keyframes ira-listening" in page and "@keyframes ira-speaking" in page,
"native Russian speech recognition":"SpeechRecognizer.createSpeechRecognizer" in activity and '"ru-RU"' in activity,
"native Android TTS":"TextToSpeech(this)" in activity and "speakNative" in activity,
"chat response callback returns valid JavaScript":"resolveChat(${JSONObject.quote(id)},$result)" in activity and "resolveChat(\\${" not in activity,
"voice callbacks return valid JavaScript":"$function(${JSONObject.quote(value)})" in activity and "$function(\\${" not in activity,
"Termux RUN_COMMAND integration":"com.termux.app.RunCommandService" in activity and "com.termux.RUN_COMMAND_STDIN" in activity,
"existing Qwen file only":"qwen2.5-1.5b-instruct-q4_k_m.gguf" in runtime and "llama-server-snapdragon" in runtime,
"local-only server bind":"--host 127.0.0.1 --port 8080" in runtime,
"context and thread limits":"--ctx-size 2048 --threads 4" in runtime,
"owned process shutdown":"process_matches" in runtime and 'kill -TERM "$PID"' in runtime and "pkill" not in runtime,
"idle shutdown":"120_000L" in activity and "stopOwnedModel" in activity,
"no WakeLock or PocketPal dependency":"WakeLock" not in activity and "PocketPal" not in activity,
"Termux permission":"com.termux.permission.RUN_COMMAND" in manifest,
"loopback-only cleartext":"127.0.0.1" in security and 'cleartextTrafficPermitted="false"' in security,
}
failed=[name for name,ok in checks.items() if not ok]
for name,ok in checks.items(): print(("PASS " if ok else "FAIL ")+name)
if failed: raise SystemExit(f"{len(failed)} Irochka contract check(s) failed")
print(f"All {len(checks)} Irochka standalone checks passed.")
