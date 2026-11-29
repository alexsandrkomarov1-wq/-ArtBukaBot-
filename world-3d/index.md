---
layout: default
title: Виртуальные музеи KOMAROVA_CORE
permalink: /world-3d/
description: Интерактивный облегчённый 3D-мир с тремя знаменитыми музеями.
---
<style>
#kc-world{position:relative;height:min(76vh,760px);min-height:500px;border-radius:22px;overflow:hidden;background:#101b2c;color:#f5f2e9;isolation:isolate}
#kc-canvas{display:block;width:100%;height:100%;outline:0}
.kc-hud{position:absolute;z-index:3;inset:14px 14px auto;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;pointer-events:none}
.kc-brand,.kc-controls{background:#071421c9;border:1px solid #d5e5e544;backdrop-filter:blur(10px);border-radius:14px;padding:11px 13px}
.kc-brand b{display:block;font-size:.72rem;letter-spacing:.14em;color:#d9bd83}.kc-brand span{display:block;font-size:1.15rem;font-weight:700;margin-top:4px}
.kc-controls{display:flex;flex-wrap:wrap;gap:7px;pointer-events:auto}
#kc-world button{border:1px solid #d8c28c88;background:#273c50;color:#fff;border-radius:999px;padding:8px 11px;font:inherit;font-size:.8rem;cursor:pointer}
#kc-world button:hover,#kc-world button[aria-pressed=true]{background:#806a43}
.kc-hint,.kc-status{position:absolute;z-index:3;bottom:12px;background:#071421d9;border:1px solid #d5e5e533;border-radius:12px;padding:9px 12px;font-size:.76rem}
.kc-hint{left:12px;max-width:65%}.kc-status{right:12px}
.kc-museum-selector{display:flex;flex-wrap:wrap;gap:9px;margin:14px 0}
.kc-museum-selector button{flex:1 1 190px;text-align:left;border:1px solid var(--border-color,#ccc);border-radius:13px;padding:12px;background:var(--card-bg,rgba(120,130,140,.08));color:inherit;cursor:pointer}
.kc-museum-selector button[aria-pressed=true]{outline:2px solid #b99b62;background:rgba(185,155,98,.13)}
.kc-museum-selector strong{display:block}.kc-museum-selector small{display:block;opacity:.76;margin-top:4px}
.kc-museum-links{display:flex;flex-wrap:wrap;gap:12px;margin:12px 0 24px}
.kc-museum-links a{display:inline-block;border:1px solid var(--border-color,#aaa);border-radius:999px;padding:9px 13px;text-decoration:none}
#kc-fallback{position:absolute;inset:0;display:none;overflow:hidden;background:linear-gradient(180deg,#9bb4c6,#e1d7bc 58%,#50453b)}
#kc-fallback[data-scene="0"]{background:linear-gradient(180deg,#8da9bb,#e7d8b8 55%,#7a694f)}
#kc-fallback[data-scene="1"]{background:linear-gradient(180deg,#9aa9ad,#e0d8c9 55%,#726a5c)}
#kc-fallback[data-scene="2"]{background:linear-gradient(180deg,#8c9bb2,#e3d5c3 55%,#65584e)}
.kc-fb-building{position:absolute;left:15%;right:15%;bottom:16%;height:43%;background:#c9b99a;border:7px solid #8e785b;box-shadow:0 12px 40px #17202a66}
.kc-fb-building:before{content:"";position:absolute;left:38%;right:38%;top:-35%;height:35%;background:#d6c6a5;clip-path:polygon(0 100%,50% 0,100% 100%)}
.kc-fb-building:after{content:"";position:absolute;inset:20% 8%;background:repeating-linear-gradient(90deg,#4c5961 0 7%,transparent 7% 15%)}
.kc-fb-title{position:absolute;left:5%;bottom:5%;font-size:clamp(22px,4vw,42px);font-weight:800;text-shadow:0 3px 12px #111}
@media(max-width:650px){#kc-world{height:68vh;min-height:490px}.kc-hud{display:block}.kc-controls{margin-top:8px}.kc-hint{max-width:calc(100% - 24px);bottom:54px}.kc-status{bottom:10px;right:10px}}
</style>

<section aria-labelledby="kc-world-title">
<p class="eyebrow">KOMAROVA_CORE · ВИРТУАЛЬНЫЕ ПРОСТРАНСТВА</p>
<h1 id="kc-world-title">Три музея мира в 3D</h1>
<p>Выбирайте музей, осматривайте архитектурную сцену мышью или касанием. Это облегчённые авторские 3D-модели зданий, а не копии музейных панорам.</p>
<div class="kc-museum-selector" aria-label="Выбор музея">
<button type="button" data-museum="0" aria-pressed="true"><strong>Лувр · Париж</strong><small>Дворец, стеклянная пирамида, внутренний двор</small></button>
<button type="button" data-museum="1" aria-pressed="false"><strong>Британский музей · Лондон</strong><small>Неоклассический фасад, колоннада, Большой двор</small></button>
<button type="button" data-museum="2" aria-pressed="false"><strong>Музеи Ватикана · Рим</strong><small>Купол, колоннады и музейный двор</small></button>
</div>
<div id="kc-world">
<canvas id="kc-canvas" aria-label="Интерактивная трёхмерная архитектурная модель выбранного музея"></canvas>
<div id="kc-fallback" data-scene="0" role="img" aria-label="Облегчённая иллюстрация выбранного музея"><div class="kc-fb-building"></div><div class="kc-fb-title" id="kc-fb-title">Лувр · Париж</div></div>
<div class="kc-hud">
<div class="kc-brand"><b>KOMAROVA_CORE / MUSEUM WORLDS</b><span id="kc-scene-name">Лувр · Париж</span></div>
<div class="kc-controls">
<button id="kc-prev" type="button">← Назад</button>
<button id="kc-next" type="button">Следующий музей →</button>
<button id="kc-auto" type="button" aria-pressed="true">Автосмена: 30 сек</button>
<button id="kc-quality" type="button">Графика: 2 ГБ</button>
</div>
</div>
<div class="kc-hint">Перетаскивайте для поворота · колесо мыши для масштаба · на телефоне используйте касание. Автосмена музея каждые 30 секунд.</div>
<div class="kc-status" id="kc-status" role="status">Загрузка 3D…</div>
</div>
<h2>Настоящие виртуальные экскурсии</h2>
<p>Для просмотра музейных залов и экспонатов используйте официальные цифровые экскурсии учреждений:</p>
<div class="kc-museum-links">
<a href="https://www.louvre.fr/en/online-tours" target="_blank" rel="noopener noreferrer">Лувр: виртуальные посещения ↗</a>
<a href="https://www.britishmuseum.org/collection/galleries" target="_blank" rel="noopener noreferrer">Британский музей: галереи ↗</a>
<a href="https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/tour-virtuali-elenco.html" target="_blank" rel="noopener noreferrer">Музеи Ватикана: виртуальные туры ↗</a>
</div>
<p><strong>Режимы:</strong> профиль 2 ГБ включён по умолчанию; совместимый режим уменьшает детализацию. Если WebGL не поддерживается, показывается статичная облегчённая сцена, а не пустое окно.</p>
</section>

<script type="module">
const canvas=document.getElementById('kc-canvas'),statusEl=document.getElementById('kc-status'),nameEl=document.getElementById('kc-scene-name'),fallback=document.getElementById('kc-fallback');
const museums=[
{name:'Лувр · Париж',sky:0x9bb7c8,stone:0xc9b58e,trim:0x806344,roof:0x52636c},
{name:'Британский музей · Лондон',sky:0x9aaeb8,stone:0xb8b3a5,trim:0x686b68,roof:0x626a6b},
{name:'Музеи Ватикана · Рим',sky:0xa6b6c4,stone:0xd2c3a8,trim:0x927c61,roof:0x887b6c}
];
let index=0,THREE,renderer,scene,camera,building,quality=1,auto=true,timer=null,drag=false,lastX=0,lastY=0,rot=0,zoom=1,failed=false;
const status=s=>statusEl.textContent=s;
function clearGroup(g){if(!g)return;while(g.children.length){const o=g.children.pop();if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}}}
function mat(color,roughness){return new THREE.MeshLambertMaterial({color:color,roughness:roughness||1})}
function addBox(g,x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o}
function addColumn(g,x,y,z,r,h,m){const o=new THREE.Mesh(new THREE.CylinderGeometry(r*.88,r,h,8),m);o.position.set(x,y,z);g.add(o);return o}
function buildMuseum(n){
 clearGroup(building);const p=museums[n],stone=mat(p.stone),trim=mat(p.trim),roof=mat(p.roof),dark=mat(0x39464b),glass=new THREE.MeshLambertMaterial({color:0x80b9c3,transparent:true,opacity:.48});
 addBox(building,0,1.1,0,13,2.2,7,stone);
 addBox(building,0,2.35,0,13.4,.28,7.4,trim);
 addBox(building,0,2.8,-3.65,14,.7,.5,roof);
 addBox(building,0,2.8,3.65,14,.7,.5,roof);
 for(let i=0;i<9;i++){const x=-5.4+i*1.35;addColumn(building,x,1.5,3.65,.24,2.5,trim)}
 if(n===0){
   addBox(building,-4.8,1.4,-4.2,3.5,2.8,.5,stone);addBox(building,4.8,1.4,-4.2,3.5,2.8,.5,stone);
   const pyramid=new THREE.Mesh(new THREE.ConeGeometry(2.5,3.4,4),glass);pyramid.position.set(0,3.6,0);pyramid.rotation.y=Math.PI/4;building.add(pyramid);
   const base=addBox(building,0,1.15,0,5.5,.25,5.5,trim);base.material=trim;
 }else if(n===1){
   addBox(building,0,3.4,3.9,14,.55,.55,trim);
   const ped=new THREE.Mesh(new THREE.ConeGeometry(4.5,1.9,4),stone);ped.position.set(0,4.55,3.55);ped.rotation.y=Math.PI/4;building.add(ped);
   for(let i=0;i<8;i++){const x=-5.4+i*1.55;addBox(building,x,1.1,3.93,.62,1.2,.12,dark)}
   addBox(building,0,.15,0,7,.2,4,trim);
 }else{
   const dome=new THREE.Mesh(new THREE.SphereGeometry(2.3,12,8,0,Math.PI*2,0,Math.PI/2),stone);dome.position.set(0,3.1,-.4);building.add(dome);
   const lantern=new THREE.Mesh(new THREE.CylinderGeometry(.42,.55,.75,8),trim);lantern.position.set(0,5.2,-.4);building.add(lantern);
   for(let side of [-1,1]){for(let i=0;i<5;i++){const x=side*(4.4+i*.72);addColumn(building,x,.95,4.15,.18,1.8,trim)}}
   const chapel=addBox(building,0,1.25,-4.2,5,2.5,.5,stone);chapel.material=stone;
 }
 // Courtyard paving and approach.
 const floor=addBox(building,0,-.12,0,25,.22,20,mat(0x827d70));floor.receiveShadow=false;
 for(let side of [-1,1]){for(let i=0;i<5;i++){const tree=new THREE.Group();tree.position.set(side*(8.1+(i%2)*.7),0,-6+i*3);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,1.3,6),mat(0x65503a));trunk.position.y=.65;tree.add(trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(.85,7,5),mat(0x46664d));crown.position.y=1.65;tree.add(crown);building.add(tree)}}
}
function select(n){index=(n+3)%3;nameEl.textContent=museums[index].name;document.getElementById('kc-fb-title').textContent=museums[index].name;fallback.dataset.scene=String(index);document.querySelectorAll('[data-museum]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));if(THREE)buildMuseum(index);if(auto)schedule()}
function schedule(){clearInterval(timer);if(auto)timer=setInterval(()=>select(index+1),30000)}
document.querySelectorAll('[data-museum]').forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset.museum))));
document.getElementById('kc-next').addEventListener('click',()=>select(index+1));
document.getElementById('kc-prev').addEventListener('click',()=>select(index-1));
document.getElementById('kc-auto').addEventListener('click',e=>{auto=!auto;e.currentTarget.setAttribute('aria-pressed',String(auto));e.currentTarget.textContent=auto?'Автосмена: 30 сек':'Автосмена: выкл.';schedule()});
document.getElementById('kc-quality').addEventListener('click',e=>{quality=(quality+1)%3;e.currentTarget.textContent=['Графика: высокая','Графика: 2 ГБ','Графика: совместимость'][quality];if(renderer){renderer.setPixelRatio(quality===0?1.15:quality===1?.85:.6);renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)}});
function showFallback(){failed=true;canvas.style.display='none';fallback.style.display='block';status('Совместимый режим · WebGL недоступен');}
try{
 if(!window.WebGLRenderingContext)throw new Error('WebGL unavailable');
 THREE=await import('https://cdn.jsdelivr.net/npm/three@0.124.0/build/three.module.js');
 renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'low-power',precision:'mediump'});
 renderer.setPixelRatio(.85);renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
 scene=new THREE.Scene();scene.background=new THREE.Color(museums[0].sky);scene.fog=new THREE.Fog(museums[0].sky,28,65);
 camera=new THREE.PerspectiveCamera(48,canvas.clientWidth/canvas.clientHeight,.1,100);camera.position.set(17,11,22);camera.lookAt(0,1,0);
 scene.add(new THREE.HemisphereLight(0xeaf3ff,0x554b3b,1.6));const sun=new THREE.DirectionalLight(0xffedcf,1.25);sun.position.set(-12,20,10);scene.add(sun);
 building=new THREE.Group();scene.add(building);buildMuseum(0);schedule();
 function frame(){if(failed)return;requestAnimationFrame(frame);building.rotation.y+=(rot-building.rotation.y)*.04;renderer.render(scene,camera)}requestAnimationFrame(frame);
 const resize=()=>{if(!renderer)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};window.addEventListener('resize',resize,{passive:true});
 canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;rot+=(e.clientX-lastX)*.008;camera.position.y=Math.max(5,Math.min(18,camera.position.y-(e.clientY-lastY)*.025));lastX=e.clientX;lastY=e.clientY});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>canvas.addEventListener(ev,()=>drag=false));
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.7,Math.min(1.5,zoom+e.deltaY*.001));camera.position.set(17*zoom,camera.position.y,22*zoom);camera.lookAt(0,1,0)},{passive:false});
 status('WebGL · облегчённая 3D-сцена · профиль 2 ГБ');
}catch(err){console.warn('Museum world fallback:',err);showFallback()}
</script>
