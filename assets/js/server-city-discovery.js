(() => {
  const root = document.querySelector("[data-server-city-discovery]");
  if (!root) return;
  const city = root.querySelector("[data-server-city-query]");
  const locate = root.querySelector("[data-server-use-location]");
  const status = root.querySelector("[data-server-location-status]");
  const catalogSearch = document.querySelector("[data-public-catalog-search]");
  city?.addEventListener("input", () => {
    if (catalogSearch) {
      catalogSearch.value = city.value.trim();
      catalogSearch.dispatchEvent(new Event("input", {bubbles:true}));
    }
    status.textContent = city.value.trim()
      ? "Выбран регион: " + city.value.trim() + ". Каталог отфильтрован по этому запросу; наличие серверов в городе ещё не подтверждено."
      : "Город не выбран. Можно определить местоположение или просматривать международные каталоги.";
  });
  locate?.addEventListener("click", () => {
    if (!navigator.geolocation) {
      status.textContent = "Геолокация не поддерживается этим браузером. Укажите город вручную.";
      return;
    }
    locate.disabled = true;
    status.textContent = "Запрашиваю разрешение на геолокацию…";
    navigator.geolocation.getCurrentPosition(position => {
      status.textContent = "Положение получено: " + position.coords.latitude.toFixed(3) + ", " + position.coords.longitude.toFixed(3) + ". Браузер не раскрывает список Wi-Fi или городские серверы; укажите название города для фильтрации каталогов.";
      locate.disabled = false;
    }, error => {
      status.textContent = error.code === 1 ? "Доступ к геолокации запрещён. Можно указать город вручную." : "Не удалось определить местоположение. Можно указать город вручную.";
      locate.disabled = false;
    }, {enableHighAccuracy:false, timeout:10000, maximumAge:300000});
  });
})();