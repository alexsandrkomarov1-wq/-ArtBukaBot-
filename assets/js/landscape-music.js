(() => {
 const stage=document.getElementById("landscape-stage");
 if(stage){
  const scenes=[
   ["Горное озеро","https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=75"],
   ["Лесная долина","https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=75"],
   ["Морское побережье","https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1400&q=75"],
   ["Тихие холмы","https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1400&q=75"]
  ];
  const name=document.getElementById("landscape-name"),auto=document.getElementById("landscape-auto"),interval=document.getElementById("landscape-interval");
  let current=0,timer=null;
  function show(n){current=(n+scenes.length)%scenes.length;stage.style.backgroundImage='url("'+scenes[current][1]+'")';name.textContent=scenes[current][0];}
  function schedule(){clearInterval(timer);if(auto.checked)timer=setInterval(()=>show(current+1),Number(interval.value));}
  document.getElementById("landscape-prev").addEventListener("click",()=>show(current-1));
  document.getElementById("landscape-next").addEventListener("click",()=>show(current+1));
  auto.addEventListener("change",schedule);interval.addEventListener("change",schedule);
  // Touch navigation for phones and tablets. Ignore vertical page scrolling.
  let touchStartX=0,touchStartY=0;
  stage.addEventListener("touchstart",event=>{
   if(!event.changedTouches||!event.changedTouches.length)return;
   touchStartX=event.changedTouches[0].clientX;
   touchStartY=event.changedTouches[0].clientY;
  },{passive:true});
  stage.addEventListener("touchend",event=>{
   if(!event.changedTouches||!event.changedTouches.length)return;
   const dx=event.changedTouches[0].clientX-touchStartX;
   const dy=event.changedTouches[0].clientY-touchStartY;
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.35)show(current+(dx<0?1:-1));
  },{passive:true});
  // Stop background rotation while the page is hidden or reduced motion is requested.
  const motion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)");
  document.addEventListener("visibilitychange",()=>{if(document.hidden)clearInterval(timer);else schedule();});
  if(motion&&motion.matches){auto.checked=false;clearInterval(timer);}
  if(navigator.connection&&navigator.connection.saveData){auto.checked=false;clearInterval(timer);}
  const saved=Number(localStorage.getItem("family-landscape-index"));if(Number.isInteger(saved)&&saved>=0&&saved<scenes.length)show(saved);
  const observer=new MutationObserver(()=>localStorage.setItem("family-landscape-index",String(current)));
  observer.observe(stage,{attributes:true,attributeFilter:["style"]});
  show(current);schedule();
 }
 const play=document.getElementById("music-play");
 if(play){
  const volume=document.getElementById("music-volume"),state=document.getElementById("music-state");
  let ctx=null,master=null,timer=null,step=0,active=false;
  const chords=[[220,261.63,329.63],[196,246.94,293.66],[174.61,220,261.63],[196,246.94,311.13]];
  function note(freq,start,duration,gain){
   const osc=ctx.createOscillator(),amp=ctx.createGain();
   osc.type="sine";osc.frequency.value=freq;amp.gain.setValueAtTime(0,start);
   amp.gain.linearRampToValueAtTime(gain,start+.8);amp.gain.setTargetAtTime(.0001,start+duration*.55,.6);
   osc.connect(amp);amp.connect(master);osc.start(start);osc.stop(start+duration);
  }
  function bar(){
   if(!active)return;
   const now=ctx.currentTime,notes=chords[Math.floor(step/4)%chords.length];
   note(notes[0]/2,now,7,.055);
   note(notes[1],now,5,.026);
   note(notes[2],now+.8,4,.018);
   note(notes[0]*2,now+1.6,2.4,.009);
   step++;timer=setTimeout(bar,4200);
  }
  play.addEventListener("click",async()=>{
   if(!active){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio){state.textContent="Браузер не поддерживает аудио";return;}
    ctx=ctx||new Audio();await ctx.resume();master=master||ctx.createGain();master.gain.value=Number(volume.value)/100*.32;master.connect(ctx.destination);
    active=true;play.textContent="Ⅱ Пауза";play.setAttribute("aria-pressed","true");state.textContent="Играет оригинальная мелодия";bar();
   }else{active=false;clearTimeout(timer);if(ctx)await ctx.suspend();play.textContent="▶ Слушать";play.setAttribute("aria-pressed","false");state.textContent="Музыка на паузе";}
  });
  volume.addEventListener("input",()=>{if(master)master.gain.setTargetAtTime(Number(volume.value)/100*.32,ctx.currentTime,.08);});
 }
})();
