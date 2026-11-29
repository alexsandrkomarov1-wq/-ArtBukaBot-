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
const canvas=document.getElementById('kc-canvas'), statusEl=document.getElementById('kc-status'), nameEl=document.getElementById('kc-scene-name');
const presets=[
 {name:'Изумрудный остров',sky:0x9bcfc3,fog:0x9bcfc3,ground:0x315e45,water:0x2c8e91,sun:0xffe6ad},
 {name:'Золотой лес',sky:0xe9b77d,fog:0xe9b77d,ground:0x80613b,water:0x477f83,sun:0xffd18a},
 {name:'Голубое озеро',sky:0x8dbbd7,fog:0x8dbbd7,ground:0x426b54,water:0x287da7,sun:0xf8f2d5},
 {name:'Сумеречные горы',sky:0x283b65,fog:0x283b65,ground:0x263e43,water:0x254f72,sun:0xd9c4ff},
 {name:'Весенний сад',sky:0xa8d8c0,fog:0xa8d8c0,ground:0x4f8154,water:0x4d9b91,sun:0xffe8b6}
];
let sceneIndex=0, paused=false, timer=null, renderer, scene, camera, world, quality=0, dragging=false, lastX=0,lastY=0, targetRot=0, zoom=1;
function setStatus(s){statusEl.textContent=s}
function applyPreset(){
 const p=presets[sceneIndex]; nameEl.textContent=p.name;
 if(!scene)return;
 scene.background=new THREE.Color(p.sky); scene.fog.color.setHex(p.fog);
 world.getObjectByName('ground').material.color.setHex(p.ground);
 world.getObjectByName('water').material.color.setHex(p.water);
 world.getObjectByName('sun').material.color.setHex(p.sun);
 world.getObjectByName('sun').material.emissive.setHex(p.sun);
}
function nextScene(){sceneIndex=(sceneIndex+1)%presets.length;applyPreset()}
function schedule(){clearInterval(timer);if(!paused)timer=setInterval(nextScene,30000)}
document.getElementById('kc-next').addEventListener('click',()=>{nextScene();schedule()});
document.getElementById('kc-pause').addEventListener('click',e=>{paused=!paused;e.currentTarget.textContent=paused?'Продолжить смену':'Пауза смены';schedule()});
document.getElementById('kc-quality').addEventListener('click',e=>{quality=(quality+1)%3;if(renderer){renderer.setPixelRatio(quality===1?Math.min(devicePixelRatio,1):quality===2?0.7:Math.min(devicePixelRatio,1.35));}e.currentTarget.textContent=['Графика: авто','Графика: средняя','Графика: лёгкая'][quality]});
function fallback(){
 setStatus('WebGL недоступен · облегчённый режим');
 canvas.style.display='none';
 const box=document.createElement('div');box.style.cssText='position:absolute;inset:0;background:linear-gradient(180deg,#8ec9cb 0%,#d4d7b2 42%,#234d42 43%,#102d2b 100%);overflow:hidden';
 box.innerHTML='<div style="position:absolute;width:34vw;height:34vw;min-width:220px;min-height:220px;border-radius:50%;background:radial-gradient(circle,#fff6c4,#f2b66b 45%,transparent 70%);top:7%;right:12%;filter:blur(2px)"></div><div style="position:absolute;inset:38% -10% 0;background:linear-gradient(170deg,#367b72,#123e46 60%,#0a242d);clip-path:polygon(0 22%,18% 0,34% 18%,52% 5%,72% 20%,100% 0,100% 100%,0 100%)"></div><div style="position:absolute;inset:60% 0 0;background:radial-gradient(ellipse at 50% 20%,#65b9ae,#174b4d 70%);opacity:.9"></div><div style="position:absolute;left:48%;top:32%;width:120px;height:180px;border:10px solid #e8c987;border-radius:60% 60% 10% 10%;box-shadow:0 0 30px #fff2bd,inset 0 0 30px #b8f5dc;transform:translateX(-50%)"></div><div style="position:absolute;left:10%;bottom:7%;color:white;font-size:clamp(22px,4vw,48px);font-weight:700;text-shadow:0 3px 14px #123">Семейный мир</div>';
 document.getElementById('kc-world').appendChild(box);
}
try{
 const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.module.js');
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 scene=new THREE.Scene();scene.background=new THREE.Color(presets[0].sky);scene.fog=new THREE.Fog(presets[0].fog,22,75);
 camera=new THREE.PerspectiveCamera(52,canvas.clientWidth/canvas.clientHeight,.1,150);camera.position.set(13,10,19);
 world=new THREE.Group();scene.add(world);
 scene.add(new THREE.HemisphereLight(0xdff8ff,0x354b35,2.0));
 const sunLight=new THREE.DirectionalLight(0xffedc9,2.5);sunLight.position.set(-10,18,8);scene.add(sunLight);
 const ground=new THREE.Mesh(new THREE.CylinderGeometry(13,15,2.5,64),new THREE.MeshStandardMaterial({color:presets[0].ground,roughness:1}));ground.name='ground';ground.position.y=-1.6;world.add(ground);
 const water=new THREE.Mesh(new THREE.CircleGeometry(27,80),new THREE.MeshStandardMaterial({color:presets[0].water,roughness:.27,metalness:.18,transparent:true,opacity:.88}));water.name='water';water.rotation.x=-Math.PI/2;water.position.y=-3.05;world.add(water);
 const sun=new THREE.Mesh(new THREE.SphereGeometry(1.7,24,16),new THREE.MeshStandardMaterial({color:presets[0].sun,emissive:presets[0].sun,emissiveIntensity:.35,roughness:.8}));sun.name='sun';sun.position.set(-14,15,-18);world.add(sun);
 const trunkMat=new THREE.MeshStandardMaterial({color:0x60432d}),leafMats=[0x286347,0x397b53,0x4b8c5a].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
 for(let i=0;i<34;i++){const a=i*2.399,r=5.5+(i%5)*1.25,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<2.1&&z>2)continue;const h=2.2+(i%4)*.35;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.22,h,7),trunkMat);trunk.position.set(x,-.3+h/2,z);world.add(trunk);const crown=new THREE.Mesh(new THREE.ConeGeometry(.95+(i%3)*.18,2.7+(i%3)*.3,7),leafMats[i%3]);crown.position.set(x,h+.5,z);world.add(crown)}
 for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(3.2+i*.45,7+i*.5,5),new THREE.MeshStandardMaterial({color:[0x657d77,0x78918a,0x536e69][i%3],roughness:1}));m.position.set(-17+i*5,1.2,-19-(i%2)*5);m.rotation.z=.12;world.add(m)}
 const portal=new THREE.Group();portal.position.set(0,1.3,4.2);world.add(portal);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(2.05,.22,16,64),new THREE.MeshStandardMaterial({color:0xd5c08b,metalness:.7,roughness:.25,emissive:0x4b9b80,emissiveIntensity:.65}));portal.add(ring);
 const inner=new THREE.Mesh(new THREE.CircleGeometry(1.82,48),new THREE.MeshBasicMaterial({color:0x6ad3bd,transparent:true,opacity:.22,side:THREE.DoubleSide}));portal.add(inner);
 const base=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.9,.45,32),new THREE.MeshStandardMaterial({color:0x9c9b77,roughness:.9}));base.position.y=-1.1;portal.add(base);
 const stars=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({color:0xffffff,size:.12,transparent:true,opacity:.8}));const positions=[];for(let i=0;i<420;i++)positions.push((Math.random()-.5)*100,Math.random()*35+5,(Math.random()-.5)*100);stars.geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));scene.add(stars);
 applyPreset();schedule();
 const clock=new THREE.Clock();
 function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();world.rotation.y+=(targetRot-world.rotation.y)*.035;portal.rotation.y=Math.sin(t*.35)*.12;ring.rotation.z=Math.sin(t*.7)*.025;water.material.opacity=.78+Math.sin(t*1.1)*.06;sun.position.y=15+Math.sin(t*.12)*.6;renderer.render(scene,camera)}
 animate();
 const resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};new ResizeObserver(resize).observe(canvas);
 canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!dragging)return;targetRot+=(e.clientX-lastX)*.006;camera.position.y=Math.max(4,Math.min(18,camera.position.y-(e.clientY-lastY)*.025));lastX=e.clientX;lastY=e.clientY});
 canvas.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('pointercancel',()=>dragging=false);
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.7,Math.min(1.7,zoom+e.deltaY*.001));camera.position.set(13*zoom,camera.position.y,19*zoom);camera.lookAt(0,0,0)},{passive:false});
 camera.lookAt(0,0,0);setStatus('3D активно · WebGL · авто-качество');
}catch(err){console.warn(err);fallback()}
</script>
