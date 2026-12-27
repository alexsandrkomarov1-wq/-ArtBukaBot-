(() => {
  "use strict";
  const root=document.querySelector("[data-museum-workspace]");
  if(!root)return;
  const tabs=[...root.querySelectorAll("[data-museum-tab]")];
  const views=[...root.querySelectorAll("[data-museum-view]")];
  tabs.forEach(tab=>tab.addEventListener("click",()=>{
    tabs.forEach(t=>t.setAttribute("aria-selected",String(t===tab)));
    views.forEach(view=>{view.hidden=view.dataset.museumView!==tab.dataset.museumTab;});
  }));
})();