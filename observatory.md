---
layout: default
title: Космическая обсерватория · KOMAROVA_CORE
permalink: /observatory/
description: Простая интерактивная обсерватория для знакомства со звёздами и планетами.
---
<style>
#kc-observatory{color:var(--text-color)}
#kc-observatory .sky{position:relative;height:min(66vh,620px);min-height:360px;overflow:hidden;border:1px solid #40516f;border-radius:22px;background:#050b1b}
#kc-observatory canvas{display:block;width:100%;height:100%}#kc-observatory canvas.webgl-sky{position:absolute;inset:0;z-index:1;touch-action:pan-y}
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
<div class="group"><button type="button" data-observe-mode="stars" aria-pressed="true">Звёздное небо</button><button type="button" data-observe-mode="system" aria-pressed="false">Планеты</button><button type="button" id="kc-observe-3d" aria-pressed="false">Объёмное небо</button></div>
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
 let mode='stars',paused=matchMedia('(prefers-reduced-motion: reduce)').matches,frame=0,raf=0,stars=[],webglRenderer=null,webglCanvas=null,webglGroup=null,webglActive=false;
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
 function setMode(next){mode=next;if(webglActive){if(webglCanvas){webglCanvas.remove();webglCanvas=null;}if(webglRenderer){webglRenderer.dispose();webglRenderer=null;}canvas.hidden=false;webglActive=false;webglAnimate=null;webglScene=null;webglCamera=null;webglGroup=null;cancelAnimationFrame(webglRaf);root.querySelector('#kc-observe-3d').setAttribute('aria-pressed','false');}root.querySelectorAll('[data-observe-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.observeMode===mode)));root.querySelector('#kc-observe-caption').textContent=mode==='stars'?'Звёздное небо · учебная карта звёздного поля':'Солнечная система · орбиты и размеры показаны условно';draw();}
 root.querySelectorAll('[data-observe-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.observeMode)));
 let webglRaf=0;
 async function enable3d(){
  const button=root.querySelector('#kc-observe-3d');
  if(webglActive){webglActive=false;cancelAnimationFrame(webglRaf);if(webglRenderer){webglRenderer.dispose();webglRenderer=null;}if(webglCanvas){webglCanvas.remove();webglCanvas=null;}webglScene=null;webglCamera=null;webglGroup=null;webglAnimate=null;canvas.hidden=false;button.setAttribute('aria-pressed','false');button.textContent='Объёмное небо';root.querySelector('#kc-observe-caption').textContent='Лёгкий режим 2D · WebGL выключен';return;}
  button.disabled=true;root.querySelector('#kc-observe-caption').textContent='Загружаем объёмное звёздное небо…';
  try{
   const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
   webglCanvas=document.createElement('canvas');webglCanvas.className='webgl-sky';webglCanvas.setAttribute('aria-label','Объёмное звёздное небо и планеты');canvas.parentElement.insertBefore(webglCanvas,canvas.nextSibling);
   const low=(navigator.deviceMemory||4)<=2||(navigator.hardwareConcurrency||4)<=4||(navigator.connection&&navigator.connection.saveData);
   webglRenderer=new THREE.WebGLRenderer({canvas:webglCanvas,antialias:false,alpha:false,powerPreference:'low-power'});
   webglRenderer.setPixelRatio(Math.min(devicePixelRatio||1,low?0.55:1));webglRenderer.setSize(webglCanvas.clientWidth,webglCanvas.clientHeight,false);
   const scene=new THREE.Scene();webglScene=scene;scene.background=new THREE.Color(0x050b1b);
   const camera=new THREE.PerspectiveCamera(48,webglCanvas.clientWidth/webglCanvas.clientHeight,.1,100);webglCamera=camera;camera.position.set(0,1.4,12);
   scene.add(new THREE.AmbientLight(0x9bb8df,1.4));const sunLight=new THREE.PointLight(0xffd38a,2.4,40);sunLight.position.set(0,0,0);scene.add(sunLight);
   webglGroup=new THREE.Group();scene.add(webglGroup);
   const sun=new THREE.Mesh(new THREE.SphereGeometry(.48,16,12),new THREE.MeshBasicMaterial({color:0xffc46a}));webglGroup.add(sun);
   const orbitColors=[0xb2a69a,0xd9b27d,0x4c9ed8,0xc76b4b,0xd9b88c,0xe5d2a0,0x9bd5d8,0x4778c7];
   orbitColors.forEach((color,i)=>{const radius=1.1+i*.48;const orbit=new THREE.Mesh(new THREE.TorusGeometry(radius,.008,4,64),new THREE.MeshBasicMaterial({color:0x7184a8,transparent:true,opacity:.35}));orbit.rotation.x=Math.PI/2.7;webglGroup.add(orbit);const planet=new THREE.Mesh(new THREE.SphereGeometry(.09+Math.max(0,4-i)*.012,12,8),new THREE.MeshStandardMaterial({color,roughness:.85}));planet.position.set(radius,0,0);planet.userData.orbit=radius;planet.userData.phase=i*.8;webglGroup.add(planet);if(i===5){const ring=new THREE.Mesh(new THREE.TorusGeometry(.2,.025,4,24),new THREE.MeshBasicMaterial({color:0xe7d4a2}));ring.position.copy(planet.position);ring.rotation.x=.8;webglGroup.add(ring);}});
   const count=low?240:520,positions=new Float32Array(count*3);for(let i=0;i<count;i++){const v=new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(9+Math.random()*20);positions.set([v.x,v.y,v.z],i*3);}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));scene.add(new THREE.Points(geo,new THREE.PointsMaterial({color:0xffffff,size:.035,transparent:true,opacity:.85})));
   const resize=()=>{if(!webglCanvas||!webglRenderer)return;const w=webglCanvas.clientWidth,h=webglCanvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();webglRenderer.setSize(w,h,false);};
   if('ResizeObserver'in window)new ResizeObserver(resize).observe(webglCanvas);else window.addEventListener('resize',resize);
   let tick=0,last=0;const animate=t=>{if(!webglActive||document.hidden||paused)return;webglRaf=requestAnimationFrame(animate);if(t-last<(low?42:30))return;last=t;if(!paused){webglGroup.rotation.y+=.0015;webglGroup.rotation.x=Math.sin(t*.00012)*.08;}webglRenderer.render(scene,camera);tick++;};
   webglAnimate=animate;canvas.hidden=true;webglCanvas.hidden=false;webglActive=true;button.setAttribute('aria-pressed','true');button.textContent='Выключить 3D';button.disabled=false;root.querySelector('#kc-observe-caption').textContent='Объёмное звёздное небо · вращение можно остановить';
   
   if(!paused)webglRaf=requestAnimationFrame(animate);else webglRenderer.render(scene,camera);
  }catch(error){console.warn('3D observatory unavailable; retaining 2D sky',error);if(webglCanvas){webglCanvas.remove();webglCanvas=null;}canvas.hidden=false;button.disabled=false;root.querySelector('#kc-observe-caption').textContent='3D не загрузилось. Лёгкое звёздное небо продолжает работать.';}
 }
 root.querySelector('#kc-observe-3d').addEventListener('click',enable3d);

 root.querySelectorAll('[data-planet]').forEach(b=>b.addEventListener('click',()=>{const i=Number(b.dataset.planet);root.querySelector('#kc-planet-name').textContent=data[i][0];root.querySelector('#kc-planet-description').textContent=data[i][1];setMode('system');}));
 root.querySelector('#kc-observe-pause').addEventListener('click',e=>{paused=!paused;e.currentTarget.textContent=paused?'Продолжить движение':'Остановить движение';e.currentTarget.setAttribute('aria-pressed',String(paused));if(webglActive){if(paused){cancelAnimationFrame(webglRaf);webglRenderer.render(webglScene,webglCamera);}else if(!document.hidden){webglRaf=requestAnimationFrame(t=>{webglGroup.rotation.y+=.001;webglRenderer.render(webglScene,webglCamera);});}}else if(paused)cancelAnimationFrame(raf);else draw();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);cancelAnimationFrame(webglRaf);webglRaf=0;}else if(webglActive&&!paused&&webglAnimate){webglRaf=requestAnimationFrame(webglAnimate);}else if(!paused&&!webglActive)draw();});
 if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);
 resize();if(!paused)draw();
})();
</script>
