(() => {
  "use strict";
  const root=document.querySelector("[data-walk]");
  if(!root)return;
  const stops=[
    {title:"Дворцовая площадь",text:"Парадный центр Петербурга. Александровская колонна была установлена в честь победы России в войне 1812 года. Перед нами фасад Зимнего дворца, который сегодня входит в комплекс Государственного Эрмитажа.",lat:59.9398,lon:30.3146},
    {title:"Государственный Эрмитаж",text:"Эрмитаж занимает несколько исторических зданий у Невы. Его коллекции охватывают тысячелетия искусства и истории. Даже если сегодня мы гуляем только снаружи, официальный виртуальный тур позволяет пройти по залам и рассмотреть экспозиции.",lat:59.9400,lon:30.3133},
    {title:"Адмиралтейство",text:"Адмиралтейство начиналось как верфь, связанная с созданием российского флота. Золотой кораблик на шпиле стал одним из самых узнаваемых символов города.",lat:59.9375,lon:30.3086},
    {title:"Исаакиевский собор",text:"Исаакиевский собор строился несколько десятилетий и стал одним из крупнейших купольных сооружений Европы. Его колоннада открывает широкие виды на исторический центр.",lat:59.9340,lon:30.3060},
    {title:"Казанский собор",text:"Казанский собор обращён колоннадой к Невскому проспекту. Архитектура здания напоминает римские базилики, а его история тесно связана с духовной и общественной жизнью Петербурга.",lat:59.9343,lon:30.3247},
    {title:"Спас на Крови",text:"Храм Воскресения Христова, известный как Спас на Крови, построен на месте трагического события 1881 года. Его мозаики покрывают огромную часть интерьера и делают храм особенным памятником русского искусства.",lat:59.9400,lon:30.3286}
  ];
  let selected=0;
  const title=root.querySelector("[data-walk-title]");
  const narration=root.querySelector("[data-walk-narration]");
  const status=root.querySelector("[data-walk-status]");
  const mapLink=root.querySelector("[data-walk-map-link]");
  const mapFrame=root.querySelector("[data-walk-map-frame]");
  const mapOpen=root.querySelector("[data-walk-map-open]");
  const base=(document.documentElement.dataset.baseurl||"").replace(/\/$/,"");
  const mapUrl=base+"/walks-module/?embed=1&map=1#wm-map";
  const syncMap=()=>mapFrame?.contentWindow?.postMessage({type:"walk-stop-select",index:selected},location.origin);
  const locateButton=root.querySelector("[data-walk-locate]");
  const fromHereLink=root.querySelector("[data-walk-from-here]");
  const gpsStart=root.querySelector("[data-walk-gps-start]");
  const gpsStop=root.querySelector("[data-walk-gps-stop]");
  let gpsWatchId=null;
  let lastGpsPoint=null;
  const spokenStops=new Set();
  function select(index){
    selected=index;
    const stop=stops[index];
    title.textContent=stop.title;
    narration.textContent=stop.text;
    mapLink.href=mapUrl;
    syncMap();
    fromHereLink.hidden=true;
    root.querySelectorAll("[data-walk-stop-card]").forEach((el,i)=>el.setAttribute("aria-current",String(i===index)));
    status.textContent="Остановка "+(index+1)+" из "+stops.length+" · "+stop.title;
  }
  mapOpen?.addEventListener("click",()=>{mapOpen.hidden=true;mapFrame.hidden=false;if(mapFrame.dataset.loaded!=="true"){mapFrame.dataset.loaded="true";mapFrame.addEventListener("load",syncMap);mapFrame.src=mapUrl;}else syncMap();});
  root.querySelectorAll("[data-walk-select]").forEach(button=>button.addEventListener("click",()=>select(Number(button.dataset.walkSelect))));
  root.querySelector("[data-walk-play]").addEventListener("click",()=>{
    if(!("speechSynthesis" in window)){status.textContent="Системная озвучка недоступна. Прочитай текст остановки на экране.";return;}
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(stops[selected].title+". "+stops[selected].text);
    utterance.lang="ru-RU";
    utterance.onstart=()=>status.textContent="Идёт экскурсионный рассказ…";
    utterance.onend=()=>status.textContent="Рассказ завершён.";
    utterance.onerror=()=>status.textContent="Озвучка недоступна в этом браузере.";
    speechSynthesis.speak(utterance);
  });
  root.querySelector("[data-walk-pause]").addEventListener("click",()=>{
    if("speechSynthesis" in window&&speechSynthesis.speaking){speechSynthesis.pause();status.textContent="Рассказ на паузе.";}
  });
  root.querySelector("[data-walk-stop]").addEventListener("click",()=>{
    if("speechSynthesis" in window)speechSynthesis.cancel();
    status.textContent="Рассказ остановлен.";
  });
  function distanceMeters(lat1,lon1,lat2,lon2){
    const rad=value=>value*Math.PI/180;
    const dLat=rad(lat2-lat1),dLon=rad(lon2-lon1);
    const a=Math.sin(dLat/2)**2+Math.cos(rad(lat1))*Math.cos(rad(lat2))*Math.sin(dLon/2)**2;
    return 6371000*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
  }
  function speakStop(index){
    if(!("speechSynthesis" in window)){status.textContent="Вы рядом с «"+stops[index].title+"». Системная озвучка недоступна, прочитай рассказ на экране.";return;}
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(stops[index].title+". "+stops[index].text);
    utterance.lang="ru-RU";
    utterance.onstart=()=>status.textContent="GPS-экскурсия · рассказ: "+stops[index].title;
    utterance.onend=()=>status.textContent="GPS-экскурсия включена · следующая остановка прозвучит рядом с вами.";
    utterance.onerror=()=>status.textContent="Системная озвучка недоступна. Текст остановки остаётся на экране.";
    speechSynthesis.speak(utterance);
  }
  gpsStart.addEventListener("click",()=>{
    if(!navigator.geolocation){status.textContent="Геолокация не поддерживается этим браузером.";return;}
    if(gpsWatchId!==null)return;
    spokenStops.clear();
    lastGpsPoint=null;
    gpsStart.disabled=true;gpsStop.disabled=false;
    status.textContent="GPS-экскурсия включена. Ожидаем разрешение и местоположение…";
    gpsWatchId=navigator.geolocation.watchPosition(position=>{
      const lat=position.coords.latitude,lon=position.coords.longitude,now=Date.now();
      if(lastGpsPoint){const seconds=(now-lastGpsPoint.time)/1000;const distance=distanceMeters(lat,lon,lastGpsPoint.lat,lastGpsPoint.lon);if(seconds<=0||distance/seconds*3.6>15){status.textContent="GPS-фильтр отклонил скачок координат. Ожидаем устойчивый сигнал.";return;}}
      lastGpsPoint={lat,lon,time:now};
      let nearest=-1,nearestDistance=Infinity;
      stops.forEach((stop,index)=>{
        if(spokenStops.has(index))return;
        const distance=distanceMeters(lat,lon,stop.lat,stop.lon);
        if(distance<nearestDistance){nearestDistance=distance;nearest=index;}
      });
      if(nearest>=0&&nearestDistance<=85){
        spokenStops.add(nearest);select(nearest);speakStop(nearest);
      }else if(nearest>=0){
        status.textContent="GPS-экскурсия включена · ближайшая остановка: "+stops[nearest].title+" · примерно "+Math.round(nearestDistance)+" м.";
      }else{
        status.textContent="Все остановки этой экскурсии пройдены.";
        gpsStop.click();
      }
    },error=>{
      gpsStop.click();
      status.textContent=error.code===1?"Доступ к геолокации не разрешён. Можно пользоваться ручным выбором остановок и общим маршрутом.":"Не удалось получить GPS. Проверь разрешение и сигнал устройства.";
    },{enableHighAccuracy:false,maximumAge:15000,timeout:20000});
  });
  gpsStop.addEventListener("click",()=>{
    if(gpsWatchId!==null){navigator.geolocation.clearWatch(gpsWatchId);gpsWatchId=null;}
    gpsStart.disabled=false;gpsStop.disabled=true;
    if("speechSynthesis" in window)speechSynthesis.cancel();
    status.textContent="GPS-прогулка остановлена. Местоположение больше не отслеживается.";
  });
  locateButton.addEventListener("click",()=>{
    if(!navigator.geolocation){status.textContent="Геолокация не поддерживается этим браузером.";return;}
    locateButton.disabled=true;
    status.textContent="Запрашиваем разрешение на определение местоположения…";
    navigator.geolocation.getCurrentPosition(position=>{
      const stop=stops[selected];
      fromHereLink.href=mapUrl;
      fromHereLink.hidden=false;
      locateButton.disabled=false;
      status.textContent="Место определено локально. Персональная геопозиция не добавляется во внешнюю ссылку. Открой встроенный гид для карты.";
    },error=>{
      locateButton.disabled=false;
      status.textContent=error.code===1?"Разрешение на геолокацию не выдано. Можно открыть общий маршрут от Дворцовой площади.":"Не удалось определить место. Проверь разрешение и сигнал GPS, затем повтори.";
    },{enableHighAccuracy:false,timeout:12000,maximumAge:60000});
  });
  select(0);
})();