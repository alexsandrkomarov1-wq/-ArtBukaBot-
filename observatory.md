---
layout: default
title: Космическая обсерватория · KOMAROVA_CORE
permalink: /observatory/
description: Простая интерактивная обсерватория для знакомства со звёздами и планетами.
---
<style>
#kc-observatory{color:var(--text-color)}
#kc-observatory .sky{position:relative;height:min(66vh,620px);min-height:360px;overflow:hidden;border:1px solid #40516f;border-radius:22px;background:#050b1b}
#kc-observatory canvas{display:block;width:100%;height:100%}
#kc-observatory .hud{position:absolute;inset:14px 14px auto;display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;pointer-events:none}
#kc-observatory .group{display:flex;flex-wrap:wrap;gap:7px;pointer-events:auto}
#kc-observatory button{border:1px solid #8296c8;background:#172744;color:#f7f5ff;border-radius:999px;padding:10px 14px;font:inherit;cursor:pointer}
#kc-observatory button[aria-pressed=true],#kc-observatory button:hover{background:#465d91}
#kc-observatory .caption{position:absolute;left:14px;bottom:14px;max-width:calc(100% - 28px);padding:10px 13px;border-radius:13px;background:#081329df;color:#f7f5ff;font-size:.88rem}
#kc-observatory .planets{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:9px;margin:16px 0}
#kc-observatory .planets button{text-align:left;border-radius:14px;padding:12px}
#kc-observatory .planets strong,#kc-observatory .planets small{display:block}
#kc-observatory .planets small{opacity:.75;margin-top:4px}
#kc-observatory .detail{padding:16px;border:1px solid var(--border-color);border-radius:16px;background:var(--card-bg)}
#kc-observatory .note{font-size:.86rem;opacity:.76}
@media(max-width:600px){#kc-observatory .sky{height:58vh;min-height:390px}#kc-observatory .hud{inset:9px}#kc-observatory button{padding:9px 11px;font-size:.88rem}}
</style>
<section id="kc-observatory">
<p class="eyebrow">KOMAROVA_CORE · КОСМИЧЕСКОЕ ПРОСТРАНСТВО</p>
<h1>Космическая обсерватория</h1>
<p>Смотрите на звёздное небо, переходите к Солнечной системе и знакомьтесь с планетами. Никаких специальных знаний не требуется.</p>
<div class="sky">
<canvas id="kc-observatory-canvas" role="img" aria-label="Иллюстративное звёздное небо и схема Солнечной системы"></canvas>
<div class="hud">
<div class="group"><button type="button" data-observe-mode="stars" aria-pressed="true">Звёздное небо</button><button type="button" data-observe-mode="system" aria-pressed="false">Планеты</button></div>
<div class="group"><button type="button" id="kc-observe-pause" aria-pressed="false">Остановить движение</button></div>
</div>
<div class="caption" id="kc-observe-caption" aria-live="polite">Звёздное небо · выберите режим «Планеты», чтобы увидеть нашу систему</div>
</div>
<h2>Путешествие по планетам</h2>
<div class="planets" aria-label="Выбор планеты">
<button type="button" data-planet="0"><strong>☿ Меркурий</strong><small>Ближе всех к Солнцу</small></button>
<button type="button" data-planet="1"><strong>♀ Венера</strong><small>Очень горячая планета</small></button>
<button type="button" data-planet="2"><strong>🌍 Земля</strong><small>Наш общий дом</small></button>
<button type="button" data-planet="3"><strong>♂ Марс</strong><small>Красная планета</small></button>
<button type="button" data-planet="4"><strong>♃ Юпитер</strong><small>Самая большая планета</small></button>
<button type="button" data-planet="5"><strong>♄ Сатурн</strong><small>Планета с кольцами</small></button>
<button type="button" data-planet="6"><strong>♅ Уран</strong><small>Ледяной гигант</small></button>
<button type="button" data-planet="7"><strong>♆ Нептун</strong><small>Далёкий ледяной гигант</small></button>
</div>
<section class="detail" aria-live="polite"><p class="eyebrow">ВЫБРАННЫЙ МИР</p><h2 id="kc-planet-name">Земля</h2><p id="kc-planet-description">Наш дом. Единственная известная планета, на которой существует жизнь.</p></section>
<p class="note">Это первая лёгкая учебная модель. Размеры и расстояния на схеме условные, а звёздное поле пока не показывает точное небо над вашим городом. Для настоящей карты понадобятся дата, время, выбранное место и проверенные астрономические расчёты. Геолокация автоматически не запрашивается.</p>
</section>
<script>
(() => {
 const root=document.getElementById('kc-observatory');if(!root)return;
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
 const data=[
 ['Меркурий','Самая маленькая планета Солнечной системы и ближайшая к Солнцу.'],
 ['Венера','Плотная атмосфера и сильный парниковый эффект делают Венеру самой горячей планетой.'],
 ['Земля','Наш дом. На Земле есть жидкая вода на поверхности и известная нам жизнь.'],
 ['Марс','Холодный мир с тонкой атмосферой, вулканами, долинами и следами древней воды.'],
 ['Юпитер','Газовый гигант и крупнейшая планета. Большое красное пятно — гигантский атмосферный вихрь.'],
 ['Сатурн','Газовый гигант, знаменитый системой колец из частиц льда и камня.'],
 ['Уран','Ледяной гигант, который вращается почти лёжа на боку относительно своей орбиты.'],
 ['Нептун','Далёкий ледяной гигант с очень быстрыми ветрами в атмосфере.']
 ];
 const colors=['#aaa5a0','#d9b27d','#4c9ed8','#c76b4b','#d9b88c','#e5d2a0','#9bd5d8','#4778c7'];
 let mode='stars',paused=matchMedia('(prefers-reduced-motion: reduce)').matches,frame=0,raf=0,stars=[];
 function resize(){
  const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.25);
  canvas.width=Math.max(1,Math.floor(r.width*dpr));canvas.height=Math.max(1,Math.floor(r.height*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);
  let seed=92831;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  stars=Array.from({length:Math.min(260,Math.floor(r.width*r.height/2300))},()=>({x:rand()*r.width,y:rand()*r.height,r:.35+rand()*1.35,a:.35+rand()*.65,p:rand()*6.28}));draw();
 }
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);
  const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#07132c');bg.addColorStop(1,'#11102c');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  for(const s of stars){ctx.globalAlpha=s.a*(paused?1:.72+.28*Math.sin(frame*.018+s.p));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
  if(mode==='system'){
   const x=w/2,y=h/2,scale=Math.min(w,h)*.39;const sun=ctx.createRadialGradient(x,y,2,x,y,24);sun.addColorStop(0,'#fff7bf');sun.addColorStop(.45,'#ffbf55');sun.addColorStop(1,'#d85b25');ctx.fillStyle=sun;ctx.beginPath();ctx.arc(x,y,15,0,Math.PI*2);ctx.fill();
   data.forEach((p,i)=>{const radius=28+i*scale/8,angle=frame*(.0035/(1+i*.18))+i*.91;ctx.strokeStyle='rgba(190,205,240,.22)';ctx.beginPath();ctx.ellipse(x,y,radius,radius*.58,0,0,Math.PI*2);ctx.stroke();const px=x+Math.cos(angle)*radius,py=y+Math.sin(angle)*radius*.58;ctx.fillStyle=colors[i];ctx.beginPath();ctx.arc(px,py,Math.max(3,7-i*.35),0,Math.PI*2);ctx.fill();if(i===5){ctx.strokeStyle='#e8d5a6';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(px,py,11,4,.25,0,Math.PI*2);ctx.stroke();}});
  }
  if(!paused){frame++;raf=requestAnimationFrame(draw);}
 }
 function setMode(next){mode=next;root.querySelectorAll('[data-observe-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.observeMode===mode)));root.querySelector('#kc-observe-caption').textContent=mode==='stars'?'Звёздное небо · учебная карта звёздного поля':'Солнечная система · орбиты и размеры показаны условно';draw();}
 root.querySelectorAll('[data-observe-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.observeMode)));
 root.querySelectorAll('[data-planet]').forEach(b=>b.addEventListener('click',()=>{const i=Number(b.dataset.planet);root.querySelector('#kc-planet-name').textContent=data[i][0];root.querySelector('#kc-planet-description').textContent=data[i][1];setMode('system');}));
 root.querySelector('#kc-observe-pause').addEventListener('click',e=>{paused=!paused;e.currentTarget.textContent=paused?'Продолжить движение':'Остановить движение';e.currentTarget.setAttribute('aria-pressed',String(paused));if(paused)cancelAnimationFrame(raf);else draw();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else if(!paused)draw();});
 if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
 resize();if(!paused)draw();
})();
</script>
