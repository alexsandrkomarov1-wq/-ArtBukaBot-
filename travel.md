---
layout: default
title: Путешествия и города · KOMAROVA_CORE
permalink: /travel/
description: Лёгкий интерактивный 3D-глобус с городами и маршрутами путешествий.
---
<style>
#kc-travel{color:var(--text-color)}
#kc-travel .travel-stage{position:relative;min-height:420px;height:min(66vh,650px);overflow:hidden;border:1px solid #9bb9c2;border-radius:22px;background:radial-gradient(ellipse at 50% 45%,#254d65,#101e37 70%);isolation:isolate}
#kc-travel canvas{display:block;width:100%;height:100%;touch-action:none}
#kc-travel .travel-hud{position:absolute;z-index:2;inset:12px 12px auto;display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;pointer-events:none}
#kc-travel .travel-hud>*{pointer-events:auto}
#kc-travel button{border:1px solid #b9d1d7;background:#203e52;color:#fff;border-radius:999px;padding:10px 14px;font:inherit;cursor:pointer}
#kc-travel button:hover,#kc-travel button[aria-pressed=true]{background:#587e8c}
#kc-travel .travel-controls{display:flex;flex-wrap:wrap;gap:7px}
#kc-travel .travel-status{position:absolute;z-index:2;left:14px;bottom:14px;padding:9px 12px;border-radius:12px;background:#0c1c2bdc;color:#fff;font-size:.8rem;max-width:calc(100% - 28px)}
#kc-travel .travel-grid{display:grid!important;visibility:visible!important;opacity:1!important;position:relative;z-index:4;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px;margin:18px 0;padding:0}
#kc-travel .travel-grid button{display:flex!important;flex-direction:column;align-items:flex-start;justify-content:center;min-height:84px;width:100%;text-align:left;border-radius:14px;padding:15px;background:#203e52;color:#fff;border:1px solid #b9d1d7}
#kc-travel .travel-grid button[aria-pressed=true]{background:#587e8c;border-color:#ffe19a;box-shadow:0 0 0 2px #ffe19a inset}
#kc-travel .travel-grid strong,#kc-travel .travel-grid small{display:block;color:inherit}
#kc-travel .travel-grid strong{font-size:1rem}
#kc-travel .travel-grid small{opacity:.88;margin-top:5px;line-height:1.45}
#kc-travel h2+ .travel-grid{min-height:120px}
#kc-travel .travel-note{font-size:.86rem;opacity:.76}
@media(max-width:600px){#kc-travel .travel-stage{height:58vh;min-height:390px}#kc-travel .travel-hud{display:block}#kc-travel .travel-controls{margin-top:8px}#kc-travel button{padding:9px 11px;font-size:.86rem}}
</style>
<section id="kc-travel">
<p class="eyebrow">KOMAROVA_CORE · ПУТЕШЕСТВИЯ И ГОРОДА</p>
<h1>Мир становится ближе</h1><p class="kc-subsection-link"><a href="{{ '/walk/' | relative_url }}">Прогулки и аудиогид по городу ↗</a></p>
<p>Поворачивай глобус, выбирай город и смотри, как соединяются маршруты. 3D запускается только после нажатия, чтобы не расходовать заряд и память впустую.</p>
<div class="travel-stage">
<canvas id="kc-travel-fallback" role="img" aria-label="Схематичный глобус с городами и маршрутами"></canvas>
<div class="travel-hud">
 <div class="travel-controls"><button id="kc-travel-start" type="button">Включить 3D-глобус</button><button id="kc-travel-pause" type="button" aria-pressed="false" hidden>Остановить вращение</button></div>
 <div class="travel-controls"><button id="kc-travel-home" type="button">Общий вид</button></div>
</div>
<div class="travel-status" id="kc-travel-status" role="status" aria-live="polite">Облегчённый обзор готов. Нажми «Включить 3D-глобус», чтобы загрузить объёмную модель.</div>
</div>
<h2>Города и точки маршрута</h2>
<div class="travel-grid" aria-label="Города путешествий">
 <button type="button" data-travel-city="0"><strong>Пекин</strong><small>Китай · город будущего и древняя история</small></button>
 <button type="button" data-travel-city="1"><strong>Венеция</strong><small>Италия · каналы и дворцы</small></button>
 <button type="button" data-travel-city="2"><strong>Москва</strong><small>Россия · столица и архитектура</small></button>
 <button type="button" data-travel-city="3"><strong>Санкт-Петербург</strong><small>Россия · город на Неве</small></button>
 <button type="button" data-travel-city="4"><strong>Владивосток</strong><small>Россия · Тихий океан</small></button>
 <button type="button" data-travel-city="5"><strong>Тбилиси</strong><small>Грузия · старые улицы и балконы</small></button>
</div>
<p class="travel-note">Это демонстрационные точки на глобусе, а не история подтверждённых поездок. Для прокладки реальных маршрутов и навигации потребуется подключённый картографический сервис. Геолокация автоматически не запрашивается.</p>
</section>
<script type="module">
const root=document.getElementById('kc-travel');if(root){
 const canvas=root.querySelector('#kc-travel-fallback'),ctx=canvas.getContext('2d'),stage=root.querySelector('.travel-stage'),webglCanvas=document.createElement('canvas');
 webglCanvas.id='kc-travel-webgl';webglCanvas.setAttribute('aria-label','Интерактивный 3D-глобус');webglCanvas.style.display='none';stage.insertBefore(webglCanvas,stage.querySelector('.travel-hud'));
 const cities=[
  {name:'Пекин',lat:39.9042,lon:116.4074},{name:'Венеция',lat:45.4408,lon:12.3155},
  {name:'Москва',lat:55.7558,lon:37.6173},{name:'Санкт-Петербург',lat:59.9343,lon:30.3351},
  {name:'Владивосток',lat:43.1155,lon:131.8855},{name:'Тбилиси',lat:41.7151,lon:44.8271}
 ];
 const status=root.querySelector('#kc-travel-status'),start=root.querySelector('#kc-travel-start'),pause=root.querySelector('#kc-travel-pause');
 let THREE=null,renderer=null,scene=null,camera=null,globe=null,raf=0,frameLoop=null,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,drag=false,lastX=0,lastY=0,selected=0,quality=0,cityMarkers=[],fallbackRotation=0,fallbackDragging=false,fallbackLastX=0;
 const setStatus=t=>status.textContent=t;
 function fallback(){
  const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.25);canvas.width=Math.max(1,r.width*dpr);canvas.height=Math.max(1,r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  const w=r.width,h=r.height,x=w/2,y=h/2,R=Math.min(w,h)*.34;
  ctx.clearRect(0,0,w,h);const glow=ctx.createRadialGradient(x-R*.3,y-R*.35,3,x,y,R*1.5);glow.addColorStop(0,'#477f98');glow.addColorStop(1,'#0c203a');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#4e91a5';ctx.beginPath();ctx.arc(x,y,R,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(224,242,244,.35)';ctx.lineWidth=1;
  for(let i=1;i<5;i++){ctx.beginPath();ctx.ellipse(x,y,R,R*i/5,0,0,Math.PI*2);ctx.stroke();}for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse(x,y,R*Math.cos(i*Math.PI/6),R,0,0,Math.PI*2);ctx.stroke();}
  const project=(lat,lon)=>{const phi=lat*Math.PI/180,lam=(lon-20)*Math.PI/180+fallbackRotation;return{x:x+R*Math.cos(phi)*Math.sin(lam),y:y-R*Math.sin(phi)}};
  ctx.strokeStyle='rgba(244,205,132,.8)';ctx.setLineDash([4,5]);ctx.beginPath();const a=project(cities[0].lat,cities[0].lon),b=project(cities[1].lat,cities[1].lon);ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(x,y-R*1.2,b.x,b.y);ctx.stroke();ctx.setLineDash([]);
  cities.forEach((p,i)=>{const q=project(p.lat,p.lon);ctx.fillStyle=i===selected?'#ffe19a':'#fff';ctx.beginPath();ctx.arc(q.x,q.y,i===selected?6:4,0,Math.PI*2);ctx.fill();});
  ctx.fillStyle='rgba(255,255,255,.8)';ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillText(cities[selected].name,x,y+R+24);
 }
 canvas.addEventListener('pointerdown',e=>{if(renderer)return;fallbackDragging=true;fallbackLastX=e.clientX;canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!fallbackDragging||renderer)return;fallbackRotation+=(e.clientX-fallbackLastX)*.012;fallbackLastX=e.clientX;fallback();});
 ['pointerup','pointercancel','lostpointercapture'].forEach(type=>canvas.addEventListener(type,()=>fallbackDragging=false));
 function point(lat,lon,r=2.02){const p=lat*Math.PI/180,l=lon*Math.PI/180;return new THREE.Vector3(-r*Math.cos(p)*Math.cos(l),r*Math.sin(p),r*Math.cos(p)*Math.sin(l));}
 function addRoute(a,b,material){const p1=point(cities[a].lat,cities[a].lon),p2=point(cities[b].lat,cities[b].lon),mid=p1.clone().add(p2).normalize().multiplyScalar(2.45),curve=new THREE.QuadraticBezierCurve3(p1,mid,p2),line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)),material);globe.add(line);}
 async function start3d(){
  if(renderer)return;
  start.disabled=true;setStatus('Загружаем лёгкую 3D-сцену…');
  try{
   THREE=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
   webglCanvas.style.display='block';
   scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(40,webglCanvas.clientWidth/webglCanvas.clientHeight,.1,80);camera.position.set(0,0,7.2);
   renderer=new THREE.WebGLRenderer({canvas:webglCanvas,antialias:false,alpha:true,powerPreference:'low-power'});
   const low=(navigator.deviceMemory||4)<=2||(navigator.hardwareConcurrency||4)<=4||(navigator.connection&&navigator.connection.saveData);
   quality=low?1:0;renderer.setPixelRatio(Math.min(devicePixelRatio||1,low ? 0.55 : 1));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
   scene.add(new THREE.HemisphereLight(0xd9efff,0x18243b,1.8));const light=new THREE.DirectionalLight(0xffe5b3,1.6);light.position.set(-4,3,6);scene.add(light);
   globe=new THREE.Group();scene.add(globe);
   const earth=new THREE.Mesh(new THREE.SphereGeometry(2,32,24),new THREE.MeshPhongMaterial({color:0x3e8298,emissive:0x102d3d,shininess:16,transparent:true,opacity:.96}));globe.add(earth);
   const wire=new THREE.Mesh(new THREE.SphereGeometry(2.012,18,12),new THREE.MeshBasicMaterial({color:0xb4d8d9,wireframe:true,transparent:true,opacity:.16}));globe.add(wire);
   const routeMat=new THREE.LineBasicMaterial({color:0xffd58a,transparent:true,opacity:.85});
   [[0,1],[0,2],[0,3],[0,4],[1,3],[2,3],[3,4],[3,5]].forEach(pair=>addRoute(pair[0],pair[1],routeMat));
   cityMarkers=[];cities.forEach((p,i)=>{const marker=new THREE.Mesh(new THREE.SphereGeometry(i===selected?0.075:0.05,8,6),new THREE.MeshBasicMaterial({color:i===selected?0xffe19a:0xffffff}));marker.position.copy(point(p.lat,p.lon,2.045));marker.userData.city=i;globe.add(marker);cityMarkers.push(marker);});
   const starsCount=low?250:500,positions=new Float32Array(starsCount*3);for(let i=0;i<starsCount;i++){const v=new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(4+Math.random()*8);positions.set([v.x,v.y,v.z],i*3);}
   const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:.025,transparent:true,opacity:.8})));
   let last=0,avg=16;const frame=t=>{if(document.hidden||paused)return;raf=requestAnimationFrame(frame);if(t-last<(low?42:30))return;const dt=t-last;last=t;avg=avg*.94+dt*.06;if(avg>40&&quality===0){quality=1;renderer.setPixelRatio(Math.min(devicePixelRatio||1,.55));renderer.setSize(webglCanvas.clientWidth,webglCanvas.clientHeight,false);setStatus('Автоэкономия включена: графика облегчена.');}if(!paused&&!drag)globe.rotation.y+=.00018*dt;renderer.render(scene,camera);};frameLoop=frame;renderer.render(scene,camera);raf=requestAnimationFrame(frame);
   webglCanvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;webglCanvas.setPointerCapture(e.pointerId);});
   webglCanvas.addEventListener('pointermove',e=>{if(!drag)return;globe.rotation.y+=(e.clientX-lastX)*.006;globe.rotation.x=Math.max(-.8,Math.min(.8,globe.rotation.x+(e.clientY-lastY)*.004));lastX=e.clientX;lastY=e.clientY;});
   ['pointerup','pointercancel','lostpointercapture'].forEach(type=>webglCanvas.addEventListener(type,()=>drag=false));
   webglCanvas.addEventListener('wheel',e=>{e.preventDefault();camera.position.z=Math.max(4.8,Math.min(10,camera.position.z+e.deltaY*.004));},{passive:false});
   if('ResizeObserver'in window)new ResizeObserver(()=>{const w=webglCanvas.clientWidth,h=webglCanvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}).observe(webglCanvas);
   document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else if(!paused&&renderer&&frameLoop){raf=requestAnimationFrame(frameLoop);}});
   canvas.style.display='none';webglCanvas.style.display='block';start.hidden=true;pause.hidden=false;pause.textContent=paused?'Продолжить вращение':'Остановить вращение';pause.setAttribute('aria-pressed',String(paused));setStatus(paused?'3D-глобус открыт · вращение остановлено настройкой уменьшения анимации.':'3D-глобус включён · перетаскивай для поворота, прокручивай для приближения.');
  }catch(error){console.warn('3D globe unavailable, keep lightweight fallback',error);if(renderer){renderer.dispose();renderer=null;}webglCanvas.style.display='none';canvas.style.display='block';setStatus('3D недоступен в этом браузере. Облегчённая карта городов продолжает работать.');start.disabled=false;}
 }
 root.querySelector('#kc-travel-start').addEventListener('click',start3d);
 pause.addEventListener('click',()=>{paused=!paused;pause.textContent=paused?'Продолжить вращение':'Остановить вращение';pause.setAttribute('aria-pressed',String(paused));if(paused){cancelAnimationFrame(raf);raf=0;}else if(renderer&&!document.hidden&&frameLoop){raf=requestAnimationFrame(frameLoop);}});
 root.querySelector('#kc-travel-home').addEventListener('click',()=>{fallbackRotation=0;if(globe){globe.rotation.set(0,0,0);camera.position.set(0,0,7.2);if(renderer)renderer.render(scene,camera)}else fallback();});
 root.querySelectorAll('[data-travel-city]').forEach(button=>button.addEventListener('click',()=>{selected=Number(button.dataset.travelCity);root.querySelectorAll('[data-travel-city]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));if(cityMarkers.length){cityMarkers.forEach((marker,i)=>{marker.material.color.setHex(i===selected?0xffe19a:0xffffff);marker.scale.setScalar(i===selected?1.35:1);});if(globe){globe.rotation.y=Math.PI/2-cities[selected].lon*Math.PI/180;globe.rotation.x=-cities[selected].lat*Math.PI/180;}if(renderer)renderer.render(scene,camera);}setStatus('Выбран город: '+cities[selected].name+'. Точка отмечена на глобусе.');if(!renderer){fallbackRotation=-(cities[selected].lon-20)*Math.PI/180;fallback();}}));
 if(ctx)fallback();
}
</script>
