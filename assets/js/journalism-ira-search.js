(() => {
  "use strict";
  const form = document.querySelector("[data-ira-web-search]");
  const input = document.getElementById("journalism-ira-question");
  if (!form || !input) return;
  form.addEventListener("submit", event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    const url = "https://www.google.com/search?q=" + encodeURIComponent(question);
    window.location.assign(url);
  });
})();