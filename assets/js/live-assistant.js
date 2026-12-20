(() => {
"use strict";
const API="https://api.github.com/repos/alexsandrkomarov1-wq/-ArtBukaBot-";
const PAGES="https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-";
const WORKER="https://artbukabot.alexsandr-komarov1.workers.dev";
const UID="KCORE-7F3A6B2E-2026-0001";
const $=id=>document.getElementById(id);
const state={main:null,runs:[],pages:null,worker:null,health:null,lastError:null,updated:null,busy:false};
const labels={success:"Работает",failure:"Ошибка",pending:"Ожидает",unknown:"Нет данных"};
function paint(id,status,detail){const el=$(id);if(!el)return;el.dataset.state=status;el.textContent=detail;if(id==="assistant-live-state"){const face=$("assistant-face"),mouth=$("assistant-mouth"),left=$("assistant-brow-left"),right=$("assistant-brow-right");if(face)face.dataset.mood=status;if(mouth)mouth.setAttribute("ry",status==="success"?"3":status==="failure"?"1.4":"2.2");if(left&&right){const shift=status==="failure"?"translateY(-2px)":status==="pending"?"translateY(1px)":"translateY(0)";left.style.transform=shift;right.style.transform=shift;}}}
async function get(url){const response=await fetch(url,{cache:"no-store",credentials:"omit",headers:{"Accept":"application/vnd.github+json"}});if(!response.ok)throw new Error("HTTP "+response.status);return response.json();}
function latestByWorkflow(runs){const map=new Map();for(const run of runs){if(!["push","workflow_run","workflow_dispatch"].includes(run.event))continue;const key=run.name||String(run.workflow_id);const previous=map.get(key);if(!previous||Date.parse(run.created_at)>Date.parse(previous.created_at))map.set(key,run);}return [...map.values()].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));}
function runStatus(run){if(run.status!=="completed")return "pending";if(run.conclusion==="success")return "success";if(["failure","timed_out","action_required"].includes(run.conclusion))return "failure";return "pending";}
function diagnosticWorkaround(run,step=""){const text=((run?.name||"")+" "+step).toLowerCase();if(text.includes("android")||text.includes("installer"))return "Android: откройте полный лог Gradle. Не меняйте applicationId, keystore, alias и сертификат; не устанавливайте APK с другой подписью.";if(text.includes("pages")||text.includes("site"))return "Pages: проверьте сборку Jekyll и deploy step. До публикации используйте предыдущую подтверждённую версию, не удаляя локальные данные.";if(text.includes("worker")||text.includes("cloudflare"))return "Worker: отдельно проверьте deployment и /health. Не считайте HTTP 200 доказательством совпадения версии с Pages.";if(text.includes("backend"))return "Backend: откройте первый упавший тест, сохраните его полный текст и SHA коммита. Не делайте массовый откат.";return "Откройте лог запуска, найдите первую ошибку и сохраните SHA коммита. Не удаляйте локальные файлы и не откатывайте весь main.";}
async function refresh(){
 if(state.busy)return;state.busy=true;paint("assistant-live-state","pending","Проверяю…");
 const jobs=await Promise.allSettled([get(API+"/actions/runs?branch=main&per_page=30"),get(PAGES+"/release.json"),get(WORKER+"/release.json"),get(WORKER+"/health")]);
 const [runs,pages,worker,health]=jobs;
 state.runs=runs.status==="fulfilled"?latestByWorkflow(runs.value.workflow_runs||[]):[];
 state.pages=pages.status==="fulfilled"?pages.value:null;
 state.worker=worker.status==="fulfilled"?worker.value:null;
 state.health=health.status==="fulfilled"?health.value:null;
 state.updated=new Date();
 const failed=state.runs.filter(r=>runStatus(r)==="failure");
 const active=state.runs.filter(r=>runStatus(r)==="pending");
 const mainRun=state.runs[0]||null;
 state.main=mainRun?.head_sha||null;
 state.lastError=failed[0]||null;
 let failedStep="";
 if(state.lastError){try{const jobData=await get(API+"/actions/runs/"+state.lastError.id+"/jobs");const bad=(jobData.jobs||[]).find(j=>j.conclusion==="failure"||j.conclusion==="timed_out");const step=(bad?.steps||[]).find(s=>s.conclusion==="failure"||s.conclusion==="timed_out");failedStep=[bad?.name,step?.name].filter(Boolean).join(" → ");}catch(error){failedStep="не удалось получить имя упавшего шага";}}
 const pagesOK=state.pages?.project_uid===UID&&/^[0-9a-f]{40}$/.test(state.pages?.commit_sha||"");
 const workerOK=state.worker?.project_uid===UID&&/^[0-9a-f]{40}$/.test(state.worker?.commit_sha||"")&&state.health?.ok===true;
 const allReachable=jobs.every(x=>x.status==="fulfilled");
 const overall=failed.length?"failure":active.length||!allReachable||!pagesOK||!workerOK?"pending":"success";
 paint("assistant-live-state",overall,overall==="success"?"Проверки доступны":overall==="failure"?"Есть ошибка в последних проверках":"Часть проверок ожидает или недоступна");
 paint("assistant-main",runs.status==="fulfilled"?(mainRun?"Последний запуск · "+mainRun.head_sha.slice(0,8)+" · "+mainRun.name:"Запуски main не найдены"):"GitHub Actions недоступен");
 paint("assistant-pages",pagesOK?"Совпадает UID · "+state.pages.commit_sha.slice(0,8):pages.status==="fulfilled"?"UID/SHA не подтверждён":"Pages недоступен");
 paint("assistant-worker",workerOK?"Health OK · "+state.worker.commit_sha.slice(0,8):worker.status==="fulfilled"?"Health или UID/SHA не подтверждён":"Worker недоступен");
 const diagnostic=$("assistant-diagnostic");
 if(failed.length){const run=failed[0];diagnostic.textContent="Последняя ошибка: "+run.name+" · run "+run.run_number+(failedStep?" · "+failedStep:"")+". "+diagnosticWorkaround(run,failedStep);$("assistant-log").href=run.html_url;$("assistant-log").hidden=false;}
 else if(active.length){diagnostic.textContent="Выполняется: "+active[0].name+" · run "+active[0].run_number+". Дождитесь окончания сборки; промежуточный результат не устанавливайте.";$("assistant-log").href=active[0].html_url;$("assistant-log").hidden=false;}
 else if(allReachable&&pagesOK&&workerOK){diagnostic.textContent="В последних доступных проверках завершённых ошибок не обнаружено. Это не заменяет физическую проверку Android и Windows.";$("assistant-log").hidden=true;}
 else{diagnostic.textContent="Не все источники доступны. Это не означает, что приложение неисправно. Проверьте подключение и повторите запрос.";$("assistant-log").hidden=true;}
 $("assistant-updated").textContent=state.updated.toLocaleTimeString("ru-RU");
 state.busy=false;
}
function statusText(){const lines=[];lines.push("Живая диагностика KOMAROVA_CORE.");lines.push("GitHub Actions: "+(state.runs.length?state.runs.slice(0,6).map(r=>r.name+" — "+labels[runStatus(r)]).join("; "):"данные не получены"));lines.push("GitHub Pages: "+(state.pages?"SHA "+(state.pages.commit_sha||"не указан"):"недоступен"));lines.push("Cloudflare Worker: "+(state.worker?"SHA "+(state.worker.commit_sha||"не указан")+"; health "+(state.health?.ok===true?"OK":"не подтверждён"):"недоступен"));lines.push("Последнее обновление: "+(state.updated?state.updated.toLocaleString("ru-RU"):"ещё не выполнялось"));return lines.join("\n");}
function answer(question){const q=question.toLocaleLowerCase("ru-RU");if(/статус|сборк|диагност|провер/.test(q))return statusText()+"\n\n"+(state.lastError?"Обнаружен последний сбой: "+state.lastError.name+". "+diagnosticWorkaround(state.lastError):"Последний сбой среди полученных запусков не обнаружен. Проверка устройства отдельно не подтверждена.");if(/main|коммит|изменени|нов(ое|ого)/.test(q))return "Последний SHA запуска GitHub Actions: "+(state.main||"нет данных")+". Это не обязательно HEAD main. Текущий код и полный список коммитов смотрите в журнале main: https://github.com/alexsandrkomarov1-wq/-ArtBukaBot-/commits/main";if(/ошиб|лог|обход/.test(q))return $("assistant-diagnostic").textContent+"\n\nПолный журнал доступен по ссылке «Открыть лог GitHub Actions».";if(/голос|микрофон|говор/.test(q))return "Голосовой ввод зависит от поддержки SpeechRecognition в браузере и может требовать интернет. Озвучивание использует доступные системные голоса. Наличие русского офлайн-голоса зависит от установленных пакетов устройства.";if(/помощ|что уме|возможност/.test(q))return "Я могу показать доступный статус GitHub Actions, Pages и Worker, сообщить о последней ошибке и дать короткий безопасный обходной путь. Общая языковая модель и автономный ИИ-движок в этом экране не установлены.";return "Я работаю как локальный интерфейс диагностики, а не как подключённая языковая модель. Спросите «Статус сборки», «Что нового в main?» или «Какой обходной путь?». Для свободного диалога нужна отдельная модель, которой сейчас в приложении нет.";}
const avatar=$("assistant-face"),pupilLeft=$("assistant-pupil-left"),pupilRight=$("assistant-pupil-right");
if(new URLSearchParams(window.location.search).get("native")==="1"){const avatarPanel=document.querySelector(".assistant-avatar");if(avatarPanel)avatarPanel.style.display="grid";}
if(avatar&&pupilLeft&&pupilRight){const gaze=event=>{const rect=avatar.parentElement.getBoundingClientRect();const dx=Math.max(-2.2,Math.min(2.2,((event.clientX-rect.left)/rect.width-.5)*4.4));const dy=Math.max(-1.6,Math.min(1.6,((event.clientY-rect.top)/rect.height-.5)*3.2));pupilLeft.setAttribute("cx",(87+dx).toFixed(2));pupilLeft.setAttribute("cy",(111+dy).toFixed(2));pupilRight.setAttribute("cx",(137+dx).toFixed(2));pupilRight.setAttribute("cy",(111+dy).toFixed(2));};avatar.parentElement.addEventListener("pointermove",gaze);avatar.parentElement.addEventListener("pointerleave",()=>{pupilLeft.setAttribute("cx","87");pupilLeft.setAttribute("cy","111");pupilRight.setAttribute("cx","137");pupilRight.setAttribute("cy","111");});}
let speaking=false,speechTimer=null;
function stopMouth(){clearInterval(speechTimer);speechTimer=null;$("assistant-face").classList.remove("speaking");$("assistant-mouth").setAttribute("ry","2.2");speaking=false;}
function say(text){$("assistant-answer").textContent=text;if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){$("assistant-voice-note").textContent="Синтез речи не поддерживается этим браузером.";return;}speechSynthesis.cancel();stopMouth();const utterance=new SpeechSynthesisUtterance(text);utterance.lang="ru-RU";utterance.rate=1;utterance.pitch=1.03;const voices=speechSynthesis.getVoices();const ru=voices.find(v=>v.lang.toLowerCase().startsWith("ru"));if(ru)utterance.voice=ru;utterance.onstart=()=>{speaking=true;$("assistant-face").classList.add("speaking");let tick=0;speechTimer=setInterval(()=>{tick++;const opening=2.2+(Math.abs(Math.sin(tick*1.17))*5.2);$("assistant-mouth").setAttribute("ry",opening.toFixed(1));},105);};utterance.onend=stopMouth;utterance.onerror=stopMouth;speechSynthesis.speak(utterance);$("assistant-voice-note").textContent=ru?"Русский системный голос: "+ru.name:"Используется голос по умолчанию. Русский голос может отсутствовать.";}
function submit(value,voice=false){const text=value.trim();if(!text)return;const reply=answer(text);$("assistant-input").value="";say(reply);if(voice&&!("speechSynthesis" in window))$("assistant-voice-note").textContent="Ответ показан текстом.";}
$("assistant-send").addEventListener("click",()=>submit($("assistant-input").value));
$("assistant-input").addEventListener("keydown",event=>{if(event.key==="Enter")submit($("assistant-input").value);});
document.querySelectorAll("[data-assistant-prompt]").forEach(button=>button.addEventListener("click",()=>submit(button.dataset.assistantPrompt)));
$("assistant-refresh").addEventListener("click",()=>refresh());
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
const mic=$("assistant-mic");
if(SpeechRecognition){const recognition=new SpeechRecognition();recognition.lang="ru-RU";recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onstart=()=>{$("assistant-face").classList.add("listening");mic.textContent="Слушаю…";mic.dataset.listening="true";$("assistant-voice-note").textContent="Говорите после сигнала браузера. Разрешение на микрофон запрашивается системой.";};recognition.onresult=event=>submit(event.results[0][0].transcript,true);recognition.onerror=event=>{$("assistant-voice-note").textContent="Голосовой ввод недоступен: "+event.error+". Используйте текстовое поле.";};recognition.onend=()=>{$("assistant-face").classList.remove("listening");mic.textContent="🎤 Голос";delete mic.dataset.listening;};mic.addEventListener("click",()=>{try{recognition.start();}catch(e){$("assistant-voice-note").textContent="Не удалось запустить микрофон: "+e.message;}});}else{mic.disabled=true;mic.textContent="Голос недоступен";$("assistant-voice-note").textContent="Этот браузер не предоставляет SpeechRecognition. Текстовый ввод работает независимо.";}
refresh();
const timer=setInterval(()=>{if(!document.hidden)refresh();},120000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
window.addEventListener("pagehide",()=>{clearInterval(timer);stopMouth();if("speechSynthesis"in window)speechSynthesis.cancel();});
})();