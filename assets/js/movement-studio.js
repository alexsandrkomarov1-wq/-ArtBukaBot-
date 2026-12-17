(()=>{
"use strict";
const root=document.querySelector(".movement-studio");
if(!root)return;
const $=s=>root.querySelector(s);
const STORE="komarova-movement-v1";
let data={};
try{data=JSON.parse(localStorage.getItem(STORE)||"{}")}catch(_){}
data.sessions=Array.isArray(data.sessions)?data.sessions:[];
data.walks=Array.isArray(data.walks)?data.walks:[];
data.water=Number(data.water)||0;
let selected=$("[data-move-class].is-selected");
let duration=Number(selected.dataset.minutes)*60,remaining=duration,tick=null,startedAt=0,elapsedBefore=0,breathTick=null,breathOn=false;
const pad=n=>String(n).padStart(2,"0");
const fmt=s=>pad(Math.floor(s/60))+":"+pad(s%60);
const localDate=()=>{
 const d=new Date();
 return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
};
const save=()=>{
 try{localStorage.setItem(STORE,JSON.stringify(data));return true}
 catch(_){alert("Не удалось сохранить данные на этом устройстве. Проверьте свободное место браузера.");return false}
};
const sameDay=(iso,date)=>new Date(iso).toDateString()===new Date(date+"T12:00:00").toDateString();
const km=n=>(Number(n)||0).toFixed(2).replace(".",",")+" км";
function draw(){
 const today=localDate(),weekAgo=Date.now()-7*864e5;
 const todayRows=data.sessions.filter(x=>new Date(x.date).toDateString()===new Date().toDateString());
 const week=data.sessions.filter(x=>Date.parse(x.date)>=weekAgo);
 const days=new Set(data.sessions.map(x=>new Date(x.date).toDateString()));
 let streak=0,d=new Date();
 while(days.has(d.toDateString())){streak++;d.setDate(d.getDate()-1)}
 $("[data-move-today-minutes]").textContent=todayRows.reduce((a,x)=>a+(Number(x.minutes)||0),0)+" мин";
 $("[data-move-week-minutes]").textContent=week.reduce((a,x)=>a+(Number(x.minutes)||0),0)+" мин";
 $("[data-move-streak]").textContent=streak+" дней";
 $("[data-water-count]").textContent=data.water;
 const todayWalks=data.walks.filter(x=>sameDay(x.date,today));
 const weekWalks=data.walks.filter(x=>Date.parse(x.date+"T23:59:59")>=weekAgo);
 $("[data-move-today-km]").textContent=km(todayWalks.reduce((a,x)=>a+(Number(x.distance)||0),0));
 $("[data-move-week-km]").textContent=km(weekWalks.reduce((a,x)=>a+(Number(x.distance)||0),0));
 $("[data-move-history]").innerHTML=data.sessions.length?data.sessions.slice().sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,20).map(x=>'<div class="movement-history-row"><span>'+new Date(x.date).toLocaleString("ru-RU",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})+" · "+x.label+'</span><strong>'+(Number(x.minutes)||0)+" мин</strong></div>").join(""):"<p>Здесь появятся завершённые занятия.</p>";
 $("[data-move-walk-history]").innerHTML=data.walks.length?data.walks.slice().sort((a,b)=>(b.date||"").localeCompare(a.date||"")).slice(0,30).map(x=>'<div class="movement-history-row"><span>'+new Date(x.date+"T12:00:00").toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"})+(x.note?" · "+String(x.note).replace(/[&<>"]/g,""):"")+'</span><strong>'+(x.distance!=null?km(x.distance):"")+(x.steps!=null?" · "+x.steps+" шагов":"")+'</strong></div>').join(""):"<p>Пока нет записанных прогулок.</p>";
}
function paint(){
 $("[data-move-timer]").textContent=fmt(remaining);
 $("[data-move-progress]").style.width=(100-remaining/duration*100)+"%";
}
function stop(){if(tick)clearInterval(tick);tick=null}
function finish(){
 stop();remaining=0;paint();
 $("[data-move-status]").textContent="ЗАВЕРШЕНО";
 $("[data-move-start]").textContent="Начать заново";
 $("[data-move-pause]").disabled=true;
 data.sessions.push({date:new Date().toISOString(),label:selected.dataset.label,minutes:Number(selected.dataset.minutes)});
 if(save()){draw();$("[data-move-hint]").textContent="Занятие записано в историю."}
}
function choose(btn){
 stop();selected.classList.remove("is-selected");selected=btn;selected.classList.add("is-selected");
 duration=Number(btn.dataset.minutes)*60;remaining=duration;elapsedBefore=0;
 $("[data-move-session-label]").textContent=btn.dataset.label;
 $("[data-move-status]").textContent="ГОТОВО";
 $("[data-move-start]").textContent="Начать занятие";
 $("[data-move-start]").disabled=false;$("[data-move-pause]").disabled=true;paint();
}
root.querySelectorAll("[data-move-class]").forEach(b=>b.addEventListener("click",()=>choose(b)));
$("[data-move-start]").addEventListener("click",()=>{
 if(remaining<=0)remaining=duration;
 startedAt=Date.now();$("[data-move-status]").textContent="ИДЁТ ЗАНЯТИЕ";
 $("[data-move-start]").disabled=true;$("[data-move-pause]").disabled=false;
 $("[data-move-hint]").textContent="Дыши ровно и выполняй движения в комфортном темпе.";
 tick=setInterval(()=>{
  remaining=Math.max(0,duration-elapsedBefore-Math.floor((Date.now()-startedAt)/1000));paint();
  if(!remaining){$("[data-move-start]").disabled=false;finish()}
 },250);
});
$("[data-move-pause]").addEventListener("click",()=>{
 elapsedBefore+=Math.floor((Date.now()-startedAt)/1000);stop();
 $("[data-move-status]").textContent="ПАУЗА";$("[data-move-start]").disabled=false;
 $("[data-move-start]").textContent="Продолжить";$("[data-move-pause]").disabled=true;
});
$("[data-move-reset]").addEventListener("click",()=>{
 stop();remaining=duration;elapsedBefore=0;$("[data-move-status]").textContent="ГОТОВО";
 $("[data-move-start]").disabled=false;$("[data-move-start]").textContent="Начать занятие";
 $("[data-move-pause]").disabled=true;paint();
});
$("[data-water-plus]").addEventListener("click",()=>{data.water=Math.min(20,data.water+1);if(save())draw()});
$("[data-water-minus]").addEventListener("click",()=>{data.water=Math.max(0,data.water-1);if(save())draw()});
$("[data-move-pulse]").value=data.pulse||"";
$("[data-move-pulse]").addEventListener("change",e=>{const n=Number(e.target.value);data.pulse=n>=35&&n<=220?n:null;save()});
$("[data-move-clear]").addEventListener("click",()=>{
 if(confirm("Очистить локальную историю занятий?")){data.sessions=[];if(save())draw()}
});
const walkForm=$("[data-move-walk-form]"),walkDate=$("[data-move-walk-date]");
walkDate.value=localDate();
walkForm.addEventListener("submit",e=>{
 e.preventDefault();
 const f=new FormData(walkForm),date=String(f.get("date")||""),distance=String(f.get("distance")||""),steps=String(f.get("steps")||""),note=String(f.get("note")||"").trim();
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){alert("Укажи дату прогулки.");return}
 if(distance===""&&steps===""){alert("Укажи расстояние или количество шагов.");return}
 const d=distance===""?null:Number(distance),s=steps===""?null:Number(steps);
 if(d!==null&&(!Number.isFinite(d)||d<0.01||d>200)){alert("Расстояние должно быть от 0,01 до 200 км.");return}
 if(s!==null&&(!Number.isInteger(s)||s<1||s>200000)){alert("Проверь количество шагов.");return}
 data.walks.push({date,distance:d,steps:s,note,source:"manual"});
 if(!save())return;
 walkForm.reset();walkDate.value=localDate();draw();
});
$("[data-move-clear-walks]").addEventListener("click",()=>{
 if(confirm("Удалить все записи прогулок с этого устройства?")){data.walks=[];if(save())draw()}
});
$("[data-breath-toggle]").addEventListener("click",()=>{
 breathOn=!breathOn;const orb=$("[data-breath-orb]"),label=$("[data-breath-label]");
 if(!breathOn){clearInterval(breathTick);orb.classList.remove("is-active");label.textContent="Вдох";$("[data-breath-toggle]").textContent="Начать дыхание";return}
 let inhale=true;const cycle=()=>{label.textContent=inhale?"Вдох":"Выдох";orb.classList.toggle("is-active",inhale);inhale=!inhale};
 cycle();breathTick=setInterval(cycle,4000);$("[data-breath-toggle]").textContent="Остановить дыхание";
});
document.addEventListener("visibilitychange",()=>{
 if(!document.hidden&&tick){remaining=Math.max(0,duration-elapsedBefore-Math.floor((Date.now()-startedAt)/1000));paint();if(!remaining){$("[data-move-start]").disabled=false;finish()}}
});
draw();paint();
})();