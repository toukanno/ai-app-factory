(() => {
  "use strict";
  let enabled = true;
  let tip = null;
  let ring = null;

  function ensure() {
    if (!tip || !tip.isConnected) {
      tip = document.createElement("div");
      tip.id = "fs-viewer-tip";
      document.documentElement.appendChild(tip);
    }
    if (!ring || !ring.isConnected) {
      ring = document.createElement("div");
      ring.id = "fs-viewer-ring";
      document.documentElement.appendChild(ring);
    }
  }

  function pxToRem(px) {
    const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return (parseFloat(px) / root).toFixed(3).replace(/\.?0+$/, "") + "rem";
  }

  function update(t, e) {
    ensure();
    const cs = getComputedStyle(t);
    const r = t.getBoundingClientRect();
    const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();

    tip.innerHTML = `
      <div class="fs-head">${t.tagName.toLowerCase()}</div>
      <div class="fs-big">${cs.fontSize} <span>(${pxToRem(cs.fontSize)})</span></div>
      <div class="fs-row"><span>line-height</span><span>${cs.lineHeight}</span></div>
      <div class="fs-row"><span>weight</span><span>${cs.fontWeight}</span></div>
      <div class="fs-row"><span>family</span><span>${family}</span></div>
      <div class="fs-row"><span>color</span><span style="color:${cs.color}">${cs.color}</span></div>
    `;
    tip.style.display = "block";

    ring.style.left = `${r.left}px`;
    ring.style.top = `${r.top}px`;
    ring.style.width = `${r.width}px`;
    ring.style.height = `${r.height}px`;
    ring.style.display = "block";

    const gap = 12;
    let x = e.clientX + gap, y = e.clientY + gap;
    if (x + tip.offsetWidth > innerWidth) x = e.clientX - tip.offsetWidth - gap;
    if (y + tip.offsetHeight > innerHeight) y = e.clientY - tip.offsetHeight - gap;
    tip.style.left = `${Math.max(4, x)}px`;
    tip.style.top = `${Math.max(4, y)}px`;
  }

  function hide() {
    if (tip) tip.style.display = "none";
    if (ring) ring.style.display = "none";
  }

  document.addEventListener("mousemove", (e) => {
    if (!enabled) return;
    const t = e.target;
    if (!t || t === tip || t === ring || t === document.body || t === document.documentElement) return;
    update(t, e);
  }, true);
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) hide(); }, true);

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "toggle") {
      enabled = msg.enabled;
      if (!enabled) hide();
    }
  });
})();
