(() => {
  "use strict";
  if (window.KomCoreSystem) return;
  const PROJECT_UID = "KCORE-7F3A6B2E-2026-0001";
  const base = (document.documentElement.dataset.baseurl || "").replace(/\\/+$/, "");
  const normalize = value => {
    let path = String(value || "/");
    if (base && path.startsWith(base)) path = path.slice(base.length) || "/";
    if (!path.startsWith("/")) path = "/" + path;
    if (!path.endsWith("/")) path += "/";
    return path;
  };
  const listeners = new Map();
  let manifest = null;
  let currentModule = { module_id: "unmapped", label: "Раздел не зарегистрирован", path: normalize(location.pathname), parent_id: null };
  const makeId = () => window.crypto && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  function emit(type, source) {
    const event = Object.freeze({event_id:makeId(),project_uid:PROJECT_UID,occurred_at_utc:new Date().toISOString(),module_id:currentModule.module_id,event_type:String(type||"module:event").slice(0,80),source:String(source||currentModule.module_id).slice(0,80)});
    (listeners.get(event.event_type)||[]).forEach(fn=>{try{fn(event)}catch(error){console.error("KOMAROVA_CORE event listener:",error)}});
    (listeners.get("*")||[]).forEach(fn=>{try{fn(event)}catch(error){console.error("KOMAROVA_CORE event listener:",error)}});
    window.dispatchEvent(new CustomEvent("kcore:module-event",{detail:event}));
    return event;
  }
  function on(type,handler){if(typeof handler!=="function")throw new TypeError("KOMAROVA_CORE event handler must be a function");if(!listeners.has(type))listeners.set(type,new Set());listeners.get(type).add(handler);return()=>listeners.get(type)?.delete(handler)}
  const api={projectUid:PROJECT_UID,ready:null,get module(){return currentModule},get registry(){return manifest},emit(type){return emit(type,currentModule.module_id)},on,register(moduleId){const known=manifest?.modules?.find(item=>item.module_id===moduleId);if(!known)throw new Error("Unknown KOMAROVA_CORE module: "+moduleId);return Object.freeze({id:known.module_id,emit:type=>emit(type,known.module_id),on,get module(){return known}})},snapshot(){return {project_uid:PROJECT_UID,module_id:currentModule.module_id,path:normalize(location.pathname),registry_loaded:!!manifest}}};
  window.KomCoreSystem=api;
  api.ready=(async()=>{try{const response=await fetch(base+"/CORE/registries/site_module_registry.json",{cache:"no-store",credentials:"omit"});if(!response.ok)throw new Error("HTTP "+response.status);manifest=await response.json();if(manifest.project_uid!==PROJECT_UID||!Array.isArray(manifest.modules))throw new Error("Invalid site module registry");const path=normalize(location.pathname);currentModule=manifest.modules.find(item=>item.path&&normalize(item.path)===path)||currentModule;document.documentElement.dataset.kcoreModule=currentModule.module_id;document.documentElement.dataset.kcoreRegistry="ready";emit("module:opened","core-module-runtime");return currentModule}catch(error){document.documentElement.dataset.kcoreRegistry="unavailable";emit("module:registry-unavailable","core-module-runtime");console.warn("KOMAROVA_CORE module registry unavailable:",error.message);return currentModule}})();
  window.addEventListener("walks:sync",event=>{const type=event.detail&&event.detail.type;if(typeof type==="string"&&type)emit("walks:"+type,"WalksSyncBus")});
})();