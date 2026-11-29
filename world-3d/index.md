---
layout: default
title: Живой 3D-мир KOMAROVA_CORE
permalink: /world-3d/
description: Пробная интерактивная 3D-локация семейного мира KOMAROVA_CORE.
---
<style>
#kc-world{position:relative;min-height: min(78vh,820px);height: min(78vh,820px);min-height:560px;border-radius:24px;overflow:hidden;background:#081b25;color:#effaf4;isolation:isolate}
#kc-world canvas{display:block;width:100%;height:100%;outline:0}
#kc-world .kc-hud{position:absolute;z-index:3;inset:18px 18px auto;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;pointer-events:none}
#kc-world .kc-brand,#kc-world .kc-controls{background:rgba(5,20,28,.58);border:1px solid rgba(220,255,242,.2);backdrop-filter:blur(12px);border-radius:16px;padding:12px 15px;box-shadow:0 12px 40px #00101855}
#kc-world .kc-brand b{display:block;font-size:.8rem;letter-spacing:.16em;color:#a8e8d2}
#kc-world .kc-brand span{display:block;font-size:1.2rem;font-weight:700;margin-top:4px}
#kc-world .kc-controls{display:flex;flex-wrap:wrap;gap:8px;pointer-events:auto}
#kc-world button{border:1px solid #b8e9d455;background:#123d3b;color:#effaf4;border-radius:999px;padding:9px 13px;font:inherit;cursor:pointer}
#kc-world button:hover{background:#1d6255}
#kc-world .kc-hint{position:absolute;z-index:3;bottom:18px;left:18px;max-width:min(620px,calc(100% - 36px));padding:10px 14px;border-radius:14px;background:#061923a8;border:1px solid #c9f8e22b;color:#e0f3e9;font-size:.83rem;backdrop-filter:blur(10px)}
#kc-world .kc-status{position:absolute;z-index:3;right:18px;bottom:18px;color:#d9f6e8;background:#061923a8;border-radius:12px;padding:9px 12px;font-size:.75rem}
@media(max-width:650px){#kc-world{height:68vh;min-height:500px}#kc-world .kc-hud{inset:10px;display:block}#kc-world .kc-controls{margin-top:8px;width:max-content;max-width:100%}#kc-world .kc-hint{bottom:56px;left:10px}#kc-world .kc-status{right:10px;bottom:10px}}

#kc-world .kc-fallback-scene{position:absolute;inset:0;overflow:hidden;background:linear-gradient(180deg,#9bcfc3 0%,#d4d7b2 43%,#234d42 44%,#102d2b 100%)}
#kc-world .kc-fb-sun{position:absolute;right:13%;top:9%;width:clamp(90px,18vw,190px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#fff6c4,#f2b66b 52%,transparent 72%)}
#kc-world .kc-fb-mountains{position:absolute;inset:35% -8% 0;background:#52776b;clip-path:polygon(0 34%,16% 2%,30% 29%,48% 0,68% 32%,82% 8%,100% 35%,100% 100%,0 100%)}
#kc-world .kc-fb-island{position:absolute;inset:50% -5% -8%;background:linear-gradient(160deg,#367b72,#123e46 65%,#0a242d);clip-path:polygon(0 18%,18% 0,34% 15%,52% 5%,72% 18%,100% 0,100% 100%,0 100%)}
#kc-world .kc-fb-lake{position:absolute;left:28%;right:18%;bottom:0;height:24%;background:radial-gradient(ellipse at 50% 0%,#65b9ae,#174b4d 72%);border-radius:50% 50% 0 0}
#kc-world .kc-fb-portal{position:absolute;left:50%;top:39%;width:clamp(75px,13vw,140px);height:clamp(115px,21vw,220px);border:9px solid #e8c987;border-bottom-width:5px;border-radius:60% 60% 10% 10%;box-shadow:0 0 28px #fff2bd,inset 0 0 24px #b8f5dc;transform:translateX(-50%);background:#6ad3bd33}
#kc-world .kc-fb-title{position:absolute;left:5%;bottom:5%;color:white;font-size:clamp(22px,4vw,48px);font-weight:700;text-shadow:0 3px 14px #123}
#kc-world .kc-fallback-scene[data-scene="1"]{filter:sepia(.32)}
#kc-world .kc-fallback-scene[data-scene="2"]{filter:hue-rotate(25deg)}
#kc-world .kc-fallback-scene[data-scene="3"]{filter:hue-rotate(70deg) brightness(.7)}
#kc-world .kc-fallback-scene[data-scene="4"]{filter:hue-rotate(-35deg) saturate(1.2)}

</style>
<section aria-labelledby="kc-world-title">
  <p class="eyebrow">KOMAROVA_CORE · ПРОБНАЯ 3D-ЛОКАЦИЯ</p>
  <h1 id="kc-world-title">Живой семейный мир</h1>
  <p>Первая тестовая локация. Здесь пока нет подключения к приватным семейным данным: это безопасная демонстрационная сцена.</p>
  <div id="kc-world">
    <canvas id="kc-canvas" aria-label="Интерактивный трёхмерный остров с лесом, озером и порталом"></canvas>
    <div class="kc-hud">
      <div class="kc-brand"><b>KOMAROVA_CORE / LIVING WORLD</b><span id="kc-scene-name">Изумрудный остров</span></div>
      <div class="kc-controls">
        <button id="kc-pause" type="button">Пауза смены</button>
        <button id="kc-next" type="button">Следующий мир</button>
        <button id="kc-quality" type="button">Графика: авто</button>
      </div>
    </div>
    <div class="kc-hint">Перетаскивайте мышью, чтобы осмотреть остров. Колесо мыши меняет масштаб. На телефоне используйте касание и жесты. Сцена меняется каждые 30 секунд.</div>
    <div class="kc-status" id="kc-status" role="status">Подготовка 3D…</div>
  </div>
</section>
<script type="module">
const canvas=document.getElementById('kc-canvas'),statusEl=document.getElementById('kc-status'),nameEl=document.getElementById('kc-scene-name');
const presets=[
{name:'Изумрудный остров',sky:0x9bcfc3,fog:0x9bcfc3,ground:0x315e45,water:0x2c8e91,sun:0xffe6ad},
{name:'Золотой лес',sky:0xe9b77d,fog:0xe9b77d,ground:0x80613b,water:0x477f83,sun:0xffd18a},
{name:'Голубое озеро',sky:0x8dbbd7,fog:0x8dbbd7,ground:0x426b54,water:0x287da7,sun:0xf8f2d5},
{name:'Сумеречные горы',sky:0x283b65,fog:0x283b65,ground:0x263e43,water:0x254f72,sun:0xd9c4ff},
{name:'Весенний сад',sky:0xa8d8c0,fog:0xa8d8c0,ground:0x4f8154,water:0x4d9b91,sun:0xffe8b6}];
let sceneIndex=0,paused=false,timer=null,renderer,scene,camera,world,quality=1,dragging=false,lastX=0,lastY=0,targetRot=0,zoom=1,THREE;
const setStatus=s=>statusEl.textContent=s;
function applyPreset(){const p=presets[sceneIndex];nameEl.textContent=p.name;if(!scene)return;scene.background=new THREE.Color(p.sky);scene.fog.color.setHex(p.fog);world.getObjectByName('ground').material.color.setHex(p.ground);world.getObjectByName('water').material.color.setHex(p.water);world.getObjectByName('sun').material.color.setHex(p.sun)}
function nextScene(){sceneIndex=(sceneIndex+1)%presets.length;applyPreset()}
function schedule(){clearInterval(timer);if(!paused)timer=setInterval(nextScene,30000)}
document.getElementById('kc-next').addEventListener('click',()=>{nextScene();schedule()});
document.getElementById('kc-pause').addEventListener('click',e=>{paused=!paused;e.currentTarget.textContent=paused?'Продолжить смену':'Пауза смены';schedule()});
function setQuality(q){quality=q;if(renderer){renderer.setPixelRatio(q===0?1.25:q===1?1:.65);renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)}document.getElementById('kc-quality').textContent=['Графика: высокая','Графика: 2 ГБ · оптимальная','Графика: совместимость'][q]}
document.getElementById('kc-quality').addEventListener('click',()=>setQuality((quality+1)%3));
function fallback(){
 setStatus('Совместимый пейзаж · WebGL недоступен');
 canvas.style.display='none';
 const box=document.createElement('div');box.className='kc-fallback-scene';box.setAttribute('role','img');box.setAttribute('aria-label','Облегчённая панорамная сцена семейного мира');
 box.innerHTML='<div class="kc-fb-sun"></div><div class="kc-fb-mountains"></div><div class="kc-fb-island"></div><div class="kc-fb-lake"></div><div class="kc-fb-portal"></div><div class="kc-fb-title">Наш семейный мир</div>';
 document.getElementById('kc-world').appendChild(box);
 let n=0;setInterval(()=>{n=(n+1)%presets.length;nameEl.textContent=presets[n].name;box.dataset.scene=String(n)},30000);
}
try{
 if(!window.WebGLRenderingContext)throw new Error('WebGL отсутствует');
 THREE=await import('https://cdn.jsdelivr.net/npm/three@0.124.0/build/three.module.js');
 renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'low-power',precision:'mediump'});
 renderer.setPixelRatio(1);renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
 renderer.outputEncoding=THREE.sRGBEncoding;
 scene=new THREE.Scene();scene.background=new THREE.Color(presets[0].sky);scene.fog=new THREE.Fog(presets[0].fog,24,70);
 camera=new THREE.PerspectiveCamera(54,canvas.clientWidth/canvas.clientHeight,.1,120);camera.position.set(13,9,19);
 world=new THREE.Group();scene.add(world);
 scene.add(new THREE.HemisphereLight(0xdff8ff,0x354b35,1.55));
 const sunLight=new THREE.DirectionalLight(0xffedc9,1.6);sunLight.position.set(-10,18,8);scene.add(sunLight);
 const ground=new THREE.Mesh(new THREE.CylinderGeometry(12,14,2.2,24),new THREE.MeshLambertMaterial({color:presets[0].ground}));ground.name='ground';ground.position.y=-1.6;world.add(ground);
 const water=new THREE.Mesh(new THREE.CircleGeometry(25,32),new THREE.MeshLambertMaterial({color:presets[0].water,transparent:true,opacity:.88}));water.name='water';water.rotation.x=-Math.PI/2;water.position.y=-2.85;world.add(water);
 const sun=new THREE.Mesh(new THREE.SphereGeometry(1.6,12,8),new THREE.MeshBasicMaterial({color:presets[0].sun}));sun.name='sun';sun.position.set(-14,15,-18);world.add(sun);
 const trunkMat=new THREE.MeshLambertMaterial({color:0x60432d}),leafMats=[0x286347,0x397b53,0x4b8c5a].map(c=>new THREE.MeshLambertMaterial({color:c}));
 for(let i=0;i<18;i++){const a=i*2.399,r=5.5+(i%4)*1.45,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<2.1&&z>2)continue;const h=2.1+(i%3)*.35;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,h,5),trunkMat);trunk.position.set(x,-.3+h/2,z);world.add(trunk);const crown=new THREE.Mesh(new THREE.ConeGeometry(1.05,2.5,5),leafMats[i%3]);crown.position.set(x,h+.35,z);world.add(crown)}
 for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(3.2+i*.45,7+i*.5,5),new THREE.MeshLambertMaterial({color:[0x657d77,0x78918a,0x536e69][i%3]}));m.position.set(-17+i*7,1.2,-19-(i%2)*5);m.rotation.z=.12;world.add(m)}
 const portal=new THREE.Group();portal.position.set(0,1.3,4.2);world.add(portal);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(2.05,.2,8,24),new THREE.MeshLambertMaterial({color:0xd5c08b,emissive:0x286b58}));portal.add(ring);
 const inner=new THREE.Mesh(new THREE.CircleGeometry(1.82,24),new THREE.MeshBasicMaterial({color:0x6ad3bd,transparent:true,opacity:.22,side:THREE.DoubleSide}));portal.add(inner);
 const base=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.9,.45,16),new THREE.MeshLambertMaterial({color:0x9c9b77}));base.position.y=-1.1;portal.add(base);
 applyPreset();schedule();setQuality(1);
 const clock=new THREE.Clock();let lastFrame=0;
 function animate(ms){requestAnimationFrame(animate);if(ms-lastFrame<33)return;lastFrame=ms;const t=clock.getElapsedTime();world.rotation.y+=(targetRot-world.rotation.y)*.035;portal.rotation.y=Math.sin(t*.35)*.12;ring.rotation.z=Math.sin(t*.7)*.025;sun.position.y=15+Math.sin(t*.12)*.6;renderer.render(scene,camera)}
 requestAnimationFrame(animate);
 const resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};window.addEventListener('resize',resize,{passive:true});
 canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!dragging)return;targetRot+=(e.clientX-lastX)*.006;camera.position.y=Math.max(4,Math.min(16,camera.position.y-(e.clientY-lastY)*.025));lastX=e.clientX;lastY=e.clientY});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>canvas.addEventListener(ev,()=>dragging=false));
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.75,Math.min(1.5,zoom+e.deltaY*.001));camera.position.set(13*zoom,camera.position.y,19*zoom);camera.lookAt(0,0,0)},{passive:false});
 camera.lookAt(0,0,0);setStatus('WebGL 1/2 · профиль 2 ГБ · до 30 FPS');
}catch(err){console.warn('KOMAROVA_CORE 3D fallback:',err);fallback()}
</script>
