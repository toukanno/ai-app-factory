(() => {
  "use strict";

  let enabled = true;
  let overlay = null;
  let panel = null;

  function ensureNodes() {
    if (!overlay || !overlay.isConnected) {
      overlay = document.createElement("div");
      overlay.id = "mp-viewer-overlay";
      overlay.innerHTML = `
        <div class="mp-margin"></div>
        <div class="mp-padding"></div>
        <div class="mp-content"></div>
      `;
      document.documentElement.appendChild(overlay);
    }
    if (!panel || !panel.isConnected) {
      panel = document.createElement("div");
      panel.id = "mp-viewer-panel";
      document.documentElement.appendChild(panel);
    }
  }

  function px(v) { return parseFloat(v) || 0; }

  function update(target, event) {
    const cs = getComputedStyle(target);
    const rect = target.getBoundingClientRect();

    const mt = px(cs.marginTop), mr = px(cs.marginRight), mb = px(cs.marginBottom), ml = px(cs.marginLeft);
    const pt = px(cs.paddingTop), pr = px(cs.paddingRight), pb = px(cs.paddingBottom), pl = px(cs.paddingLeft);
    const bt = px(cs.borderTopWidth), br = px(cs.borderRightWidth), bb = px(cs.borderBottomWidth), bl = px(cs.borderLeftWidth);

    overlay.style.left = `${rect.left - ml}px`;
    overlay.style.top = `${rect.top - mt}px`;
    overlay.style.width = `${rect.width + ml + mr}px`;
    overlay.style.height = `${rect.height + mt + mb}px`;

    const marginBox = overlay.querySelector(".mp-margin");
    marginBox.style.borderTopWidth = `${mt}px`;
    marginBox.style.borderRightWidth = `${mr}px`;
    marginBox.style.borderBottomWidth = `${mb}px`;
    marginBox.style.borderLeftWidth = `${ml}px`;

    const paddingBox = overlay.querySelector(".mp-padding");
    paddingBox.style.inset = `${mt + bt}px ${mr + br}px ${mb + bb}px ${ml + bl}px`;
    paddingBox.style.borderTopWidth = `${pt}px`;
    paddingBox.style.borderRightWidth = `${pr}px`;
    paddingBox.style.borderBottomWidth = `${pb}px`;
    paddingBox.style.borderLeftWidth = `${pl}px`;

    const contentBox = overlay.querySelector(".mp-content");
    contentBox.style.inset = `${mt + bt + pt}px ${mr + br + pr}px ${mb + bb + pb}px ${ml + bl + pl}px`;

    overlay.style.display = "block";

    panel.innerHTML = `
      <div class="mp-title">${target.tagName.toLowerCase()}${target.id ? "#" + target.id : ""}</div>
      <div class="mp-row"><span>margin</span><span>${mt} ${mr} ${mb} ${ml}</span></div>
      <div class="mp-row"><span>border</span><span>${bt} ${br} ${bb} ${bl}</span></div>
      <div class="mp-row"><span>padding</span><span>${pt} ${pr} ${pb} ${pl}</span></div>
      <div class="mp-row"><span>content</span><span>${Math.round(rect.width - pl - pr - bl - br)} × ${Math.round(rect.height - pt - pb - bt - bb)}</span></div>
    `;

    const gap = 12;
    let x = event.clientX + gap;
    let y = event.clientY + gap;
    if (x + panel.offsetWidth > innerWidth) x = event.clientX - panel.offsetWidth - gap;
    if (y + panel.offsetHeight > innerHeight) y = event.clientY - panel.offsetHeight - gap;
    panel.style.left = `${Math.max(4, x)}px`;
    panel.style.top = `${Math.max(4, y)}px`;
    panel.style.display = "block";
  }

  function hide() {
    if (overlay) overlay.style.display = "none";
    if (panel) panel.style.display = "none";
  }

  function onMove(event) {
    if (!enabled) return;
    const t = event.target;
    if (!t || t === overlay || t === panel || t === document.body || t === document.documentElement) return;
    if (overlay && overlay.contains(t)) return;
    ensureNodes();
    update(t, event);
  }

  document.addEventListener("mousemove", onMove, true);
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) hide(); }, true);

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "toggle") {
      enabled = msg.enabled;
      if (!enabled) hide();
    }
  });
})();
