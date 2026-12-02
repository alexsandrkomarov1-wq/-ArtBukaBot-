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
  const locateButton=root.querySelector("[data-walk-locate]");
  const fromHereLink=root.querySelector("[data-walk-from-here]");
  function select(index){
    selected=index;
    const stop=stops[index];
    title.textContent=stop.title;
    narration.textContent=stop.text;
    mapLink.href="https://www.openstreetmap.org/?mlat="+stop.lat+"&mlon="+stop.lon+"#map=17/"+stop.lat+"/"+stop.lon;
    fromHereLink.hidden=true;
    root.querySelectorAll("[data-walk-stop-card]").forEach((el,i)=>el.setAttribute("aria-current",String(i===index)));
    status.textContent="Остановка "+(index+1)+" из "+stops.length+" · "+stop.title;
  }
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
  locateButton.addEventListener("click",()=>{
    if(!navigator.geolocation){status.textContent="Геолокация не поддерживается этим браузером.";return;}
    locateButton.disabled=true;
    status.textContent="Запрашиваем разрешение на определение местоположения…";
    navigator.geolocation.getCurrentPosition(position=>{
      const stop=stops[selected],lat=position.coords.latitude.toFixed(6),lon=position.coords.longitude.toFixed(6);
      fromHereLink.href="https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route="+lat+","+lon+";"+stop.lat+","+stop.lon;
      fromHereLink.hidden=false;
      locateButton.disabled=false;
      status.textContent="Место определено. Маршрут пешком до «"+stop.title+"» готов. Нажми «Открыть маршрут от меня». Координаты не сохраняются сайтом.";
    },error=>{
      locateButton.disabled=false;
      status.textContent=error.code===1?"Разрешение на геолокацию не выдано. Можно открыть общий маршрут от Дворцовой площади.":"Не удалось определить место. Проверь разрешение и сигнал GPS, затем повтори.";
    },{enableHighAccuracy:false,timeout:12000,maximumAge:60000});
  });
  select(0);
})();