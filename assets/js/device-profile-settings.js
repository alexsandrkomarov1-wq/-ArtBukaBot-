(() => {
  "use strict";
  const select = document.getElementById("kc-device-mode");
  const status = document.getElementById("kc-device-status");
  const profile = window.KomCoreDeviceProfile;
  if (!select || !status || !profile) return;
  const labels = { lite: "Экономия", balanced: "Сбалансированный", ultra: "Максимальное качество" };
  const render = value => {
    select.value = value.mode;
    const screen = value.layout === "mobile" ? "узкое окно" : value.layout === "tablet" ? "компактное окно" : "широкое окно";
    const network = value.limitedNetwork ? "сеть ограничена, фоновые передачи замедлены" : "сеть без ограничений по доступным данным";
    status.textContent = "Профиль: " + labels[value.tier] + ". Ширина окна: " + screen + ". Предпочтение видео: до " + value.videoMaxHeight + "p. " + network + " (по данным браузера).";
  };
  select.addEventListener("change", () => profile.setMode(select.value));
  profile.subscribe(render);
})();
