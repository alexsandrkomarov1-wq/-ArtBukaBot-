(function(root,factory){
  "use strict";
  const api=factory();
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.KCNatalEngine=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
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
  const PLANETS=[
    ["Солнце","earth",0],
    ["Луна","moon",0],
    ["Меркурий","mercury",0],
    ["Венера","venus",0],
    ["Марс","mars",0],
    ["Юпитер","jupiter",0],
    ["Сатурн","saturn",0],
    ["Уран","uranus",0],
    ["Нептун","neptune",0],
    ["Плутон","pluto",0]
  ];
  const ORBITS={
    earth:[0,0,282.9404,1,0.016709,356.0470,0,0,0,0,0,0.9856002585],
    mercury:[48.3313,7.0047,29.1241,0.387098,0.205635,168.6562,3.24587e-5,5.00e-8,1.01444e-5,0,5.59e-10,4.0923344368],
    venus:[76.6799,3.3946,54.8910,0.723330,0.006773,48.0052,2.46590e-5,2.75e-8,1.38374e-5,0,-1.302e-9,1.6021302244],
    mars:[49.5574,1.8497,286.5016,1.523688,0.093405,18.6021,2.11081e-5,-1.78e-8,2.92961e-5,0,2.516e-9,0.5240207766],
    jupiter:[100.4542,1.3030,273.8777,5.20256,0.048498,19.8950,2.76854e-5,-1.557e-7,1.64505e-5,0,4.469e-9,0.0830853001],
    saturn:[113.6634,2.4886,339.3939,9.55475,0.055546,316.9670,2.38980e-5,-1.081e-7,2.97661e-5,0,-9.499e-9,0.0334442282],
    uranus:[74.0005,0.7733,96.6612,19.18171,0.047318,142.5905,1.3978e-5,1.9e-8,3.0565e-5,-1.55e-8,7.45e-9,0.011725806],
    neptune:[131.7806,1.7700,272.8461,30.05826,0.008606,260.2471,3.0173e-5,-2.55e-7,-6.027e-6,2.15e-9,2.15e-9,0.005995147],
    pluto:[110.3035,17.1417,113.7633,39.4817,0.248807,14.53,-1.08e-5,0,0,0,0,0.0039757]
  };
  function norm(v){return ((v%360)+360)%360;}
  function rad(v){return v*RAD;}
  function deg(v){return v*DEG;}
  function jd(date){return date.getTime()/86400000+2440587.5;}
  function zoneOffset(date,zone){
    const parts=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(date);
    const p={};parts.forEach(x=>{if(x.type!=="literal")p[x.type]=Number(x.value);});
    const asUtc=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);
    return Math.round((asUtc-date.getTime())/60000);
  }
  function wallTimeToUtc(dateText,timeText,zone){
    if(!zone)throw new Error("Укажи часовой пояс места рождения.");
    const d=dateText.split("-").map(Number),t=timeText.split(":").map(Number);
    if(d.length!==3||t.length<2||!d[0]||!d[1]||!d[2])throw new Error("Проверь дату и время рождения.");
    const wall=Date.UTC(d[0],d[1]-1,d[2],t[0],t[1],0);
    let guess=wall;
    for(let i=0;i<4;i++){const offset=zoneOffset(new Date(guess),zone);guess=wall-offset*60000;}
    const checkParts=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(guess));
    const check={};checkParts.forEach(x=>{if(x.type!=="literal")check[x.type]=Number(x.value);});
    if(check.year!==d[0]||check.month!==d[1]||check.day!==d[2]||check.hour!==t[0]||check.minute!==t[1])throw new Error("Такого местного времени не существует из-за перехода на летнее или зимнее время. Проверь время рождения.");
    return new Date(guess);
  }
  function solveKepler(m,e){
    let E=m+e*Math.sin(m)*(1+e*Math.cos(m));
    for(let i=0;i<12;i++){const delta=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E));E-=delta;if(Math.abs(delta)<1e-10)break;}
    return E;
  }
  function heliocentric(key,days){
    const o=ORBITS[key],N=rad(norm(o[0]+o[6]*days)),inc=rad(o[1]+o[7]*days),w=rad(norm(o[2]+o[8]*days));
    const a=o[3]+o[9]*days,e=o[4]+o[10]*days,M=rad(norm(o[5]+o[11]*days));
    const E=solveKepler(M,e),xv=a*(Math.cos(E)-e),yv=a*Math.sqrt(1-e*e)*Math.sin(E),v=Math.atan2(yv,xv),r=Math.sqrt(xv*xv+yv*yv);
    const x=r*(Math.cos(N)*Math.cos(v+w)-Math.sin(N)*Math.sin(v+w)*Math.cos(inc));
    const y=r*(Math.sin(N)*Math.cos(v+w)+Math.cos(N)*Math.sin(v+w)*Math.cos(inc));
    const z=r*Math.sin(v+w)*Math.sin(inc);
    return {x:x,y:y,z:z};
  }
  function moonLongitude(days,sunMean){
    const L=norm(218.316+13.176396*days),Mm=norm(134.963+13.064993*days),D=norm(297.850+12.190749*days),F=norm(93.272+13.229350*days);
    const m=rad(Mm),d=rad(D),f=rad(F),sm=rad(sunMean);
    return norm(L+6.289*Math.sin(m)+1.274*Math.sin(2*d-m)+0.658*Math.sin(2*d)+0.214*Math.sin(2*m)-0.186*Math.sin(sm)-0.114*Math.sin(2*f)+0.059*Math.sin(2*d-2*m)+0.057*Math.sin(2*d-m-sm)+0.053*Math.sin(2*d+m)+0.046*Math.sin(2*d-sm)-0.041*Math.sin(m-sm));
  }
  function positions(date){
    const days=jd(date)-2451543.5,sunGeo=heliocentric("earth",days),earth={x:-sunGeo.x,y:-sunGeo.y,z:-sunGeo.z},sunMean=norm(356.0470+0.9856002585*days);
    const sunLon=norm(deg(Math.atan2(sunGeo.y,sunGeo.x)));
    const out=[{name:"Солнце",longitude:sunLon,latitude:0}];
    out.push({name:"Луна",longitude:moonLongitude(days,sunMean),latitude:0});
    ["mercury","venus","mars","jupiter","saturn","uranus","neptune","pluto"].forEach((key,i)=>{
      const p=heliocentric(key,days),x=p.x-earth.x,y=p.y-earth.y,z=p.z-earth.z;
      out.push({name:PLANETS[i+2][0],longitude:norm(deg(Math.atan2(y,x))),latitude:deg(Math.atan2(z,Math.sqrt(x*x+y*y)))});
    });
    return out;
  }
  function angles(date,lat,lon){
    const J=jd(date),T=(J-2451545)/36525;
    const gmst=norm(280.46061837+360.98564736629*(J-2451545)+0.000387933*T*T-T*T*T/38710000);
    const theta=rad(norm(gmst+lon)),phi=rad(lat),eps=rad(23.439291-0.0130042*T);
    const asc=norm(deg(Math.atan2(-Math.cos(theta),Math.sin(eps)*Math.tan(phi)+Math.cos(eps)*Math.sin(theta))));
    const mc=norm(deg(Math.atan2(Math.sin(theta),Math.cos(theta)*Math.cos(eps))));
    return {ascendant:asc,mc:mc};
  }
  function signAt(lon){const n=norm(lon),i=Math.floor(n/30);return {name:SIGNS[i],degree:n-i*30,index:i};}
  function aspects(list){
    const types=[["Соединение",0,8],["Секстиль",60,5],["Квадрат",90,6],["Трин",120,6],["Оппозиция",180,8]],out=[];
    for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
      let d=Math.abs(norm(list[i].longitude-list[j].longitude));if(d>180)d=360-d;
      types.forEach(a=>{const orb=Math.abs(d-a[1]);if(orb<=a[2])out.push({a:list[i].name,b:list[j].name,type:a[0],orb:Number(orb.toFixed(1))});});
    }
    return out;
  }
  function calculate(input){
    const lat=Number(input.latitude),lon=Number(input.longitude);
    if(!Number.isFinite(lat)||lat < -90||lat>90||!Number.isFinite(lon)||lon < -180||lon>180)throw new Error("Координаты должны быть в пределах широты −90…90 и долготы −180…180.");
    const date=wallTimeToUtc(input.date,input.time,input.timeZone);
    const p=positions(date),a=angles(date,lat,lon);
    const bodies=p.map(x=>({name:x.name,longitude:Number(x.longitude.toFixed(3)),sign:signAt(x.longitude).name,signDegree:Number(signAt(x.longitude).degree.toFixed(2)),house:Math.floor(norm(x.longitude-a.ascendant)/30)+1}));
    const asc=signAt(a.ascendant),mc=signAt(a.mc);
    return {utc:date.toISOString(),place:input.place||"",latitude:lat,longitude:lon,timeZone:input.timeZone,system:"Тропический зодиак · равнодомная система от Асцендента",ascendant:{longitude:Number(a.ascendant.toFixed(3)),sign:asc.name,degree:Number(asc.degree.toFixed(2))},mc:{longitude:Number(a.mc.toFixed(3)),sign:mc.name,degree:Number(mc.degree.toFixed(2))},planets:bodies,aspects:aspects(p),precision:"Приближённые геоцентрические положения по аналитическим орбитальным элементам; не заменяют профессиональную эфемериду. Положение Луны и быстрых планет требует дополнительной проверки."};
  }
  return {version:"0.1.1-approx",cities:CITIES.map(c=>({name:c[0],country:c[1],latitude:c[2],longitude:c[3],timeZone:c[4]})),calculate:calculate,wallTimeToUtc:wallTimeToUtc,signAt:signAt};
});
