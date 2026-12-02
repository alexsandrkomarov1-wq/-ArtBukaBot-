/* Ненавязчивая смена архитектурных панорам. Если фотографий ещё нет,
   остаётся лавандовый градиент; отсутствующие файлы не ломают страницу. */
(() => {
  const root=document.querySelector('.kc-architecture-backdrop');
  if(!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const frames=[...root.querySelectorAll('.kc-architecture-backdrop__frame')];
  if(frames.length<2) return;
  const base=(document.documentElement.dataset.baseurl||'').replace(/\/$/,'');
  const paths=[
    '/assets/cities/spb-arch.jpg',
    '/assets/cities/prague-arch.jpg',
    '/assets/cities/florence-arch.jpg',
    '/assets/cities/paris-arch.jpg'
  ];
  const available=[];
  let pending=paths.length;
  paths.forEach(path=>{
    const url=base+path;
    const probe=new Image();
    probe.onload=()=>{available.push(url);if(!--pending)start();};
    probe.onerror=()=>{if(!--pending)start();};
    probe.src=url;
  });
  function start(){
    if(!available.length) return;
    let index=0,front=0;
    frames[front].style.backgroundImage='url("'+available[0]+'")';
    frames[front].classList.add('is-visible');
    if(available.length===1) return;
    window.setInterval(()=>{
      index=(index+1)%available.length;
      const next=1-front;
      frames[next].style.backgroundImage='url("'+available[index]+'")';
      frames[next].classList.add('is-visible');
      frames[front].classList.remove('is-visible');
      front=next;
    },16000);
  }
})();
