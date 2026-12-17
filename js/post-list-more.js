(() => {
  const VISIBLE_COUNT = 10;
  const labels = {
    en: { more: "View More", less: "View Less" },
    hi: { more: "और देखें", less: "कम देखें" },
    bn: { more: "আরও দেখুন", less: "কম দেখুন" }
  };
  const lang = (document.documentElement.lang || "en").slice(0, 2);
  const L = labels[lang] || labels.en;

  function enhance(list) {
    if (!(list instanceof HTMLUListElement) || !list.classList.contains("rd-post-list")) return;
    const items = Array.from(list.children).filter(el => el.tagName === "LI");
    let button = list.parentElement.querySelector(":scope > .rd-view-more");
    if (items.length <= VISIBLE_COUNT) {
      items.forEach(item => item.hidden = false);
      if (button) button.remove();
      list.dataset.expanded = "false";
      return;
    }
    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "rd-view-more";
      button.textContent = L.more;
      button.setAttribute("aria-expanded", "false");
      list.insertAdjacentElement("afterend", button);
      button.addEventListener("click", () => {
        const expanded = button.getAttribute("aria-expanded") !== "true";
        button.setAttribute("aria-expanded", String(expanded));
        button.textContent = expanded ? L.less : L.more;
        list.dataset.expanded = String(expanded);
        Array.from(list.children).filter(el => el.tagName === "LI").forEach((item, index) => {
          item.hidden = !expanded && index >= VISIBLE_COUNT;
        });
      });
    }
    const expanded = list.dataset.expanded === "true";
    items.forEach((item, index) => item.hidden = !expanded && index >= VISIBLE_COUNT);
    button.hidden = false;
    button.textContent = expanded ? L.less : L.more;
    button.setAttribute("aria-expanded", String(expanded));
  }

  function scan(node) {
    if (node.nodeType !== 1) return;
    if (node.matches && node.matches("ul.rd-post-list")) enhance(node);
    if (node.querySelectorAll) node.querySelectorAll("ul.rd-post-list").forEach(enhance);
  }

  document.querySelectorAll("ul.rd-post-list").forEach(enhance);
  new MutationObserver(records => records.forEach(record => {
    record.addedNodes.forEach(scan);
    if (record.type === "childList" && record.target.nodeType === 1) scan(record.target);
  })).observe(document.body, { childList: true, subtree: true });
})();