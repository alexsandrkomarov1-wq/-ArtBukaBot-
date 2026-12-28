(() => {
"use strict";
// Never let an older commit’s failed CI or APK release contaminate the current main status.
const REPO="https://api.github.com/repos/alexsandrkomarov1-wq/-ArtBukaBot-";
const PAGES="https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-";
const WORKER="https://artbukabot.alexsandr-komarov1.workers.dev";
const UID="KCORE-7F3A6B2E-2026-0001";
const $=(s,r=document)=>r.querySelector(s);
const labels={success:"ВЫПОЛНЕНО",pending:"ОЖИДАЕТ",failure:"СБОЙ"};
function paint(key,state,detail){
 const n=$('[data-status-card="'+key+'"]');if(!n)return;
 const badge=$("[data-state-label]",n),p=$("[data-detail]",n);
 n.dataset.state=state;if(badge){badge.textContent=labels[state]||labels.pending;badge.className="status-pill "+(state==="success"?"status-green":state==="failure"?"status-red":"status-yellow");}
 if(p)p.textContent=detail;
}
async function get(url){
 const r=await fetch(url+(url.includes("?")?"&":"?")+"kcore_status="+Date.now(),{cache:"no-store",credentials:"omit"});
 if(!r.ok)throw new Error("HTTP "+r.status);
 return r.json();
}
function runState(r){if(r.status!=="completed")return "pending";return r.conclusion==="success"?"success":(["failure","timed_out","action_required"].includes(r.conclusion)?"failure":"pending");}
function unavailableState(error){return error instanceof TypeError||/failed to fetch|network|load failed|timeout|timed out/i.test(String(error?.message||error))?"pending":"failure";}
async function updateDiagnostics(runs,mainSha){
 const state=$("[data-diagnostic-state]"),error=$("[data-diagnostic-error]"),workaround=$("[data-diagnostic-workaround]"),link=$("[data-diagnostic-log-link]");
 if(!state||!error||!workaround)return;
 const byWorkflow=new Map();
 for(const r of (runs||[]).filter(x=>(x.event==="push"||x.event==="workflow_run")&&x.head_sha===mainSha)){
  const key=r.name||String(r.workflow_id);
  const previous=byWorkflow.get(key);
  if(!previous||Date.parse(r.created_at||0)>Date.parse(previous.created_at||0))byWorkflow.set(key,r);
 }
 const relevant=[...byWorkflow.values()].sort((a,b)=>Date.parse(b.created_at||0)-Date.parse(a.created_at||0));
 if(!relevant.length){state.textContent="ОЖИДАЕМ ПРОВЕРКИ ТЕКУЩЕГО SHA";state.dataset.state="pending";error.textContent="Для текущего main SHA "+(mainSha||"неизвестен")+" ещё нет завершённого набора workflow.";workaround.textContent="Старые ошибки других коммитов не переносятся на текущую версию. Дождитесь запуска проверок именно для текущего SHA.";if(link)link.hidden=true;return;}
 const failed=relevant.find(r=>r.status==="completed"&&["failure","timed_out","action_required"].includes(r.conclusion));
 const active=relevant.find(r=>r.status!=="completed");
 const chosen=failed||active;
 if(!chosen){state.textContent="ПРОВЕРКИ ТЕКУЩЕГО SHA ЗАВЕРШЕНЫ";state.dataset.state="success";error.textContent="Последние workflow для текущего main SHA завершились без ошибок.";workaround.textContent="Физическая установка и проверка устройства остаются отдельным этапом; CI не заменяет их.";if(link)link.hidden=true;return;}
 if(link){link.href=chosen.html_url;link.hidden=false;link.textContent="Открыть полный лог GitHub Actions · run "+chosen.run_number;}
 state.textContent=failed?"ОБНАРУЖЕН СБОЙ":"ПРОВЕРКА ЕЩЁ ВЫПОЛНЯЕТСЯ";state.dataset.state=failed?"failure":"pending";
 if(!failed){error.textContent=chosen.name+" · run "+chosen.run_number+" · выполняется. Итоговый лог ещё не сформирован.";workaround.textContent="Не устанавливайте промежуточный пакет и не удаляйте локальные данные. Дождитесь завершения сборки; обновление этого блока выполняется автоматически.";return;}
 try{
  const data=await get(REPO+"/actions/runs/"+chosen.id+"/jobs");
  const bad=(data.jobs||[]).find(j=>j.conclusion==="failure")||(data.jobs||[]).find(j=>j.conclusion==="timed_out");
  const step=(bad?.steps||[]).find(s=>s.conclusion==="failure"||s.conclusion==="timed_out");
  const label=[chosen.name,"run "+chosen.run_number,bad?.name,step?.name].filter(Boolean).join(" → ");
  error.textContent=label+". Подробный текст консоли доступен в полном логе GitHub Actions.";
  const hay=(String(bad?.name||"")+" "+String(step?.name||"")).toLowerCase();
  let fix="Откройте полный лог по ссылке, найдите первую ошибку (не последнюю строку сводки), сохраните её текст и SHA коммита. Не откатывайте весь main и не удаляйте архивы. После исправления повторяется только соответствующая проверка.";
  if(hay.includes("media viewer")||hay.includes("media_viewer"))fix="Проверить контракт медиапросмотра и соответствующий раздел поддержки. Исправить реальное расхождение кода и документации, затем повторить media-viewer check; не отключать проверку и не откатывать NativeMediaWorkspace без воспроизводимой ошибки.";
  else if(hay.includes("android")||hay.includes("gradle")||hay.includes("kotlin"))fix="Проверить первую ошибку Gradle/Kotlin, согласованность версий плагинов и библиотек. Сохранить applicationId, прежний keystore, alias и сертификат. Не устанавливать неподписанный APK поверх старого.";
  else if(hay.includes("cloudflare")||hay.includes("worker"))fix="Проверить Worker Build и /release.json отдельно от Pages. Сверить project_uid, commit_sha, runtime_sha и asset_sha; HTTP 200 и статус Skipped сами по себе не доказывают сбой или синхронизацию.";
  workaround.textContent=fix;
 }catch(e){error.textContent=chosen.name+" · run "+chosen.run_number+" · не удалось получить список job/step: "+e.message;workaround.textContent="Откройте полный лог GitHub Actions по ссылке. Автоматический опрос продолжится, когда страница доступна и открыта.";}
}
async function refresh(){
 const button=$("[data-status-refresh]");if(button)button.disabled=true;
 const overall=$("[data-overall-state]"),title=$("[data-overall-title]"),detail=$("[data-overall-detail]");
 try{
  const results=await Promise.allSettled([
   get(REPO+"/commits/main"),get(PAGES+"/release.json"),get(WORKER+"/release.json"),get(WORKER+"/health"),
   get(REPO+"/actions/runs?branch=main&per_page=100"),get(REPO+"/releases?per_page=10")
  ]);
  const [commitRes,pagesRes,workerRes,healthRes,actionsRes,releasesRes]=results;
  const sha=commitRes.status==="fulfilled"?commitRes.value.sha:null;
  if(sha)paint("source","success","main HEAD: "+sha);
  else paint("source",unavailableState(commitRes.reason),"GitHub main не получен: "+commitRes.reason.message);
  const pages=pagesRes.status==="fulfilled"?pagesRes.value:null,worker=workerRes.status==="fulfilled"?workerRes.value:null,health=healthRes.status==="fulfilled"?healthRes.value:null;
  const pagesExact=Boolean(sha&&pages&&pages.project_uid===UID&&pages.commit_sha===sha);
  if(pages)paint("pages",pagesExact?"success":"failure","Независимая публикация · "+String(pages.commit_sha||"SHA отсутствует")+" · "+(pages.project_uid||"UID отсутствует")+(pagesExact?" · SHA совпадает с main":" · SHA не совпадает с main"));
  else paint("pages",unavailableState(pagesRes.reason),"GitHub Pages не получен: "+pagesRes.reason.message);
  if(worker){
   const healthOk=healthRes.status==="fulfilled"&&health&&health.ok===true;
   const identityOk=Boolean(sha&&worker.project_uid===UID&&worker.commit_sha===sha&&worker.runtime_sha===sha&&worker.asset_sha===sha);
   paint("worker",identityOk&&healthOk?"success":!healthOk&&healthRes.status!=="fulfilled"?"pending":"failure",
    "Независимая публикация · commit "+String(worker.commit_sha||"SHA отсутствует")+" · runtime "+String(worker.runtime_sha||"нет SHA")+" · assets "+String(worker.asset_sha||"нет SHA")+" · /health: "+(healthRes.status==="fulfilled"?String(health.ok):"не получен")+(identityOk?" · SHA совпадает с main":" · SHA не совпадает с main"));
  }else paint("worker",unavailableState(workerRes.reason),"Cloudflare Worker не получен из этой сети: "+workerRes.reason.message);
  const workerExact=Boolean(sha&&worker&&worker.project_uid===UID&&worker.commit_sha===sha&&worker.runtime_sha===sha&&worker.asset_sha===sha&&healthRes.status==="fulfilled"&&health?.ok===true);
  const syncState=pagesExact&&workerExact?"success":!sha||!pages||!worker||healthRes.status!=="fulfilled"?"pending":"failure";
  paint("sync",syncState,"Автоматическая сверка публикаций с main: Pages "+(pagesExact?"совпадает":"не совпадает/не получен")+" · Worker "+(workerExact?"совпадает":"не совпадает/не получен")+". Ручное переключение не требуется.");
  const list=$("[data-actions-list]");let rows=[];
  if(actionsRes.status==="fulfilled"){
   const runs=(actionsRes.value.workflow_runs||[]).filter(r=>(r.event==="push"||r.event==="workflow_run")&&r.head_sha===sha),latest=new Map();
   for(const r of runs){const k=r.name||String(r.workflow_id);if(!latest.has(k))latest.set(k,r);}
   rows=[...latest.values()].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)).slice(0,12);
   if(list){list.replaceChildren();for(const r of rows){const state=runState(r),item=document.createElement("p"),link=document.createElement("a");link.href=r.html_url;link.target="_blank";link.rel="noopener noreferrer";link.textContent=r.name+" · "+labels[state]+" · "+String(r.head_sha||"").slice(0,8);item.append(link);list.append(item);}}
   paint("actions",!rows.length?"pending":rows.some(r=>runState(r)==="failure")?"failure":rows.some(r=>runState(r)==="pending")?"pending":"success",rows.length?"Последние "+rows.length+" workflow для текущего SHA "+sha.slice(0,8)+". Ожидающие задачи не считаются выполненными.":"Для текущего SHA ещё нет запусков Actions.");
  }else paint("actions",unavailableState(actionsRes.reason),"GitHub Actions API недоступен: "+actionsRes.reason.message);
  if(releasesRes.status==="fulfilled"){
   const apk=releasesRes.value.find(x=>!x.draft&&!x.prerelease&&x.assets?.some(a=>a.name==="Ira-Komarova-Android-Release.apk"));
   if(apk){const asset=apk.assets.find(a=>a.name==="Ira-Komarova-Android-Release.apk"),link=$("[data-apk-link]");if(link)link.href=asset.browser_download_url;const releaseMatches=Boolean(sha&&String(apk.body||"").includes(sha));paint("android",releaseMatches?"success":"pending",apk.name+" · "+asset.name+" · "+asset.size+" bytes. "+(releaseMatches?"Release подтверждён для текущего main SHA.":"APK опубликован, но Release не подтверждён для текущего main SHA "+String(sha||"").slice(0,8)+". Старый APK не выдаётся за текущую сборку."));}
   else paint("android","pending","Опубликованный Android APK в последних релизах не найден.");
  }else paint("android",unavailableState(releasesRes.reason),"GitHub Releases API недоступен: "+releasesRes.reason.message);
  await updateDiagnostics(actionsRes.status==="fulfilled"?(actionsRes.value.workflow_runs||[]):[],sha);
  const workerRun=rows.find(r=>/Verify Cloudflare Workers Builds release/i.test(r.name||""));
  const planWorker=$("[data-plan-worker]"),planBrowser=$("[data-plan-browser]");
  if(planWorker){const s=workerRun?runState(workerRun):"pending";planWorker.textContent=labels[s]+(workerRun?" · "+String(workerRun.head_sha||"").slice(0,8):" · проверка не запускалась");planWorker.dataset.state=s;}
  if(planBrowser){
   let s="pending",note=" · ожидание независимого браузерного теста";
   if(workerRun&&workerRun.status==="completed"){
    try{
     const jobData=await get(REPO+"/actions/runs/"+workerRun.id+"/jobs");
     const job=(jobData.jobs||[]).find(x=>x.name==="verify");
     const step=(job?.steps||[]).find(x=>/Verify independent update button in real browsers/i.test(x.name||""));
     if(step?.conclusion==="success"){s="success";note=" · Playwright завершён";}
     else if(step?.conclusion==="failure"){s="failure";note=" · Playwright завершился ошибкой";}
     else if(step?.conclusion==="skipped"){s="pending";note=" · проверка не запускалась";}
    }catch(e){note=" · не удалось получить статус шага Playwright";}
   }
   planBrowser.textContent=labels[s]+note;planBrowser.dataset.state=s;
  }
  const states=["source","pages","worker","sync","actions","android"].map(k=>$('[data-status-card="'+k+'"]').dataset.state);
  const overallState=states.includes("failure")?"failure":states.includes("pending")?"pending":"success";
  if(overall){overall.textContent=labels[overallState];overall.className="status-pill "+(overallState==="success"?"status-green":overallState==="failure"?"status-red":"status-yellow");}
  if(title)title.textContent=overallState==="success"?"Независимые контуры проверены":overallState==="failure"?"Обнаружена ошибка компонента":"Есть неподтверждённые проверки";
  if(detail)detail.textContent="main: "+(sha||"не получен")+". Pages и Worker проверяются независимо. Ручная связка отключена и не влияет на доступность приложения и APK-обновлений.";
 }catch(e){if(overall){overall.textContent="СБОЙ";overall.className="status-pill status-red";}if(title)title.textContent="Не удалось завершить проверку";if(detail)detail.textContent=e.message;}
 const updated=$("[data-status-updated]");if(updated)updated.textContent=new Date().toLocaleString("ru-RU");
 if(button)button.disabled=false;
}
$("[data-status-refresh]")?.addEventListener("click",refresh);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",refresh,{once:true});else refresh();
const pollHandle=setInterval(()=>{if(!document.hidden)refresh();},30000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
window.addEventListener("pagehide",()=>clearInterval(pollHandle),{once:true});
})();