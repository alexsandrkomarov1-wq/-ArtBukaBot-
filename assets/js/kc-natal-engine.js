(function(root,factory){
  "use strict";
  const astronomy=typeof module!=="undefined"&&module.exports?require("./vendor/astronomy.browser.min.js"):root.Astronomy;
  const api=factory(astronomy);
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.KCNatalEngine=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(Astronomy){
  "use strict";
  if(!Astronomy)throw new Error("Astronomy Engine не загружен. Проверь локальный файл эфемерид.");
  const RAD=Math.PI/180,DEG=180/Math.PI;
  const SIGNS=["Овен","Телец","Близнецы","Рак","Лев","Дева","Весы","Скорпион","Стрелец","Козерог","Водолей","Рыбы"];
  const CITIES=[
    ["Амстердам","Нидерланды",52.3676,4.9041,"Europe/Amsterdam"],
    ["Роттердам","Нидерланды",51.9244,4.4777,"Europe/Amsterdam"],
    ["Гаага","Нидерланды",52.0705,4.3007,"Europe/Amsterdam"],
    ["Утрехт","Нидерланды",52.0907,5.1214,"Europe/Amsterdam"],
    ["Эйндховен","Нидерланды",51.4416,5.4697,"Europe/Amsterdam"],
    ["Москва","Россия",55.7558,37.6173,"Europe/Moscow"],
    ["Санкт-Петербург","Россия",59.9311,30.3609,"Europe/Moscow"],
    ["Казань","Россия",55.7961,49.1064,"Europe/Moscow"],
    ["Екатеринбург","Россия",56.8389,60.6057,"Asia/Yekaterinburg"],
    ["Новосибирск","Россия",55.0084,82.9357,"Asia/Novosibirsk"],
    ["Владивосток","Россия",43.1155,131.8855,"Asia/Vladivostok"],
    ["Калининград","Россия",54.7104,20.4522,"Europe/Kaliningrad"],
    ["Сочи","Россия",43.6028,39.7342,"Europe/Moscow"],
    ["Пекин","Китай",39.9042,116.4074,"Asia/Shanghai"],
    ["Шанхай","Китай",31.2304,121.4737,"Asia/Shanghai"],
    ["Гуанчжоу","Китай",23.1291,113.2644,"Asia/Shanghai"],
    ["Шэньчжэнь","Китай",22.5431,114.0579,"Asia/Shanghai"],
    ["Чэнду","Китай",30.5728,104.0668,"Asia/Shanghai"],
    ["Гонконг","Китай · САР Гонконг",22.3193,114.1694,"Asia/Hong_Kong"],
    ["Рим","Италия",41.9028,12.4964,"Europe/Rome"],
    ["Милан","Италия",45.4642,9.19,"Europe/Rome"],
    ["Венеция","Италия",45.4408,12.3155,"Europe/Rome"],
    ["Неаполь","Италия",40.8518,14.2681,"Europe/Rome"],
    ["Флоренция","Италия",43.7696,11.2558,"Europe/Rome"],
    ["Нью-Йорк","США",40.7128,-74.006,"America/New_York"],
    ["Вашингтон","США",38.9072,-77.0369,"America/New_York"],
    ["Чикаго","США",41.8781,-87.6298,"America/Chicago"],
    ["Лос-Анджелес","США",34.0522,-118.2437,"America/Los_Angeles"],
    ["Сан-Франциско","США",37.7749,-122.4194,"America/Los_Angeles"],
    ["Майами","США",25.7617,-80.1918,"America/New_York"],
    ["Анкоридж","США",61.2181,-149.9003,"America/Anchorage"],
    ["Гонолулу","США",21.3099,-157.8581,"Pacific/Honolulu"],
    ["Минск","Беларусь",53.9006,27.559,"Europe/Minsk"],
    ["Киев","Украина",50.4501,30.5234,"Europe/Kyiv"],
    ["Берлин","Германия",52.52,13.405,"Europe/Berlin"],
    ["Париж","Франция",48.8566,2.3522,"Europe/Paris"],
    ["Лондон","Великобритания",51.5072,-0.1276,"Europe/London"],
    ["Мадрид","Испания",40.4168,-3.7038,"Europe/Madrid"],
    ["Варшава","Польша",52.2297,21.0122,"Europe/Warsaw"],
    ["Прага","Чехия",50.0755,14.4378,"Europe/Prague"],
    ["Стамбул","Турция",41.0082,28.9784,"Europe/Istanbul"],
    ["Торонто","Канада",43.6532,-79.3832,"America/Toronto"],
    ["Токио","Япония",35.6762,139.6503,"Asia/Tokyo"],
    ["Сеул","Южная Корея",37.5665,126.978,"Asia/Seoul"],
    ["Дели","Индия",28.6139,77.209,"Asia/Kolkata"],
    ["Дубай","ОАЭ",25.2048,55.2708,"Asia/Dubai"],
    ["Тель-Авив","Израиль",32.0853,34.7818,"Asia/Jerusalem"],
    ["Алматы","Казахстан",43.2389,76.8897,"Asia/Almaty"],
    ["Астана","Казахстан",51.1694,71.4491,"Asia/Almaty"],
    ["Сингапур","Сингапур",1.3521,103.8198,"Asia/Singapore"],
    ["Бангкок","Таиланд",13.7563,100.5018,"Asia/Bangkok"],
    ["Сидней","Австралия",-33.8688,151.2093,"Australia/Sydney"],
    ["Каир","Египет",30.0444,31.2357,"Africa/Cairo"],
    ["Рейкьявик","Исландия",64.1466,-21.9426,"Atlantic/Reykjavik"],
    ["Стокгольм","Швеция",59.3293,18.0686,"Europe/Stockholm"],
    ["Осло","Норвегия",59.9139,10.7522,"Europe/Oslo"],
    ["Хельсинки","Финляндия",60.1699,24.9384,"Europe/Helsinki"],
    ["Цюрих","Швейцария",47.3769,8.5417,"Europe/Zurich"],
    ["Сан-Паулу","Бразилия",-23.5505,-46.6333,"America/Sao_Paulo"],
    ["Буэнос-Айрес","Аргентина",-34.6037,-58.3816,"America/Argentina/Buenos_Aires"],
    ["Мехико","Мексика",19.4326,-99.1332,"America/Mexico_City"],
    ["Кейптаун","ЮАР",-33.9249,18.4241,"Africa/Johannesburg"]
  ];

  const BODIES=[
    ["Солнце",Astronomy.Body.Sun],["Луна",Astronomy.Body.Moon],["Меркурий",Astronomy.Body.Mercury],["Венера",Astronomy.Body.Venus],["Марс",Astronomy.Body.Mars],
    ["Юпитер",Astronomy.Body.Jupiter],["Сатурн",Astronomy.Body.Saturn],["Уран",Astronomy.Body.Uranus],["Нептун",Astronomy.Body.Neptune],["Плутон",Astronomy.Body.Pluto]
  ];
  function norm(v){return ((v%360)+360)%360;}
  function rad(v){return v*RAD;}
  function deg(v){return v*DEG;}
  function jd(date){return date.getTime()/86400000+2440587.5;}
  function zoneOffset(date,zone){
    const parts=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(date);
    const p={};parts.forEach(x=>{if(x.type!=="literal")p[x.type]=Number(x.value);});
    return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-date.getTime())/60000);
  }
  function wallTimeToUtc(dateText,timeText,zone){
    if(!zone)throw new Error("Укажи часовой пояс места рождения.");
    const d=String(dateText||"").split("-").map(Number),t=String(timeText||"").split(":").map(Number);
    if(d.length!==3||t.length!==2||!/^\\d{4}-\\d{2}-\\d{2}$/.test(dateText)||!/^\\d{2}:\\d{2}$/.test(timeText))throw new Error("Проверь дату и время рождения.");
    const [year,month,day]=d,[hour,minute]=t;
    const wall=Date.UTC(year,month-1,day,hour,minute,0);
    const normalized=new Date(wall);
    if(normalized.getUTCFullYear()!==year||normalized.getUTCMonth()+1!==month||normalized.getUTCDate()!==day||hour>23||minute>59)throw new Error("Дата или местное время рождения указаны некорректно.");
    let formatter;
    try{formatter=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});}
    catch(e){throw new Error("Неизвестный часовой пояс IANA: "+zone+". Проверь написание, например Europe/Amsterdam.");}
    const matches=[];
    const offsets=new Set();
    for(let delta=-36;delta<=36;delta+=6){
      const probe=new Date(wall+delta*3600000);
      offsets.add(zoneOffset(probe,zone));
    }
    offsets.forEach(offset=>{
      const candidate=new Date(wall-offset*60000),parts=formatter.formatToParts(candidate),check={};
      parts.forEach(x=>{if(x.type!=="literal")check[x.type]=Number(x.value);});
      if(check.year===year&&check.month===month&&check.day===day&&check.hour===hour&&check.minute===minute)matches.push(candidate);
    });
    const unique=[...new Set(matches.map(x=>x.getTime()))].sort((a,b)=>a-b);
    if(!unique.length)throw new Error("Такого местного времени не существует из-за перехода на летнее или зимнее время. Проверь время рождения.");
    if(unique.length>1)throw new Error("Это местное время повторяется при переходе с летнего времени на зимнее. Уточни, было ли время до или после перевода часов; без этого точный UTC-момент определить нельзя.");
    return new Date(unique[0]);
  }
  function rawPosition(body,date){
    if(body===Astronomy.Body.Sun){const p=Astronomy.SunPosition(date);return {longitude:norm(p.elon),latitude:p.elat,distance:p.vec.Length()};}
    if(body===Astronomy.Body.Moon){const p=Astronomy.EclipticGeoMoon(date);return {longitude:norm(p.lon),latitude:p.lat,distance:p.dist};}
    const v=Astronomy.GeoVector(body,date,true),p=Astronomy.Ecliptic(v);
    return {longitude:norm(p.elon),latitude:p.elat,distance:v.Length()};
  }
  function signedAngle(delta){let d=norm(delta);if(d>180)d-=360;return d;}
  function positions(date){
    return BODIES.map(([name,body])=>{
      const p=rawPosition(body,date);let speed=null,retrograde=null;
      if(body!==Astronomy.Body.Sun&&body!==Astronomy.Body.Moon){
        const before=rawPosition(body,new Date(date.getTime()-43200000)),after=rawPosition(body,new Date(date.getTime()+43200000));
        speed=signedAngle(after.longitude-before.longitude);retrograde=speed<0;
      }
      return {name,longitude:p.longitude,latitude:p.latitude,distance:p.distance,speed,retrograde};
    });
  }
  function angles(date,lat,lon){
    const T=(jd(date)-2451545)/36525;
    const eps=(84381.406-46.836769*T-0.0001831*T*T+0.00200340*T*T*T-0.000000576*T*T*T*T-0.0000000434*T*T*T*T*T)/3600;
    const gast=norm(Astronomy.SiderealTime(date)*15+lon),theta=rad(gast),phi=rad(lat),ob=rad(eps);
    const asc=norm(deg(Math.atan2(-Math.cos(theta),Math.sin(ob)*Math.tan(phi)+Math.cos(ob)*Math.sin(theta))));
    const mc=norm(deg(Math.atan2(Math.sin(theta),Math.cos(theta)*Math.cos(ob))));
    return {ascendant:asc,mc:mc,obliquity:eps,gast};
  }
  function signAt(lon){const n=norm(lon),i=Math.floor(n/30);return {name:SIGNS[i],degree:n-i*30,index:i};}
  function aspects(list){
    const types=[["Соединение",0,8],["Секстиль",60,5],["Квадрат",90,6],["Трин",120,6],["Оппозиция",180,8]],out=[];
    for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
      const d=Math.abs(signedAngle(list[i].longitude-list[j].longitude));
      types.forEach(a=>{const orb=Math.abs(d-a[1]);if(orb<=a[2])out.push({a:list[i].name,b:list[j].name,type:a[0],orb:Number(orb.toFixed(2))});});
    }
    return out;
  }
  function calculate(input){
    const lat=Number(input.latitude),lon=Number(input.longitude);
    if(!Number.isFinite(lat)||lat < -90||lat>90||!Number.isFinite(lon)||lon < -180||lon>180)throw new Error("Координаты должны быть в пределах широты −90…90 и долготы −180…180.");
    if(!input.date||!input.time||!input.timeZone)throw new Error("Для полной натальной карты нужны дата, точное местное время и часовой пояс места рождения.");
    const date=wallTimeToUtc(input.date,input.time,input.timeZone),p=positions(date),a=angles(date,lat,lon);
    const bodies=p.map(x=>{
      const s=signAt(x.longitude);
      return {name:x.name,longitude:Number(x.longitude.toFixed(5)),latitude:Number(x.latitude.toFixed(5)),distanceAU:Number(x.distance.toFixed(7)),speedDegPerDay:x.speed===null?null:Number(x.speed.toFixed(5)),retrograde:x.retrograde,sign:s.name,signDegree:Number(s.degree.toFixed(3)),house:Math.floor(norm(x.longitude-a.ascendant)/30)+1};
    });
    const asc=signAt(a.ascendant),mc=signAt(a.mc);
    return {
      utc:date.toISOString(),place:input.place||"",latitude:lat,longitude:lon,timeZone:input.timeZone,
      system:"Тропический зодиак · равнодомная система от Асцендента",coordinateFrame:"Геоцентрическая эклиптика даты (ECT)",
      ephemeris:"Astronomy Engine 2.1.19 · VSOP87 / NOVAS",
      ascendant:{longitude:Number(a.ascendant.toFixed(5)),sign:asc.name,degree:Number(asc.degree.toFixed(3))},
      mc:{longitude:Number(a.mc.toFixed(5)),sign:mc.name,degree:Number(mc.degree.toFixed(3))},
      obliquity:Number(a.obliquity.toFixed(6)),siderealTimeHours:Number((a.gast/15).toFixed(6)),planets:bodies,aspects:aspects(p),
      precision:"Положения планет рассчитаны локальной Astronomy Engine 2.1.19 на моделях VSOP87 и лунной теории; библиотека указывает точность порядка ±1 угловой минуты для поддерживаемых астрономических расчётов. Асцендент и MC рассчитаны отдельно по местному звёздному времени и средней наклонности эклиптики IAU 2006. Дома и аспекты зависят от выбранных астрологических правил и не являются физическими характеристиками."
    };
  }
  return {version:"0.2.0-astronomy-engine-2.1.19",ephemeris:"Astronomy Engine 2.1.19",cities:CITIES.map(c=>({name:c[0],country:c[1],latitude:c[2],longitude:c[3],timeZone:c[4]})),calculate,wallTimeToUtc,signAt};
});
