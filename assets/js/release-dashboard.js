(() => {
"use strict";
const PAGES="https://alexsandrkomarov1-wq.github.io/-ArtBukaBot-";
const WORKER="https://artbukabot.alexsandr-komarov1.workers.dev";
const REPO="https://api.github.com/repos/alexsandrkomarov1-wq/-ArtBukaBot-";
const BASE=(document.documentElement.dataset.baseurl||"").replace(/\/$/,"");
const $=(s,r=document)=>r.querySelector(s);
const stateText={success:"ВЫПОЛНЕНО",pending:"НЕ ВЫПОЛНЕНО",failure:"СБОЙ"};
function paint(node,state,detail){if(!node)return;node.dataset.state=state;const label=$("[data-state-label]",node);if(label)label.textContent=stateText[state]||stateText.pending;const d=$("[data-detail]",node);if(d)d.textContent=detail;}
async function json(url){const r=await fetch(url+(url.includes("?")?"&":"?")+"kcore_check="+Date.now(),{cache:"no-store",credentials:"omit"});if(!r.ok)throw new Error("HTTP "+r.status);return r.json();}
async function checkRelease(){
 const nodes={pages:$('[data-check="pages"]'),worker:$('[data-check="worker"]'),sync:$('[data-check="sync"]')};
 const results=await Promise.allSettled([json(PAGES+BASE+"/release.json"),json(WORKER+"/release.json")]);
 const good=results.map(x=>x.status==="fulfilled"?x.value:null);
 if(good[0]){paint(nodes.pages,"success","HTTP OK · commit "+String(good[0].commit_sha).slice(0,8));$("[data-pages-sha]").textContent=good[0].commit_sha;}
 else paint(nodes.pages,"failure","Не удалось получить release.json Pages: "+(results[0].reason?.message||"ошибка"));
 if(good[1]){paint(nodes.worker,"success","HTTP OK · commit "+String(good[1].commit_sha).slice(0,8));$("[data-worker-sha]").textContent=good[1].commit_sha;}
 else paint(nodes.worker,"failure","Не удалось получить release.json Worker: "+(results[1].reason?.message||"ошибка"));
 if(good[0]&&good[1]){
  const same=good[0].project_uid==="KCORE-7F3A6B2E-2026-0001"&&good[1].project_uid==="KCORE-7F3A6B2E-2026-0001"&&good[0].commit_sha===good[1].commit_sha;
  paint(nodes.sync,same?"success":"failure",same?"Обе публикации содержат один commit "+String(good[0].commit_sha).slice(0,8):"Разные версии или неверный идентификатор проекта.");
 }else paint(nodes.sync,"pending","Сравнение невозможно: одна или обе публикации не ответили.");
 return nodes;
}
async function checkActions(){
 const root=$("[data-actions-list]");
 try{
  const data=await json(REPO+"/actions/runs?branch=main&per_page=100");
  const source=(data.workflow_runs||[]).filter(r=>r.event==="push"||r.event==="workflow_run");
  const latest=new Map();for(const run of source){const key=run.name||run.path||String(run.workflow_id);if(!latest.has(key))latest.set(key,run);}
  const runs=[...latest.values()].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  if(!runs.length){root.textContent="В журнале GitHub Actions пока нет подходящих запусков.";return [];}
  root.replaceChildren();
  for(const run of runs.slice(0,12)){
   const state=run.status!=="completed"?"pending":run.conclusion==="success"?"success":run.conclusion==="failure"||run.conclusion==="timed_out"||run.conclusion==="cancelled"?"failure":"pending";
   const row=document.createElement("article");row.className="release-action-row";row.dataset.state=state;
   const title=document.createElement("strong");title.textContent=run.name||"GitHub Actions";
   const badge=document.createElement("span");badge.textContent=stateText[state];
   const meta=document.createElement("small");meta.textContent="#"+run.run_number+" · "+run.head_sha.slice(0,8)+" · "+run.status+(run.conclusion?" / "+run.conclusion:"");
   const link=document.createElement("a");link.href=run.html_url;link.textContent="Открыть запуск";link.target="_blank";link.rel="noopener noreferrer";
   row.append(title,badge,meta,link);root.append(row);
  }
  return runs.slice(0,12).map(r=>r.status==="completed"&&r.conclusion==="failure"?"failure":r.status!=="completed"?"pending":"success");
 }catch(error){root.textContent="Не удалось прочитать GitHub Actions: "+error.message;return ["failure"];}
}
async function checkPlatforms(){
 try{
  const m=await json(PAGES+BASE+"/CORE/registries/platform_client_manifest.json");
  const p=m.platforms||{};
  const win=p.windows?.status==="signed_release_verified"?"success":"pending";
  const android=String(p.android?.status||"").includes("signed")?"pending":"pending";
  const apple=p.apple?.status==="planned_no_native_app_confirmed"?"pending":"pending";
  const web=p.web?.status?"success":"pending";
  const states={windows:win,android,apple,web};
  for(const [name,state] of Object.entries(states)){
   const n=$('[data-platform="'+name+'"]');if(n){n.dataset.state=state;n.textContent=stateText[state];}
  }
  return Object.values(states);
 }catch(_){for(const n of document.querySelectorAll("[data-platform]")){n.dataset.state="failure";n.textContent="СБОЙ";}return ["failure"];}
}
async function refresh(){
 const button=$("[data-refresh]");if(button)button.disabled=true;
 const [release,actions,platforms]=await Promise.all([checkRelease(),checkActions(),checkPlatforms()]);
 const states=Object.values(release).map(n=>n?.dataset?.state||"pending");
 const actionStates=actions||[];
 const overall=$("[data-overall]");
 let state="success",message="Все автоматические проверки публикаций и Actions завершились успешно.";
 if(states.includes("failure")||actionStates.includes("failure")||(platforms||[]).includes("failure")){state="failure";message="Обнаружена ошибка. Откройте карточку сбоя и журнал GitHub Actions.";}
 else if(states.includes("pending")||actionStates.includes("pending")||(platforms||[]).includes("pending")){state="pending";message="Есть неподтверждённые или выполняющиеся проверки. Выполненным релиз не считается.";}
 overall.dataset.state=state;$("[data-overall-label]").textContent=stateText[state];$("[data-overall-message]").textContent=message;
 $("[data-checked-at]").textContent="Последняя проверка: "+new Date().toLocaleString("ru-RU");
 if(button)button.disabled=false;
}
$("[data-refresh]")?.addEventListener("click",refresh);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",refresh,{once:true});else refresh();
})();