(() => {
"use strict";
const root=document.getElementById("kc-cartography");
if(!root||root.dataset.ready==="1")return;
root.dataset.ready="1";
const tabs=Array.from(root.querySelectorAll("[data-map-tab]"));
const panels=Array.from(root.querySelectorAll("[data-map-panel]"));
const cities={
beijing:{name:"Пекин",center:[116.4074,39.9042],zoom:12},
venice:{name:"Венеция",center:[12.3155,45.4408],zoom:13},
moscow:{name:"Москва",center:[37.6173,55.7558],zoom:11},
spb:{name:"Санкт-Петербург",center:[30.3146,59.9398],zoom:12},
vladivostok:{name:"Владивосток",center:[131.8855,43.1155],zoom:12},
tbilisi:{name:"Тбилиси",center:[44.8271,41.7151],zoom:12}
};
const state={active:"earth",earth:null,earthSpin:false,earthFrame:0,city:null,cityPitch:45,sky:null};
const setStatus=(id,message)=>{const node=document.getElementById(id);if(node)node.textContent=message;};
const loadCss=url=>new Promise((resolve,reject)=>{if(document.querySelector('link[href="'+url+'"]')){resolve();return;}const link=document.createElement("link");link.rel="stylesheet";link.href=url;link.onload=resolve;link.onerror=()=>reject(new Error("Не удалось загрузить CSS: "+url));document.head.append(link);});
const loadScript=(url,globalName)=>new Promise((resolve,reject)=>{if(globalName&&window[globalName]){resolve(window[globalName]);return;}const existing=document.querySelector('script[src="'+url+'"]');if(existing){existing.addEventListener("load",()=>resolve(globalName?window[globalName]:true),{once:true});existing.addEventListener("error",()=>reject(new Error("Не удалось загрузить библиотеку")),{once:true});return;}const node=document.createElement("script");node.src=url;node.async=true;node.onload=()=>resolve(globalName?window[globalName]:true);node.onerror=()=>reject(new Error("Не удалось загрузить библиотеку: "+url));document.head.append(node);});
function selectWindow(name){
state.active=name;
tabs.forEach(tab=>{const active=tab.dataset.mapTab===name;tab.setAttribute("aria-pressed",String(active));tab.setAttribute("aria-selected",String(active));});
panels.forEach(panel=>{const active=panel.dataset.mapPanel===name;panel.classList.toggle("is-active",active);panel.hidden=!active;});
if(name==="earth")initEarth();
if(name==="cities")initCities();
if(name==="sky")initSky();
if(name==="cities"&&state.city)requestAnimationFrame(()=>state.city.resize());
}
tabs.forEach(tab=>tab.addEventListener("click",()=>selectWindow(tab.dataset.mapTab)));
async function initEarth(){
if(state.earth||root.dataset.earthLoading==="1")return;
root.dataset.earthLoading="1";
const statusId="kc-earth-status";
try{
const base="https://cesium.com/downloads/cesiumjs/releases/1.125/Build/Cesium/";
window.CESIUM_BASE_URL=base;
await loadCss(base+"Widgets/widgets.css");
const Cesium=await loadScript(base+"Cesium.js","Cesium");
const imagery=new Cesium.UrlTemplateImageryProvider({url:"https://tile.openstreetmap.org/{z}/{x}/{y}.png",credit:"© OpenStreetMap contributors"});
const viewer=new Cesium.Viewer("kc-earth-globe",{baseLayer:new Cesium.ImageryLayer(imagery),baseLayerPicker:false,geocoder:false,homeButton:false,sceneModePicker:false,navigationHelpButton:false,animation:false,timeline:false,fullscreenButton:false,infoBox:false,selectionIndicator:false,shouldAnimate:false});
viewer.scene.globe.enableLighting=true;
viewer.scene.screenSpaceCameraController.enableTilt=true;
viewer.camera.setView({destination:Cesium.Cartesian3.fromDegrees(25,28,23000000)});
state.earth=viewer;
root.querySelector("[data-earth-spin]").addEventListener("click",event=>{state.earthSpin=!state.earthSpin;event.currentTarget.setAttribute("aria-pressed",String(state.earthSpin));event.currentTarget.textContent=state.earthSpin?"Остановить вращение":"Включить вращение";if(state.earthSpin)spinEarth();else cancelAnimationFrame(state.earthFrame);});
root.querySelector("[data-earth-home]").addEventListener("click",()=>viewer.camera.flyTo({destination:Cesium.Cartesian3.fromDegrees(25,28,23000000),duration:1.2}));
setStatus(statusId,"CesiumJS 1.125 работает · глобус и слой OpenStreetMap загружены · цифровой рельеф не подключён.");
}catch(error){console.error("Earth globe initialization failed",error);setStatus(statusId,"Глобус не загрузился: "+error.message+". Доступна облегчённая карта путешествий по ссылке ниже.");}
finally{root.dataset.earthLoading="0";}
}
function spinEarth(){
if(!state.earthSpin||!state.earth||document.hidden)return;
state.earth.camera.rotate(window.Cesium.Cartesian3.UNIT_Z,0.00012);
state.earthFrame=requestAnimationFrame(spinEarth);
}
async function initCities(){
if(state.city||root.dataset.cityLoading==="1")return;
root.dataset.cityLoading="1";
try{
await loadCss("https://unpkg.com/maplibre-gl@5.6.1/dist/maplibre-gl.css");
const maplibregl=await loadScript("https://unpkg.com/maplibre-gl@5.6.1/dist/maplibre-gl.js","maplibregl");
const initial=cities.spb;
const map=new maplibregl.Map({container:"kc-city-map",style:"https://tiles.openfreemap.org/styles/liberty",center:initial.center,zoom:initial.zoom,pitch:state.cityPitch,bearing:-12,attributionControl:true,antialias:false,maxPitch:70});
map.addControl(new maplibregl.NavigationControl({visualizePitch:true}),"top-right");
map.on("load",()=>{setStatus("kc-city-status","MapLibre GL JS работает · "+initial.name+" · векторный стиль OpenFreeMap загружен.");const style=map.getStyle();const hasBuildings=(style.layers||[]).some(layer=>layer.type==="fill-extrusion");const building=(style.layers||[]).find(layer=>layer["source-layer"]==="building"&&layer.source);if(!hasBuildings&&building){try{map.addLayer({id:"kc-cartography-3d-buildings",source:building.source,"source-layer":building["source-layer"],type:"fill-extrusion",minzoom:14,paint:{"fill-extrusion-color":"#b9a8c9","fill-extrusion-height":["coalesce",["get","render_height"],["get","height"],8],"fill-extrusion-base":["coalesce",["get","render_min_height"],["get","min_height"],0],"fill-extrusion-opacity":0.82}}); }catch(error){console.warn("3D building layer unavailable",error);}}});
map.on("error",event=>{const message=event&&event.error&&event.error.message?event.error.message:"ошибка загрузки слоя";setStatus("kc-city-status","Карта сообщает: "+message+". Проверьте подключение или откройте резервную карту.");});
state.city=map;
root.querySelector("#kc-city-select").addEventListener("change",event=>{const selected=cities[event.target.value];if(!selected)return;map.flyTo({center:selected.center,zoom:selected.zoom,pitch:state.cityPitch,duration:1100});setStatus("kc-city-status",selected.name+" · перемещение к выбранному городу.");});
root.querySelectorAll("[data-city-view]").forEach(button=>button.addEventListener("click",()=>{state.cityPitch=button.dataset.cityView==="3d"?62:38;root.querySelectorAll("[data-city-view]").forEach(item=>item.setAttribute("aria-pressed",String(item===button)));map.easeTo({pitch:state.cityPitch,duration:650});}));
map.resize();
}catch(error){console.error("City map initialization failed",error);setStatus("kc-city-status","Карта городов не загрузилась: "+error.message+". Доступна резервная карта мест и маршрутов по ссылке ниже.");}
finally{root.dataset.cityLoading="0";}
}
async function initSky(){
if(state.sky||root.dataset.skyLoading==="1")return;
root.dataset.skyLoading="1";
try{
const THREE=await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
const canvas=document.getElementById("kc-sky-canvas");
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:"low-power"});
const low=(navigator.deviceMemory||4)<=2||(navigator.hardwareConcurrency||4)<=4||(navigator.connection&&navigator.connection.saveData);
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,low?0.65:1));
const scene=new THREE.Scene();scene.background=new THREE.Color(0x050b1b);
const camera=new THREE.PerspectiveCamera(68,1,0.1,100);camera.position.set(0,0,0);camera.lookAt(0,0,-1);
const sphere=new THREE.Group();scene.add(sphere);
const starData=[
["Дубхе",11.062,61.75],["Мерак",11.030,56.38],["Фекда",11.897,53.69],["Мегрец",12.257,57.03],["Алиот",12.900,55.96],["Мицар",13.399,54.93],["Алькаид",13.792,49.31],
["Бетельгейзе",5.919,7.41],["Беллатрикс",5.419,6.35],["Минтака",5.533,-0.30],["Альнилам",5.603,-1.20],["Альнитак",5.679,-1.94],["Ригель",5.242,-8.20],["Саиф",5.796,-9.67],
["Шедар",0.675,56.54],["Каф",0.153,59.15],["Нави",0.945,60.72],["Рухба",1.430,60.24],["Сегин",1.907,63.67]
];
const position=(ra,dec)=>{const a=ra*Math.PI/12,d=dec*Math.PI/180,r=38;return new THREE.Vector3(r*Math.cos(d)*Math.sin(a),r*Math.sin(d),-r*Math.cos(d)*Math.cos(a));};
const byName={};const points=[];
starData.forEach(star=>{const p=position(star[1],star[2]);byName[star[0]]=p;points.push(p.x,p.y,p.z);});
const starGeometry=new THREE.BufferGeometry();starGeometry.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
sphere.add(new THREE.Points(starGeometry,new THREE.PointsMaterial({color:0xffffff,size:0.23,sizeAttenuation:true})));
const constellations=[["Большая Медведица",["Дубхе","Мерак","Фекда","Мегрец","Дубхе","Мегрец","Алиот","Мицар","Алькаид"]],["Орион",["Бетельгейзе","Беллатрикс","Минтака","Альнилам","Альнитак","Минтака","Ригель","Саиф","Альнитак"]],["Кассиопея",["Каф","Шедар","Нави","Рухба","Сегин"]]];
const linePositions=[];constellationLoop:for(const constellation of constellations){const names=constellation[1];for(let i=0;i<names.length-1;i++){const a=byName[names[i]],b=byName[names[i+1]];linePositions.push(a.x,a.y,a.z,b.x,b.y,b.z);}}
const lineGeometry=new THREE.BufferGeometry();lineGeometry.setAttribute("position",new THREE.Float32BufferAttribute(linePositions,3));
sphere.add(new THREE.LineSegments(lineGeometry,new THREE.LineBasicMaterial({color:0x7ea7d8,transparent:true,opacity:0.68})));
const backgroundPositions=[];let seed=74191;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};for(let i=0;i<(low?260:620);i++){const p=position(random()*24,random()*180-90);p.multiplyScalar(1.04+random()*0.18);backgroundPositions.push(p.x,p.y,p.z);}
const backgroundGeometry=new THREE.BufferGeometry();backgroundGeometry.setAttribute("position",new THREE.Float32BufferAttribute(backgroundPositions,3));
sphere.add(new THREE.Points(backgroundGeometry,new THREE.PointsMaterial({color:0xb8c9e8,size:0.075,transparent:true,opacity:0.78})));
const resize=()=>{const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);};
if("ResizeObserver"in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener("resize",resize);
let dragging=false,lastX=0,lastY=0,paused=window.matchMedia("(prefers-reduced-motion: reduce)").matches,frame=0;
canvas.addEventListener("pointerdown",event=>{dragging=true;lastX=event.clientX;lastY=event.clientY;canvas.setPointerCapture(event.pointerId);});
canvas.addEventListener("pointermove",event=>{if(!dragging)return;sphere.rotation.y+=(event.clientX-lastX)*0.004;sphere.rotation.x=Math.max(-1.2,Math.min(1.2,sphere.rotation.x+(event.clientY-lastY)*0.004));lastX=event.clientX;lastY=event.clientY;renderer.render(scene,camera);});
["pointerup","pointercancel","lostpointercapture"].forEach(name=>canvas.addEventListener(name,()=>{dragging=false;}));
canvas.addEventListener("wheel",event=>{event.preventDefault();camera.fov=Math.max(38,Math.min(82,camera.fov+event.deltaY*0.025));camera.updateProjectionMatrix();renderer.render(scene,camera);},{passive:false});
const spinButton=root.querySelector("[data-sky-spin]");
spinButton.setAttribute("aria-pressed",String(!paused));spinButton.textContent=paused?"Включить вращение":"Остановить вращение";
spinButton.addEventListener("click",()=>{paused=!paused;spinButton.setAttribute("aria-pressed",String(!paused));spinButton.textContent=paused?"Включить вращение":"Остановить вращение";if(!paused)animate();else cancelAnimationFrame(frame);});
root.querySelector("[data-sky-home]").addEventListener("click",()=>{sphere.rotation.set(0,0,0);camera.fov=68;camera.updateProjectionMatrix();renderer.render(scene,camera);});
const animate=()=>{if(paused||document.hidden)return;frame=requestAnimationFrame(animate);sphere.rotation.y+=0.00025;renderer.render(scene,camera);};
state.sky={renderer,scene,camera,resize,animate};
resize();renderer.render(scene,camera);if(!paused)animate();
setStatus("kc-sky-status","Three.js работает · яркие звёзды и схемы созвездий показаны на небесной сфере. Точный горизонтальный вид по времени и месту пока не рассчитывается.");
}catch(error){console.error("Sky map initialization failed",error);setStatus("kc-sky-status","3D-небо не загрузилось: "+error.message+". Откройте резервную учебную обсерваторию по ссылке ниже.");}
finally{root.dataset.skyLoading="0";}
}
document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(state.earthFrame);if(state.sky)cancelAnimationFrame(state.sky.frame);}else{if(state.earthSpin&&state.active==="earth")spinEarth();if(state.sky&&state.active==="sky")state.sky.animate();}});
selectWindow("earth");
})();