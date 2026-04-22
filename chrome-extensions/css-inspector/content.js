(() => {
  "use strict";

  let enabled = true;
  let tooltip = null;
  let highlight = null;

  function createEl(id) {
    const el = document.createElement("div");
    el.id = id;
    document.documentElement.appendChild(el);
    return el;
  }

  function ensureElements() {
    if (!tooltip || !tooltip.isConnected) tooltip = createEl("css-inspector-tooltip");
    if (!highlight || !highlight.isConnected) highlight = createEl("css-inspector-highlight");
  }

  function shorthand(t, r, b, l) {
    if (t === r && r === b && b === l) return t;
    if (t === b && r === l) return `${t} ${r}`;
    if (r === l) return `${t} ${r} ${b}`;
    return `${t} ${r} ${b} ${l}`;
  }

  function buildHTML(target) {
    const cs = window.getComputedStyle(target);
    const rect = target.getBoundingClientRect();
    const tag = target.tagName.toLowerCase();
    const id = target.id ? `#${target.id}` : "";
    const cls = target.classList.length
      ? `.${[...target.classList].slice(0, 3).join(".")}`
      : "";

    const rows = [
      ["margin", shorthand(cs.marginTop, cs.marginRight, cs.marginBottom, cs.marginLeft)],
      ["padding", shorthand(cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft)],
      ["font-size", cs.fontSize],
      ["color", cs.color],
      ["size", `${Math.round(rect.width)}px × ${Math.round(rect.height)}px`]
    ];

    const rowsHTML = rows
      .map(([k, v]) => `<div class="inspector-row"><span class="inspector-label">${k}</span><span class="inspector-value">${v}</span></div>`)
      .join("");
    return `<div class="inspector-tag">${tag}${id}${cls}</div>${rowsHTML}`;
  }

  function positionTooltip(event) {
    if (!tooltip) return;
    const gap = 12;
    const tw = tooltip.offsetWidth;
    const th = tooltip.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let x = event.clientX + gap;
    let y = event.clientY + gap;
    if (x + tw > vw) x = event.clientX - tw - gap;
    if (y + th > vh) y = event.clientY - th - gap;
    tooltip.style.left = `${Math.max(4, x)}px`;
    tooltip.style.top = `${Math.max(4, y)}px`;
  }

  function positionHighlight(target) {
    if (!highlight) return;
    const rect = target.getBoundingClientRect();
    highlight.style.left = `${rect.left}px`;
    highlight.style.top = `${rect.top}px`;
    highlight.style.width = `${rect.width}px`;
    highlight.style.height = `${rect.height}px`;
  }

  function onMouseMove(event) {
    if (!enabled) return;
    const target = event.target;
    if (!target || target === tooltip || target === highlight ||
        target === document.documentElement || target === document.body) return;

    ensureElements();
    tooltip.innerHTML = buildHTML(target);
    tooltip.classList.add("visible");
    positionTooltip(event);
    positionHighlight(target);
    highlight.style.display = "block";
  }

  function hideOverlay() {
    if (tooltip) tooltip.classList.remove("visible");
    if (highlight) highlight.style.display = "none";
  }

  function onMouseOut(event) {
    if (!event.relatedTarget) hideOverlay();
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "toggle") {
      enabled = msg.enabled;
      if (!enabled) hideOverlay();
    }
  });

  document.addEventListener("mousemove", onMouseMove, true);
  document.addEventListener("mouseout", onMouseOut, true);
})();
