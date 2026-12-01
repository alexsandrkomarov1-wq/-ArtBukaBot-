(() => {
  "use strict";
  const root = document.querySelector(".ira-desktop");
  if (!root) return;
  const image = root.querySelector(".ira-wallpaper-image");
  const status = root.querySelector("[data-wallpaper-status]");
  const nextButton = root.querySelector("[data-capital-next]");
  const prevButton = root.querySelector("[data-capital-prev]");
  const sheetSelect = root.querySelector("[data-capital-sheet]");
  const autoButton = root.querySelector("[data-capital-auto]");
  if (!image || !status || !nextButton || !prevButton || !sheetSelect || !autoButton) return;

  const sheets = [
    {name:"Европа", cities:[
      ["Париж","Франция","Paris"],["Лондон","Великобритания","London"],["Берлин","Германия","Berlin"],
      ["Амстердам","Нидерланды","Amsterdam"],["Брюссель","Бельгия","Brussels"],["Люксембург","Люксембург","Luxembourg"]
    ]},
    {name:"Европа", cities:[
      ["Рим","Италия","Rome"],["Мадрид","Испания","Madrid"],["Лиссабон","Португалия","Lisbon"],
      ["Вена","Австрия","Vienna"],["Прага","Чехия","Prague"],["Будапешт","Венгрия","Budapest"]
    ]},
    {name:"Восточная Азия", cities:[
      ["Пекин","Китай","Beijing"],["Токио","Япония","Tokyo"],["Сеул","Южная Корея","Seoul"],
      ["Ханой","Вьетнам","Hanoi"],["Бангкок","Таиланд","Bangkok"],["Сингапур","Сингапур","Singapore"]
    ]},
    {name:"Южная Азия", cities:[
      ["Нью-Дели","Индия","New Delhi"],["Катманду","Непал","Kathmandu"],["Дакка","Бангладеш","Dhaka"],
      ["Астана","Казахстан","Astana"],["Ташкент","Узбекистан","Tashkent"],["Улан-Батор","Монголия","Ulaanbaatar"]
    ]},
    {name:"Ближний Восток", cities:[
      ["Анкара","Турция","Ankara"],["Эр-Рияд","Саудовская Аравия","Riyadh"],["Доха","Катар","Doha"],
      ["Абу-Даби","ОАЭ","Abu Dhabi"],["Маскат","Оман","Muscat"],["Амман","Иордания","Amman"]
    ]},
    {name:"Северная и Западная Африка", cities:[
      ["Каир","Египет","Cairo"],["Рабат","Марокко","Rabat"],["Тунис","Тунис","Tunis"],
      ["Дакар","Сенегал","Dakar"],["Аккра","Гана","Accra"],["Абуджа","Нигерия","Abuja"]
    ]},
    {name:"Восточная Африка и Океания", cities:[
      ["Найроби","Кения","Nairobi"],["Аддис-Абеба","Эфиопия","Addis Ababa"],["Кигали","Руанда","Kigali"],
      ["Мапуту","Мозамбик","Maputo"],["Канберра","Австралия","Canberra"],["Веллингтон","Новая Зеландия","Wellington"]
    ]},
    {name:"Америка", cities:[
      ["Вашингтон","США","Washington, D.C."],["Оттава","Канада","Ottawa"],["Мехико","Мексика","Mexico City"],
      ["Бразилиа","Бразилия","Brasilia"],["Буэнос-Айрес","Аргентина","Buenos Aires"],["Лима","Перу","Lima"]
    ]}
  ];
  const flat = sheets.flatMap((sheet, sheetIndex) => sheet.cities.map((city, cityIndex) => ({city,sheetIndex,cityIndex})));
  const originalSrc = image.getAttribute("src");
  const originalAlt = image.alt;
  const storageKey = "komarova-capital-wallpaper-v1";
  const saved = (() => { try { return JSON.parse(localStorage.getItem(storageKey) || "{}"); } catch (_) { return {}; } })();
  let index = Number.isInteger(saved.index) && saved.index >= 0 && saved.index < flat.length ? saved.index : 0;
  let auto = saved.auto !== false;
  let timer = null;
  let requestToken = 0;
  let activeController = null;
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion && saved.auto === undefined) auto = false;

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({index,auto})); } catch (_) {}
  }
  function updateControls() {
    const item = flat[index];
    sheetSelect.value = String(item.sheetIndex);
    autoButton.setAttribute("aria-pressed", String(auto));
    autoButton.textContent = "Автосмена: " + (auto ? "включена" : "выключена");
  }
  async function showCurrent() {
    const token = ++requestToken;
    if (activeController) activeController.abort();
    const item = flat[index];
    const [city,country,page] = item.city;
    status.textContent = "Лист " + (item.sheetIndex + 1) + " из 8 · " + city + ", " + country + " · Загружаю панораму…";
    updateControls();
    save();
    const controller = new AbortController();
    activeController = controller;
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(page), {
        signal: controller.signal,
        headers: { "Accept": "application/json" },
        credentials: "omit",
        referrerPolicy: "no-referrer"
      });
      if (!response.ok) throw new Error("image unavailable");
      const data = await response.json();
      const src = data.thumbnail && data.thumbnail.source;
      if (!src || token !== requestToken) throw new Error("thumbnail unavailable");
      image.onload = () => {
        if (token !== requestToken) return;
        status.textContent = "Лист " + (item.sheetIndex + 1) + " из 8 · " + city + ", " + country;
      };
      image.onerror = () => {
        if (token !== requestToken) return;
        image.onerror = null;
        image.src = originalSrc;
        image.alt = originalAlt;
        status.textContent = city + ": фотография временно недоступна. Показана домашняя заставка.";
      };
      image.referrerPolicy = "no-referrer";
      image.decoding = "async";
      image.src = src;
      image.alt = "";
    } catch (_) {
      if (token === requestToken) {
        image.src = originalSrc;
        image.alt = originalAlt;
        status.textContent = "Лист " + (item.sheetIndex + 1) + " из 8 · " + city + ", " + country + " · временно показана домашняя заставка";
      }
    } finally {
      window.clearTimeout(timeout);
    }
  }
  function move(delta) {
    index = (index + delta + flat.length) % flat.length;
    void showCurrent();
  }
  function selectSheet(sheetIndex) {
    const n = Math.max(0, Math.min(sheets.length - 1, Number(sheetIndex) || 0));
    index = n * 6;
    void showCurrent();
  }
  function startTimer() {
    window.clearInterval(timer);
    if (auto) timer = window.setInterval(() => {
      if (!document.hidden) move(1);
    }, 30000);
  }
  nextButton.addEventListener("click", () => move(1));
  prevButton.addEventListener("click", () => move(-1));
  sheetSelect.addEventListener("change", () => selectSheet(sheetSelect.value));
  autoButton.addEventListener("click", () => {
    auto = !auto;
    updateControls();
    save();
    startTimer();
    status.textContent = auto ? "Автоматическая смена столиц включена: раз в 30 секунд." : "Автоматическая смена выключена. Фон можно менять вручную.";
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && auto) startTimer();
  });
  window.addEventListener("pagehide", () => {
    window.clearInterval(timer);
    if (activeController) activeController.abort();
  });
  updateControls();
  void showCurrent();
  startTimer();
})();