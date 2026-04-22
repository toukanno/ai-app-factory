const pickBtn = document.getElementById("pick");
const current = document.getElementById("current");
const swatch = document.getElementById("swatch");
const hexEl = document.getElementById("hex");
const rgbEl = document.getElementById("rgb");
const hslEl = document.getElementById("hsl");
const errorEl = document.getElementById("error");
const paletteEl = document.getElementById("palette");
const clearBtn = document.getElementById("clear");

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function render(hex) {
  current.classList.remove("hidden");
  swatch.style.background = hex;
  const { r, g, b } = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(r, g, b);
  hexEl.textContent = hex.toUpperCase();
  rgbEl.textContent = `${r}, ${g}, ${b}`;
  hslEl.textContent = `${h}, ${s}%, ${l}%`;
}

function renderPalette(colors) {
  paletteEl.innerHTML = "";
  if (!colors.length) {
    paletteEl.innerHTML = `<div class="empty">No colors yet</div>`;
    return;
  }
  for (const c of colors) {
    const chip = document.createElement("div");
    chip.className = "chip";
    chip.style.background = c;
    chip.title = c;
    chip.addEventListener("click", () => {
      render(c);
      copy(c);
    });
    paletteEl.appendChild(chip);
  }
}

async function loadHistory() {
  const { colors = [] } = await chrome.storage.local.get("colors");
  renderPalette(colors);
  return colors;
}

async function pushHistory(hex) {
  const existing = await loadHistory();
  const next = [hex, ...existing.filter((c) => c !== hex)].slice(0, 24);
  await chrome.storage.local.set({ colors: next });
  renderPalette(next);
}

function copy(text) {
  navigator.clipboard.writeText(text).catch(() => {});
}

document.querySelectorAll(".code").forEach((btn) => {
  btn.addEventListener("click", () => {
    const fmt = btn.dataset.format;
    const text = btn.querySelector("span").textContent;
    if (text === "—") return;
    const value = fmt === "hex" ? text : fmt === "rgb" ? `rgb(${text})` : `hsl(${text})`;
    copy(value);
    btn.classList.add("copied");
    setTimeout(() => btn.classList.remove("copied"), 800);
  });
});

pickBtn.addEventListener("click", async () => {
  errorEl.textContent = "";
  if (!("EyeDropper" in window)) {
    errorEl.textContent = "EyeDropper API not supported in this browser.";
    return;
  }
  try {
    const ed = new EyeDropper();
    const { sRGBHex } = await ed.open();
    render(sRGBHex);
    await pushHistory(sRGBHex);
  } catch (e) {
    if (e?.name !== "AbortError") errorEl.textContent = e.message || String(e);
  }
});

clearBtn.addEventListener("click", async () => {
  await chrome.storage.local.set({ colors: [] });
  renderPalette([]);
});

loadHistory();
