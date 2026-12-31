(() => {
"use strict";
const PAGES_ORIGIN="https://alexsandrkomarov1-wq.github.io";
const WORKER_ORIGIN="https://artbukabot.alexsandr-komarov1.workers.dev";
const REPO="https://api.github.com/repos/alexsandrkomarov1-wq/-ArtBukaBot-";
const BASE=(document.documentElement.dataset.baseurl||"/-ArtBukaBot-").replace(/\/$/,"");
const PAGES_BASE=PAGES_ORIGIN+BASE;
const WORKER_BASE=WORKER_ORIGIN+BASE;
const $=(s,r=document)=>r.querySelector(s);
const stateText={success:"ВЫПОЛНЕНО",pending:"НЕ ВЫПОЛНЕНО",failure:"СБОЙ"};
function paint(node,state,detail){
 if(!node)return;
 node.dataset.state=state;
 const label=$("[data-state-label]",node);
 if(label)label.textContent=stateText[state]||stateText.pending;
 const d=$("[data-detail]",node);
 if(d)d.textContent=detail;
}
async function request(url,options={}){
 const response=await fetch(url+(url.includes("?")?"&":"?")+"kcore_check="+Date.now(),{
  cache:"no-store",credentials:"omit",redirect:"follow",...options
 });
 if(!response.ok)throw new Error("HTTP "+response.status);
 return response;
}
async function json(url){
 const response=await request(url);
 const value=await response.json();
 if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Некорректный JSON");
 return value;
}
async function checkRelease(){
 const nodes={pages:$('[data-check="pages"]'),worker:$('[data-check="worker"]'),sync:$('[data-check="sync"]')};
 const results=await Promise.allSettled([
  json(PAGES_BASE+"/release.json"),
  json(WORKER_BASE+"/release.json"),
  json(REPO+"/commits/main")
 ]);
 const pages=results[0].status==="fulfilled"?results[0].value:null;
 const worker=results[1].status==="fulfilled"?results[1].value:null;
 const main=results[2].status==="fulfilled"?results[2].value:null;
 const mainSha=main?.sha||"";
 if(pages?.commit_sha){
  const current=!!mainSha&&pages.commit_sha===mainSha;
  paint(nodes.pages,current?"success":"failure",current?"HTTP OK · актуальный main "+mainSha.slice(0,8):"Опубликованный Pages SHA не совпадает с текущим main или main не подтверждён.");
  $("[data-pages-sha]").textContent=pages.commit_sha;
 }else{
  paint(nodes.pages,"failure","Не удалось получить корректный release.json Pages: "+(results[0].reason?.message||"нет commit_sha"));
  $("[data-pages-sha]").textContent="не получен";
 }
 if(worker?.commit_sha){
  const current=!!mainSha&&worker.commit_sha===mainSha;
  paint(nodes.worker,current?"success":"failure",current?"HTTP OK · актуальный main "+mainSha.slice(0,8):"Опубликованный Worker SHA не совпадает с текущим main или main не подтверждён.");
  $("[data-worker-sha]").textContent=worker.commit_sha;
 }else{
  paint(nodes.worker,"failure","Не удалось получить корректный release.json Worker: "+(results[1].reason?.message||"нет commit_sha"));
  $("[data-worker-sha]").textContent="не получен";
 }
 if(pages?.commit_sha&&worker?.commit_sha&&mainSha){
  const same=pages.project_uid==="KCORE-7F3A6B2E-2026-0001"&&worker.project_uid==="KCORE-7F3A6B2E-2026-0001"&&pages.commit_sha===worker.commit_sha&&pages.commit_sha===mainSha;
  paint(nodes.sync,same?"success":"failure",same?"Pages и Worker совпадают с текущим main "+mainSha.slice(0,8):"Разные project UID или commit SHA между Pages, Worker и main.");
 }else paint(nodes.sync,"pending","Сравнение невозможно: нет подтверждённого ответа одной из площадок или GitHub main.");
 return {pages,worker,mainSha};
}
async function checkActions(){
 const root=$("[data-actions-list]");
 try{
  const data=await json(REPO+"/actions/runs?branch=main&per_page=100");
  const source=(data.workflow_runs||[]).filter(r=>r.event==="push"||r.event==="workflow_run");
  const latest=new Map();
  for(const run of source){const key=run.name||run.path||String(run.workflow_id);if(!latest.has(key))latest.set(key,run);}
  const runs=[...latest.values()].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  if(!runs.length){root.textContent="В журнале GitHub Actions пока нет подходящих запусков.";return ["pending"];}
  root.replaceChildren();
  const states=[];
  for(const run of runs.slice(0,12)){
   const state=run.status!=="completed"?"pending":run.conclusion==="success"?"success":run.conclusion==="failure"||run.conclusion==="timed_out"?"failure":"pending";
   states.push(state);
   const row=document.createElement("article");row.className="release-action-row";row.dataset.state=state;
   const title=document.createElement("strong");title.textContent=run.name||"GitHub Actions";
   const badge=document.createElement("span");badge.textContent=stateText[state];
   const meta=document.createElement("small");meta.textContent="#"+run.run_number+" · "+String(run.head_sha||"").slice(0,8)+" · "+run.status+(run.conclusion?" / "+run.conclusion:"");
   row.append(title,badge,meta);
   if(typeof run.html_url==="string"&&/^https:\/\/github\.com\//.test(run.html_url)){
    const link=document.createElement("a");link.href=run.html_url;link.textContent="Открыть запуск";link.target="_blank";link.rel="noopener noreferrer";row.append(link);
   }
   root.append(row);
  }
  return states;
 }catch(error){root.textContent="Не удалось прочитать GitHub Actions: "+error.message;return ["failure"];}
}
async function checkPlatforms(release){
 const p={windows:"pending",android:"pending",apple:"pending",web:"pending"};
 const notes={
  windows:"Сборка установщика не подтверждает подпись Authenticode и обновление установленной версии.",
  android:"Подписанный APK и публикация не подтверждают установку поверх прежней версии и сохранность данных на устройстве.",
  apple:"Нативная сборка iOS/iPadOS не подтверждена; веб-доступ через Safari не является нативным приложением.",
  web:"Проверяется актуальная публикация сайта и наличие PWA manifest."
 };
 const manifestResult=await Promise.allSettled([
  json(PAGES_BASE+"/manifest.webmanifest"),
  request(PAGES_BASE+"/")
 ]);
 if(manifestResult.every(x=>x.status==="fulfilled")&&release?.pages?.commit_sha&&release?.mainSha&&release.pages.commit_sha===release.mainSha){
  p.web="success";notes.web="Сайт и PWA manifest доступны по HTTP; Pages release SHA совпадает с текущим main. Установка на конкретном устройстве отдельно не подтверждена.";
 }else if(manifestResult.some(x=>x.status==="rejected")){
  p.web="failure";notes.web="Не пройдена свежая HTTP-проверка сайта или PWA manifest: "+manifestResult.filter(x=>x.status==="rejected").map(x=>x.reason?.message||"ошибка").join("; ");
 }else{
  notes.web="Артефакты доступны, но актуальность Pages относительно main не подтверждена.";
 }
 for(const [name,state] of Object.entries(p)){
  const node=$('[data-platform="'+name+'"]');
  if(node){node.dataset.state=state;node.textContent=stateText[state];}
  const card=node?.closest(".release-platform");
  const detail=card?.querySelector("p");
  if(detail)detail.textContent=notes[name];
 }
 return Object.values(p);
}
async function refresh(){
 const button=$("[data-refresh]");
 if(button)button.disabled=true;
 try{
  const release=await checkRelease();
  const [actions,platforms]=await Promise.all([checkActions(),checkPlatforms(release)]);
  const states=[...Object.values(release).filter(v=>typeof v==="string"),...["pages","worker","sync"].map(k=>$('[data-check="'+k+'"]')?.dataset.state||"pending")];
  const all=[...states,...actions,...platforms];
  const overall=$("[data-overall]");
  let state="success",message="Все автоматические проверки завершились успешно.";
  if(all.includes("failure")){state="failure";message="Обнаружена ошибка HTTP, публикации или GitHub Actions. Откройте карточку сбоя и журнал.";}
  else if(all.includes("pending")){state="pending";message="Есть неподтверждённые проверки или требуются физические испытания. Релиз выполненным не считается.";}
  overall.dataset.state=state;
  $("[data-overall-label]").textContent=stateText[state];
  $("[data-overall-message]").textContent=message;
  $("[data-checked-at]").textContent="Последняя проверка: "+new Date().toLocaleString("ru-RU");
 }catch(error){
  const overall=$("[data-overall]");
  overall.dataset.state="failure";
  $("[data-overall-label]").textContent=stateText.failure;
  $("[data-overall-message]").textContent="Проверка прервана: "+error.message;
 }finally{if(button)button.disabled=false;}
}
$("[data-refresh]")?.addEventListener("click",refresh);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",refresh,{once:true});else refresh();
})();