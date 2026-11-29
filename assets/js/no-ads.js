(() => {
  "use strict";

  // KOMAROVA_CORE: advertising is not permitted anywhere in the public interface.
  const blockedHosts = [
    /(^|\\.)doubleclick\\.net$/i,
    /(^|\\.)googlesyndication\\.com$/i,
    /(^|\\.)googleadservices\\.com$/i,
    /(^|\\.)googletagservices\\.com$/i,
    /(^|\\.)adservice\\.google\\.com$/i,
    /(^|\\.)adnxs\\.com$/i,
    /(^|\\.) taboola\\.com$/i,
    /(^|\\.)outbrain\\.com$/i,
    /(^|\\.) amazon-adsystem\\.com$/i
  ];

  const isAdHost = (value) => {
    try {
      const host = new URL(value, document.baseURI).hostname;
      return blockedHosts.some((pattern) => pattern.test(host));
    } catch {
      return false;
    }
  };

  const removeAdScripts = (root = document) => {
    root.querySelectorAll?.("script[src], iframe[src]").forEach((node) => {
      if (isAdHost(node.getAttribute("src") || "")) node.remove();
    });
  };

  const hideAdSlots = (root = document) => {
    const selectors = [
      "ins.adsbygoogle",
      "[data-ad-client]",
      "[data-ad-slot]",
      "[data-google-query-id]",
      ".adsbygoogle",
      ".ad-container",
      ".advertisement",
      ".advertising",
      "[id^='google_ads_']",
      "[id^='div-gpt-ad']"
    ];
    root.querySelectorAll?.(selectors.join(",")).forEach((node) => {
      node.remove();
    });
  };

  const enforce = (root) => {
    removeAdScripts(root);
    hideAdSlots(root);
  };

  enforce(document);
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if ((node.matches?.("script[src], iframe[src]") && isAdHost(node.getAttribute("src") || ""))) {
          node.remove();
          continue;
        }
        enforce(node);
      }
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  document.documentElement.dataset.kcAdvertising = "disabled";
})();
