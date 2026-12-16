(() => {
  "use strict";
  if (window.KomCoreSystem) return;
  const PROJECT_UID = "KCORE-7F3A6B2E-2026-0001";
  const base = (document.documentElement.dataset.baseurl || "").replace(/\/+$/, "");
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
  let ledgerDbPromise = null;
  function openTransferLedger() {
    if (!("indexedDB" in window)) return Promise.reject(new Error("IndexedDB is unavailable"));
    if (!ledgerDbPromise) ledgerDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open("kcore-network-transfer-ledger", 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("transfers")) {
          const store = db.createObjectStore("transfers", { keyPath: "record_id" });
          store.createIndex("occurred_at_utc", "occurred_at_utc");
          store.createIndex("transfer_id", "transfer_id");
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Cannot open network transfer ledger"));
    });
    return ledgerDbPromise;
  }
  async function recordTransfer(data) {
    const record = {
      record_id: makeId(),
      project_uid: PROJECT_UID,
      transfer_id: String(data.transfer_id || makeId()),
      module_id: currentModule.module_id,
      occurred_at_utc: new Date().toISOString(),
      direction: data.direction === "download" ? "download" : "upload",
      provider: String(data.provider || "unknown").slice(0, 80),
      channel: ["wifi", "cellular", "ethernet"].includes(data.channel) ? data.channel : "unknown",
      channel_source: ["owner_selected", "browser_reported"].includes(data.channel_source) ? data.channel_source : "unknown",
      effective_type: data.effective_type ? String(data.effective_type).slice(0, 20) : null,
      save_data: Boolean(data.save_data),
      bytes_attempted: Math.max(0, Number(data.bytes_attempted) || 0),
      bytes_confirmed: Math.max(0, Number(data.bytes_confirmed) || 0),
      bytes_retried: Math.max(0, Number(data.bytes_retried) || 0),
      started_at_utc: String(data.started_at_utc || ""),
      ended_at_utc: String(data.ended_at_utc || new Date().toISOString()),
      status: String(data.status || "unknown").slice(0, 48),
      source: String(data.source || "core-module-runtime").slice(0, 100),
      evidence: "client chunk accounting and provider range acknowledgements",
      confidence: "CLIENT_AND_PROVIDER_ACK"
    };
    if (!Number.isSafeInteger(record.bytes_attempted) || !Number.isSafeInteger(record.bytes_confirmed) || !Number.isSafeInteger(record.bytes_retried)) {
      throw new Error("Invalid network transfer byte counters");
    }
    const db = await openTransferLedger();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("transfers", "readwrite");
      tx.objectStore("transfers").add(record);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error("Cannot write network transfer record"));
      tx.onabort = () => reject(tx.error || new Error("Network transfer ledger write aborted"));
    });
    emit("network:transfer-recorded", "core-network-transfer-ledger");
    return record;
  }
  async function listTransfers(limit = 100) {
    const db = await openTransferLedger();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("transfers", "readonly");
      const request = tx.objectStore("transfers").getAll();
      request.onsuccess = () => resolve(request.result.sort((a, b) => b.occurred_at_utc.localeCompare(a.occurred_at_utc)).slice(0, Math.max(1, Math.min(1000, Number(limit) || 100))));
      request.onerror = () => reject(request.error || new Error("Cannot read network transfer ledger"));
    });
  }
  const api={projectUid:PROJECT_UID,ready:null,recordTransfer,listTransfers,get module(){return currentModule},get registry(){return manifest},emit(type){return emit(type,currentModule.module_id)},on,register(moduleId){const known=manifest?.modules?.find(item=>item.module_id===moduleId);if(!known)throw new Error("Unknown KOMAROVA_CORE module: "+moduleId);return Object.freeze({id:known.module_id,emit:type=>emit(type,known.module_id),on,get module(){return known}})},snapshot(){return {project_uid:PROJECT_UID,module_id:currentModule.module_id,path:normalize(location.pathname),registry_loaded:!!manifest}}};
  window.KomCoreSystem=api;
  api.ready=(async()=>{try{const response=await fetch(base+"/CORE/registries/site_module_registry.json",{cache:"no-store",credentials:"omit"});if(!response.ok)throw new Error("HTTP "+response.status);manifest=await response.json();if(manifest.project_uid!==PROJECT_UID||!Array.isArray(manifest.modules))throw new Error("Invalid site module registry");const path=normalize(location.pathname);currentModule=manifest.modules.find(item=>item.path&&normalize(item.path)===path)||currentModule;document.documentElement.dataset.kcoreModule=currentModule.module_id;document.documentElement.dataset.kcoreRegistry="ready";emit("module:opened","core-module-runtime");return currentModule}catch(error){document.documentElement.dataset.kcoreRegistry="unavailable";emit("module:registry-unavailable","core-module-runtime");console.warn("KOMAROVA_CORE module registry unavailable:",error.message);return currentModule}})();
  window.addEventListener("walks:sync",event=>{const type=event.detail&&event.detail.type;if(typeof type==="string"&&type)emit("walks:"+type,"WalksSyncBus")});
})();