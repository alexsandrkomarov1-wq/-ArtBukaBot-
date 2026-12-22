(() => {
"use strict";
const panel=document.querySelector(".assistant-avatar"),canvas=panel?.querySelector("[data-ira-3d]");
if(!panel||!canvas)return;
const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)return;
const portrait=panel.querySelector(".assistant-fullbody"),overlay=panel.querySelector(".ira-eye-overlay");
const camera={x:-.10,y:.16,zoom:1},pointers=new Map();let drag=null,pinch=0,raf=0,last=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const syncCamera=()=>{canvas.dataset.rotationX=camera.x.toFixed(3);canvas.dataset.rotationY=camera.y.toFixed(3);canvas.dataset.zoom=camera.zoom.toFixed(2);};
const colors={skin:"#e7b69e",skinShade:"#c98e79",hair:"#49333b",hairLight:"#67464a",dress:"#a95f51",dressLight:"#c77e69",dressDark:"#75413e",gold:"#c8a05b",eye:"#46333a",white:"#fff8ef",shoe:"#57414c"};
function sphere(cx,cy,cz,rx,ry,rz,color,detail=8){
 const v=[],f=[];
 for(let j=0;j<=detail;j++){const phi=Math.PI*j/detail;for(let i=0;i<=detail*2;i++){const t=2*Math.PI*i/(detail*2);v.push([cx+rx*Math.sin(phi)*Math.cos(t),cy+ry*Math.cos(phi),cz+rz*Math.sin(phi)*Math.sin(t)]);}}
 for(let j=0;j<detail;j++)for(let i=0;i<detail*2;i++){const a=j*(detail*2+1)+i,b=a+detail*2+1;f.push([a,b,a+1],[a+1,b,b+1]);}
 return {v,f,color};
}
function capsule(a,b,r,color){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz),angle=Math.atan2(dx,dy),mesh=sphere(0,0,0,r,len*.57,r*.88,color,6);mesh.v=mesh.v.map(([x,y,z])=>[a[0]+x*Math.cos(angle)+y*Math.sin(angle)+dx*.0,(a[1]+b[1])/2-x*Math.sin(angle)+y*Math.cos(angle),(a[2]+b[2])/2+z]);return mesh;}
function dress(){
 const v=[],f=[],rings=[[-.62,.36,.25],[-.35,.46,.29],[.15,.42,.26],[.62,.29,.21],[.82,.24,.18]];
 const n=16;for(const [y,rx,rz] of rings)for(let i=0;i<n;i++){const t=2*Math.PI*i/n;v.push([Math.cos(t)*rx,y,Math.sin(t)*rz]);}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=(j+1)*n+i,d=(j+1)*n+(i+1)%n;f.push([a,c,b],[b,c,d]);}
 return {v,f,color:colors.dress};
}
function transform(p,pose){
 let [x,y,z]=p;
 const c=Math.cos,s=Math.sin;
 let a=pose.x,b=pose.y;
 [y,z]=[y*c(a)-z*s(a),y*s(a)+z*c(a)];
 [x,z]=[x*c(b)+z*s(b),-x*s(b)+z*c(b)];
 return [x,y,z];
}
function build(t){
 const sway=Math.sin(t*.0012)*.025,breath=1+Math.sin(t*.0018)*.008,speaking=panel.classList.contains("is-speaking"),listening=panel.classList.contains("is-listening");
 const mouth=speaking ? (0.025+Math.abs(Math.sin(t*.018))*.055) : .012;
 const blinkPhase=t%5100,eyeOpen=(blinkPhase>4680&&blinkPhase<4780) ? .004 : .027;
 const armLift=listening ? .05 : speaking ? Math.sin(t*.009)*.09 : Math.sin(t*.001)*.018;
 const meshes=[];
 meshes.push(sphere(0,1.02,0,.29*breath,.38,.20,colors.skin,8));
 meshes.push(dress());
 meshes.push(capsule([-.16,.72,0],[-.18,-.34,.01],.105,colors.skin));
 meshes.push(capsule([.16,.72,0],[.18,-.34,.01],.105,colors.skin));
 meshes.push(sphere(-.18,-.42,.015,.12,.13,.14,colors.shoe,8),sphere(.18,-.42,.015,.12,.13,.14,colors.shoe,8));
 const shoulders=[[-.30,1.68,0],[.30,1.68,0]],elbows=[[-.48,1.15+armLift,.02],[.48,1.15+armLift,.02]],hands=[[-.42,.82+armLift,.10],[.42,.82+armLift,.10]];
 for(let i=0;i<2;i++){meshes.push(capsule(shoulders[i],elbows[i],.105,colors.skin),capsule(elbows[i],hands[i],.085,colors.skin),sphere(hands[i][0],hands[i][1],hands[i][2],.095,.11,.08,colors.skin,8));}
 meshes.push(sphere(0,1.98+sway,0,.20,.16,.15,colors.skin,8));
 meshes.push(sphere(0,2.38+sway,.015,.39,.48,.32,colors.skin,8));
 meshes.push(sphere(0,2.62+sway,-.015,.405,.30,.34,colors.hair,8));
 meshes.push(sphere(-.32,2.34+sway,.03,.13,.39,.23,colors.hair,8),sphere(.32,2.34+sway,.03,.13,.39,.23,colors.hair,8));
 meshes.push(sphere(-.14,2.62+sway,.27,.22,.13,.12,colors.hairLight,8),sphere(.13,2.65+sway,.27,.22,.12,.12,colors.hair,8));
 meshes.push(sphere(0,2.12+sway,.245,.045,.07,.045,colors.skinShade,8));
 meshes.push(sphere(-.145,2.43+sway,.286,.043,eyeOpen,.018,colors.white,8),sphere(.145,2.43+sway,.286,.043,eyeOpen,.018,colors.white,8));
 meshes.push(sphere(-.145,2.43+sway,.305,.018,Math.min(.022,eyeOpen*.82),.012,colors.eye,8),sphere(.145,2.43+sway,.305,.018,Math.min(.022,eyeOpen*.82),.012,colors.eye,8));
 meshes.push(sphere(-.15,2.50+sway,.292,.065,.018,.014,colors.hair,8),sphere(.15,2.50+sway,.292,.065,.018,.014,colors.hair,8));
 meshes.push(sphere(0,2.31+sway,.318,.025,.04,.025,colors.skinShade,8));
 meshes.push(sphere(0,2.22+sway-mouth*.1,.309,.038,mouth,.018,"#8d4e51",8));
 meshes.push(sphere(-.23,1.68,.005,.12,.12,.13,colors.gold,8),sphere(.23,1.68,.005,.12,.12,.13,colors.gold,8));
 return meshes;
}
function draw(now){
 raf=requestAnimationFrame(draw);if(now-last<70)return;last=now;
 const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 ctx.clearRect(0,0,w,h);
 const pose={x:camera.x,y:camera.y},meshes=build(now),triangles=[];
 for(const mesh of meshes){for(const face of mesh.f){const points=face.map(i=>transform(mesh.v[i],pose));const depth=points.reduce((s,p)=>s+p[2],0)/3;triangles.push({points,depth,color:mesh.color});}}
 triangles.sort((a,b)=>a.depth-b.depth);
 const scale=Math.min(w/2.5,h/3.5)*camera.zoom,cx=w/2,cy=h*.54;
 for(const tri of triangles){ctx.beginPath();tri.points.forEach((p,i)=>{const k=6.5/(6.5+p[2]);const x=cx+p[0]*scale*k,y=cy-p[1]*scale*k;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.closePath();ctx.fillStyle=tri.color;ctx.globalAlpha=.96;ctx.fill();ctx.strokeStyle="rgba(68,43,51,.10)";ctx.lineWidth=.55*dpr;ctx.stroke();}
 ctx.globalAlpha=1;
 if(canvas.dataset.rendered!=="true")canvas.dataset.rendered="true";
}
canvas.addEventListener("pointerdown",e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1)drag={x:e.clientX,y:e.clientY,rx:camera.x,ry:camera.y};if(pointers.size===2){const a=[...pointers.values()];pinch=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);drag=null;}e.preventDefault();});
canvas.addEventListener("pointermove",e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const a=[...pointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pinch>0&&d>0)camera.zoom=clamp(camera.zoom*d/pinch,.65,2.2);pinch=d;}else if(drag){camera.y=clamp(drag.ry+(e.clientX-drag.x)*.009,-Math.PI,Math.PI);camera.x=clamp(drag.rx+(e.clientY-drag.y)*.009,-Math.PI,Math.PI);}syncCamera();e.preventDefault();});
const end=e=>{pointers.delete(e.pointerId);drag=null;pinch=0;};canvas.addEventListener("pointerup",end);canvas.addEventListener("pointercancel",end);canvas.addEventListener("lostpointercapture",end);
canvas.addEventListener("wheel",e=>{e.preventDefault();camera.zoom=clamp(camera.zoom+(e.deltaY<0?.08:-.08),.65,2.2);syncCamera();},{passive:false});
canvas.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")camera.y-=.08;else if(e.key==="ArrowRight")camera.y+=.08;else if(e.key==="ArrowUp")camera.x=clamp(camera.x-.08,-Math.PI,Math.PI);else if(e.key==="ArrowDown")camera.x=clamp(camera.x+.08,-Math.PI,Math.PI);else if(e.key==="Home"){camera.x=-.10;camera.y=.16;camera.zoom=1;}else return;syncCamera();e.preventDefault();});
const resizeObserver=window.ResizeObserver?new ResizeObserver(()=>{}):null;if(resizeObserver)resizeObserver.observe(canvas);
canvas.hidden=true;if(portrait)portrait.hidden=false;if(overlay)overlay.hidden=false;cancelAnimationFrame(raf);
const modelViewer=panel.querySelector("[data-ira-model]");
const modelToggle=panel.querySelector("[data-ira-model-toggle]");
const modelNote=document.querySelector("[data-ira-3d-note]");
if(modelViewer&&modelToggle){
 modelViewer.hidden=true;
 modelToggle.hidden=true;
 const onModelLoad=()=>{
  modelViewer.hidden=true;
  modelToggle.hidden=false;
  modelToggle.textContent="Показать 3D-прототип";
  if(portrait)portrait.hidden=false;
  if(overlay)overlay.hidden=false;
  if(modelNote)modelNote.textContent="Полноразмерный портрет показан по умолчанию. 3D-прототип доступен отдельно по кнопке; это рабочий кандидат, не финальная копия внешности.";
 };
 modelViewer.addEventListener("load",onModelLoad,{once:true});
 if(modelViewer.loaded)onModelLoad();
 modelViewer.addEventListener("error",()=>{
  modelViewer.hidden=true;
  modelToggle.hidden=true;
  if(portrait)portrait.hidden=false;
  if(overlay)overlay.hidden=false;
  if(modelNote)modelNote.textContent="3D-прототип пока не загрузился. Исходный портрет оставлен без изменений.";
 });
 modelToggle.addEventListener("click",()=>{
  const showModel=modelViewer.hidden;
  modelViewer.hidden=!showModel;
  if(portrait)portrait.hidden=showModel;
  if(overlay)overlay.hidden=showModel;
  modelToggle.textContent=showModel?"Вернуться к портрету":"Показать 3D-прототип";
 });
}
const note=panel.querySelector("[data-ira-3d-note]");if(note)note.textContent="Полноразмерный портрет Ирочки остаётся видимым. 3D-прототип загружается отдельно и открывается только по кнопке.";
canvas.setAttribute("aria-label","Объёмная модель Ирочки. Перетаскивайте мышью или пальцем для вращения на 360 градусов. Колесо или щипок меняет масштаб. Клавиши стрелок вращают, Home сбрасывает вид.");
syncCamera();draw(0);
window.addEventListener("pagehide",()=>cancelAnimationFrame(raf),{once:true});
})();