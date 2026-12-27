(() => {"use strict";
const scene=document.getElementById("music-rest-scene"),open=document.getElementById("music-rest-open"),close=document.getElementById("music-rest-close");
if(!scene||!open||!close)return;
const show=()=>{scene.hidden=false;close.focus()},hide=()=>{scene.hidden=true;open.focus()};
open.addEventListener("click",show);close.addEventListener("click",hide);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!scene.hidden)hide()});
})();