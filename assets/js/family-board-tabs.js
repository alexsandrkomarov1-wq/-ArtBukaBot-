(() => {
  "use strict";

  const heading = document.querySelector(".family-board-heading");
  const root = heading?.closest("main") || document;
  const tabSelector = "[data-fb-tab]";
  const panelSelector = "[data-fb-panel]";
  const tabs = Array.from(root.querySelectorAll(tabSelector));
  const panels = Array.from(root.querySelectorAll(panelSelector));
  if (!tabs.length || !panels.length) return;

  const validNames = new Set(tabs.map(tab => tab.dataset.fbTab));
  const tabFromHash = () => {
    const match = location.hash.match(/^#fb-(album|board|map)-panel$/);
    return match && validNames.has(match[1]) ? match[1] : null;
  };

  const activate = (name, options = {}) => {
    if (!validNames.has(name)) return false;
    const panel = panels.find(item => item.dataset.fbPanel === name);
    if (!panel) return false;

    tabs.forEach(tab => {
      const active = tab.dataset.fbTab === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    panels.forEach(item => {
      const active = item === panel;
      item.hidden = !active;
      item.setAttribute("aria-hidden", String(!active));
    });

    if (options.updateHistory && location.hash !== "#fb-" + name + "-panel") {
      history.pushState({ familyBoardTab: name }, "", "#fb-" + name + "-panel");
    }

    document.dispatchEvent(new CustomEvent("komarova:family-board-tab", { detail: { name } }));
    if (options.focus) {
      panel.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
    }
    return true;
  };

  // Delegation keeps tab controls working even if surrounding page modules rerender.
  document.addEventListener("click", event => {
    const tab = event.target.closest(tabSelector);
    if (!tab || !tabs.includes(tab)) return;
    event.preventDefault();
    activate(tab.dataset.fbTab, { updateHistory: true });
  });

  tabs.forEach((tab, index) => {
    tab.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? 0
        : event.key === "End" ? tabs.length - 1
        : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].focus();
      activate(tabs[next].dataset.fbTab, { updateHistory: true });
    });
  });

  window.addEventListener("popstate", () => {
    activate(tabFromHash() || "album");
  });
  window.addEventListener("hashchange", () => {
    const name = tabFromHash();
    if (name) activate(name);
  });

  activate(tabFromHash() || "album");
})();