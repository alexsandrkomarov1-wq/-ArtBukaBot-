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
  else paint("source","failure","Не удалось получить main: "+commitRes.reason.message);
  const pages=pagesRes.status==="fulfilled"?pagesRes.value:null,worker=workerRes.status==="fulfilled"?workerRes.value:null,health=healthRes.status==="fulfilled"?healthRes.value:null;
  if(pages)paint("pages",pages.project_uid===UID?"success":"failure","HTTP OK · "+String(pages.commit_sha||"SHA отсутствует")+" · "+(pages.project_uid||"UID отсутствует"));
  else paint("pages","failure","Не удалось получить Pages release.json: "+pagesRes.reason.message);
  if(worker)paint("worker",worker.project_uid===UID?"success":"failure","release.json · "+String(worker.commit_sha||"SHA отсутствует")+" · "+(worker.project_uid||"UID отсутствует"));
  else paint("worker","failure","Не удалось получить Worker release.json: "+workerRes.reason.message);
  let sync="pending",syncDetail="Недостаточно данных для сверки release.json и /health.";
  if(sha&&pages&&worker&&health){
   const ok=pages.project_uid===UID&&worker.project_uid===UID&&pages.commit_sha===sha&&worker.commit_sha===sha&&health.releaseSha===sha&&health.ok===true;
   sync=ok?"success":"failure";
   syncDetail=ok?"Pages release.json, Worker release.json и Worker /health подтверждают main: "+sha:"Несовпадение main / Pages / Worker /health. main: "+sha+"; Pages: "+pages.commit_sha+"; Worker: "+worker.commit_sha+"; health.releaseSha: "+health.releaseSha;
  }else if(!pages||!worker||!health)sync="failure";
  paint("sync",sync,syncDetail);
  const list=$("[data-actions-list]");let rows=[];
  if(actionsRes.status==="fulfilled"){
   const runs=actionsRes.value.workflow_runs||[],latest=new Map();
   for(const r of runs){if(r.event!=="push"&&r.event!=="workflow_run")continue;const k=r.name||String(r.workflow_id);if(!latest.has(k))latest.set(k,r);}
   rows=[...latest.values()].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)).slice(0,12);
   if(list){list.replaceChildren();for(const r of rows){const state=runState(r),item=document.createElement("p"),link=document.createElement("a");link.href=r.html_url;link.target="_blank";link.rel="noopener noreferrer";link.textContent=r.name+" · "+labels[state]+" · "+String(r.head_sha||"").slice(0,8);item.append(link);list.append(item);}}
   paint("actions",rows.some(r=>runState(r)==="failure")?"failure":rows.some(r=>runState(r)==="pending")?"pending":"success","Последние "+rows.length+" workflow main. Ожидающие задачи не считаются выполненными.");
  }else paint("actions","failure","GitHub Actions API: "+actionsRes.reason.message);
  if(releasesRes.status==="fulfilled"){
   const apk=releasesRes.value.find(x=>!x.draft&&!x.prerelease&&x.assets?.some(a=>a.name.endsWith(".apk")));
   if(apk){const asset=apk.assets.find(a=>a.name.endsWith(".apk")),link=$("[data-apk-link]");if(link)link.href=asset.browser_download_url;paint("android","success",apk.name+" · "+asset.name+" · "+asset.size+" bytes. Установка на устройстве отдельно не подтверждена.");}
   else paint("android","pending","Опубликованный APK в последних релизах не найден.");
  }else paint("android","failure","GitHub Releases API: "+releasesRes.reason.message);
  const workerRun=rows.find(r=>/Verify Cloudflare Workers Builds release/i.test(r.name||""));
  const planWorker=$("[data-plan-worker]"),planBrowser=$("[data-plan-browser]");
  if(planWorker){const s=workerRun?runState(workerRun):"pending";planWorker.textContent=labels[s]+(workerRun?" · "+String(workerRun.head_sha||"").slice(0,8):" · запуск не найден");planWorker.dataset.state=s;}
  if(planBrowser){
   let s="pending",note=" · ожидание прохождения SHA-сверки";
   if(workerRun&&workerRun.status==="completed"){
    try{
     const jobData=await get(REPO+"/actions/runs/"+workerRun.id+"/jobs");
     const job=(jobData.jobs||[]).find(x=>x.name==="verify");
     const step=(job?.steps||[]).find(x=>/Verify synchronized update button in real browsers/i.test(x.name||""));
     if(step?.conclusion==="success"){s="success";note=" · Playwright завершён";}
     else if(step?.conclusion==="failure"){s="failure";note=" · Playwright завершился ошибкой";}
     else if(step?.conclusion==="skipped"){s="pending";note=" · пропущен из-за незавершённой синхронизации Worker";}
    }catch(e){note=" · не удалось получить статус шага Playwright";}
   }
   planBrowser.textContent=labels[s]+note;planBrowser.dataset.state=s;
  }
  const states=["source","pages","worker","sync","actions","android"].map(k=>$('[data-status-card="'+k+'"]').dataset.state);
  const overallState=states.includes("failure")?"failure":states.includes("pending")?"pending":"success";
  if(overall){overall.textContent=labels[overallState];overall.className="status-pill "+(overallState==="success"?"status-green":overallState==="failure"?"status-red":"status-yellow");}
  if(title)title.textContent=overallState==="success"?"Контур проверен":overallState==="failure"?"Обнаружено расхождение или ошибка":"Есть неподтверждённые проверки";
  if(detail)detail.textContent="main: "+(sha||"не получен")+". Синхронизация подтверждается только совпадением SHA текущего main, Pages, Worker release.json и Worker /health.";
 }catch(e){if(overall){overall.textContent="СБОЙ";overall.className="status-pill status-red";}if(title)title.textContent="Не удалось завершить проверку";if(detail)detail.textContent=e.message;}
 const updated=$("[data-status-updated]");if(updated)updated.textContent=new Date().toLocaleString("ru-RU");
 if(button)button.disabled=false;
}
$("[data-status-refresh]")?.addEventListener("click",refresh);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",refresh,{once:true});else refresh();
})();