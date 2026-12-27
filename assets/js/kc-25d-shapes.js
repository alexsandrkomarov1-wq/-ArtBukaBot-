(() => {
"use strict";
const root=document.querySelector("[data-spatial-studio]");if(!root)return;
const canvas=root.querySelector("[data-spatial-canvas]"),ctx=canvas.getContext("2d",{alpha:true});
const shapeSelect=root.querySelector("[data-spatial-shape]"),status=root.querySelector("[data-spatial-status]"),insert=root.querySelector("[data-spatial-insert]");
const shapes={
 cube:{v:[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],e:[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]],f:[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]},
 pyramid:{v:[[-1,-.8,-1],[1,-.8,-1],[1,-.8,1],[-1,-.8,1],[0,1.25,0]],e:[[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]],f:[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[0,1,2,3]]},
 prism:{v:[[-1,-1,-.8],[1,-1,-.8],[0,1,-.8],[-1,-1,.8],[1,-1,.8],[0,1,.8]],e:[[0,1],[1,2],[2,0],[3,4],[4,5],[5,3],[0,3],[1,4],[2,5]],f:[[0,1,2],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]]}
};
const camera={x:-.38,y:.62,z:0,zoom:1,focal:5.2};let drag=null,pointers=new Map(),pinch=0,frame=0,lastProjection=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rotate(p){let [x,y,z]=p,c=Math.cos(camera.x),s=Math.sin(camera.x);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(camera.y);s=Math.sin(camera.y);[x,z]=[x*c+z*s,-x*s+z*c];c=Math.cos(camera.z);s=Math.sin(camera.z);[x,y]=[x*c-y*s,x*s+y*c];return [x,y,z];}
function validate(mesh,projected){
 if(!mesh||!Array.isArray(mesh.v)||!Array.isArray(mesh.e)||!Array.isArray(mesh.f))throw Error("Геометрия фигуры неполная.");
 if(mesh.v.length<4||mesh.e.length<4||mesh.f.length<4)throw Error("Недостаточно элементов для замкнутой фигуры.");
 for(const edge of mesh.e)if(!Array.isArray(edge)||edge.length!==2||edge.some(i=>!Number.isInteger(i)||i<0||i>=mesh.v.length))throw Error("Нарушена связность рёбер.");
 const declared=new Set(mesh.e.map(edge=>edge.slice().sort((a,b)=>a-b).join(":"))),uses=new Map();
 for(const face of mesh.f){if(!Array.isArray(face)||face.length<3||face.some(i=>!Number.isInteger(i)||i<0||i>=mesh.v.length))throw Error("Нарушена целостность грани.");for(let i=0;i<face.length;i++){const key=[face[i],face[(i+1)%face.length]].sort((a,b)=>a-b).join(":");if(!declared.has(key))throw Error("Грань содержит ребро, отсутствующее в каркасе.");uses.set(key,(uses.get(key)||0)+1);}}
 for(const key of declared)if(uses.get(key)!==2)throw Error("Каркас не замкнут: каждое ребро должно принадлежать двум граням.");
 if(projected.length!==mesh.v.length||projected.some(p=>!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Number.isFinite(p.depth)))throw Error("Проекция содержит некорректные координаты.");
 return true;
}
function project(mesh){const w=canvas.width,h=canvas.height,cx=w/2,cy=h/2,scale=Math.min(w,h)*.245*camera.zoom;const result=mesh.v.map(vertex=>{const [x,y,z]=rotate(vertex),den=camera.focal+z;if(!Number.isFinite(den)||den<1.25)throw Error("Точка вышла за безопасную плоскость камеры.");const k=camera.focal/den;return{x:cx+x*scale*k,y:cy-y*scale*k,depth:z};});validate(mesh,result);return result;}
function resize(){const box=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5),w=Math.max(280,Math.round(box.width*dpr)),h=Math.max(190,Math.round(Math.min(300,Math.max(210,box.width*.52))*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}render();}
function render(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{ctx.clearRect(0,0,canvas.width,canvas.height);const mesh=shapes[shapeSelect.value]||shapes.cube;try{const points=project(mesh);lastProjection=points;mesh.f.map(f=>({f,depth:f.reduce((n,i)=>n+points[i].depth,0)/f.length})).sort((a,b)=>a.depth-b.depth).forEach(({f},index)=>{ctx.beginPath();f.forEach((id,i)=>{const p=points[id];if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);});ctx.closePath();ctx.fillStyle=index%2?"rgba(167,139,194,.13)":"rgba(215,184,120,.20)";ctx.fill();});mesh.e.forEach(([a,b])=>{const p=points[a],q=points[b];ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=(p.depth+q.depth)>0?"#80649c":"#b18c52";ctx.lineWidth=Math.max(1.2,canvas.width/520);ctx.stroke();});points.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2.2,canvas.width/240),0,Math.PI*2);ctx.fillStyle="#66517d";ctx.fill();});status.textContent="Проекция целостна · "+points.length+" вершин · "+mesh.e.length+" рёбер · "+mesh.f.length+" граней";insert.disabled=false;}catch(error){lastProjection=null;insert.disabled=true;status.textContent="Проекция остановлена: "+error.message;}});}
function reset(){camera.x=-.38;camera.y=.62;camera.z=0;camera.zoom=1;render();}
canvas.addEventListener("pointerdown",e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1)drag={x:e.clientX,y:e.clientY,rx:camera.x,ry:camera.y};if(pointers.size===2){const a=[...pointers.values()];pinch=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);drag=null;}e.preventDefault();});
canvas.addEventListener("pointermove",e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const a=[...pointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pinch>0&&d>0)camera.zoom=clamp(camera.zoom*d/pinch,.55,2.4);pinch=d;}else if(drag){camera.y=clamp(drag.ry+(e.clientX-drag.x)*.012,-Math.PI,Math.PI);camera.x=clamp(drag.rx+(e.clientY-drag.y)*.012,-1.35,1.35);}render();e.preventDefault();});
const end=e=>{pointers.delete(e.pointerId);drag=null;pinch=0;};canvas.addEventListener("pointerup",end);canvas.addEventListener("pointercancel",end);canvas.addEventListener("lostpointercapture",end);
canvas.addEventListener("wheel",e=>{e.preventDefault();camera.zoom=clamp(camera.zoom+(e.deltaY<0?.08:-.08),.55,2.4);render();},{passive:false});
canvas.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")camera.y-=.08;else if(e.key==="ArrowRight")camera.y+=.08;else if(e.key==="ArrowUp")camera.x=clamp(camera.x-.08,-1.35,1.35);else if(e.key==="ArrowDown")camera.x=clamp(camera.x+.08,-1.35,1.35);else if(e.key==="Home")reset();else return;e.preventDefault();render();});
shapeSelect.addEventListener("change",render);root.querySelector("[data-spatial-reset]").addEventListener("click",reset);
insert.addEventListener("click",()=>{if(!lastProjection)return;const ok=window.KCIRAART?.insertProjection?.(canvas);status.textContent=ok?"Фигура добавлена на холст. Предыдущий рисунок можно восстановить кнопкой «Отменить».":"Холст ещё не готов.";});
if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas.parentElement);else window.addEventListener("resize",resize);resize();
})();