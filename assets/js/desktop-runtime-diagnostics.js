(()=>{
 const target=document.getElementById("assistant-local-runtime");
 if(!target)return;
 const desktop=window.komarovaDesktop;
 if(!desktop||typeof desktop.diagnostics!=="function"){
  target.textContent="Диагностика графического адаптера и локальной модели доступна в Windows Desktop. В браузере и на Android этот системный отчёт не запрашивается.";
  return;
 }
 target.textContent="Проверяю локальную модель и графический адаптер…";
 Promise.resolve().then(()=>desktop.diagnostics()).then(result=>{
  if(!result||result.ok!==true)throw new Error(result?.message||"Диагностика не подтвердила готовность.");
  const devices=(result.gpu?.devices||[]).map(device=>device.deviceString||"GPU без имени").join("; ")||"GPU не обнаружен";
  const model=result.localModel?.available?"LLM работает: "+result.localModel.model:"LLM недоступна: "+(result.localModel?.error||"модель не найдена");
  target.textContent="GPU: "+devices+". "+model+". Ускорение инференса GPU: не подтверждено сервером.";
 }).catch(error=>{target.textContent="Ошибка локальной диагностики: "+(error?.message||String(error));});
})();
