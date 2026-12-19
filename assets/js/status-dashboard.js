(() => {
"use strict";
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
  if(pages)paint("pages",pages.project_uid===UID&&/^[0-9a-f]{40}$/.test(pages.commit_sha||"")?"success":"failure","Независимая публикация · "+String(pages.commit_sha||"SHA отсутствует")+" · "+(pages.project_uid||"UID отсутствует"));
  else paint("pages",unavailableState(pagesRes.reason),"GitHub Pages не получен: "+pagesRes.reason.message);
  if(worker){
   const identityOk=worker.project_uid===UID&&/^[0-9a-f]{40}$/.test(worker.commit_sha||"");
   const healthOk=healthRes.status==="fulfilled"&&health&&health.ok===true;
   paint("worker",identityOk&&healthOk?"success":identityOk&&healthRes.status!=="fulfilled"?"pending":"failure",
    "Независимая публикация · "+String(worker.commit_sha||"SHA отсутствует")+" · Worker /health: "+(healthRes.status==="fulfilled"?String(health.ok):"не получен"));
  }else paint("worker",unavailableState(workerRes.reason),"Cloudflare Worker не получен из этой сети: "+workerRes.reason.message);
  paint("sync","pending","Ручная связка Pages и Worker сейчас отключена. Различие версий не является ошибкой. Сверка выполняется отдельно только при ручном включении.");
  const list=$("[data-actions-list]");let rows=[];
  if(actionsRes.status==="fulfilled"){
   const runs=actionsRes.value.workflow_runs||[],latest=new Map();
   for(const r of runs){if(r.event!=="push"&&r.event!=="workflow_run")continue;const k=r.name||String(r.workflow_id);if(!latest.has(k))latest.set(k,r);}
   rows=[...latest.values()].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)).slice(0,12);
   if(list){list.replaceChildren();for(const r of rows){const state=runState(r),item=document.createElement("p"),link=document.createElement("a");link.href=r.html_url;link.target="_blank";link.rel="noopener noreferrer";link.textContent=r.name+" · "+labels[state]+" · "+String(r.head_sha||"").slice(0,8);item.append(link);list.append(item);}}
   paint("actions",rows.some(r=>runState(r)==="failure")?"failure":rows.some(r=>runState(r)==="pending")?"pending":"success","Последние "+rows.length+" workflow main. Ожидающие задачи не считаются выполненными.");
  }else paint("actions",unavailableState(actionsRes.reason),"GitHub Actions API недоступен: "+actionsRes.reason.message);
  if(releasesRes.status==="fulfilled"){
   const apk=releasesRes.value.find(x=>!x.draft&&!x.prerelease&&x.assets?.some(a=>a.name==="Ira-Komarova-Android-Release.apk"));
   if(apk){const asset=apk.assets.find(a=>a.name==="Ira-Komarova-Android-Release.apk"),link=$("[data-apk-link]");if(link)link.href=asset.browser_download_url;paint("android","success",apk.name+" · "+asset.name+" · "+asset.size+" bytes. Источник версии APK: GitHub Release.");}
   else paint("android","pending","Опубликованный Android APK в последних релизах не найден.");
  }else paint("android",unavailableState(releasesRes.reason),"GitHub Releases API недоступен: "+releasesRes.reason.message);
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
  const states=["source","pages","worker","actions","android"].map(k=>$('[data-status-card="'+k+'"]').dataset.state);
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
})();