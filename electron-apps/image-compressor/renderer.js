const drop = document.getElementById('drop');
const fileInput = document.getElementById('file');
const listEl = document.getElementById('list');
const formatEl = document.getElementById('format');
const qualityEl = document.getElementById('quality');
const qualityVal = document.getElementById('quality-val');
const maxWidthEl = document.getElementById('max-width');
const saveAllBtn = document.getElementById('save-all');

let items = [];

qualityEl.addEventListener('input', () => {
  qualityVal.textContent = qualityEl.value;
  rerender();
});
formatEl.addEventListener('change', rerender);
maxWidthEl.addEventListener('input', rerender);

function humanSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

async function loadImage(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
  return { img, url };
}

async function compress(file) {
  const { img } = await loadImage(file);
  const maxW = Math.max(64, parseInt(maxWidthEl.value, 10) || img.width);
  const scale = Math.min(1, maxW / img.width);
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  canvas.getContext('2d').drawImage(img, 0, 0, w, h);
  const blob = await new Promise((res) => canvas.toBlob(res, formatEl.value, qualityEl.value / 100));
  return { blob, width: w, height: h, origWidth: img.width, origHeight: img.height };
}

function extension() {
  return formatEl.value.split('/')[1].replace('jpeg', 'jpg');
}

async function handleFiles(files) {
  for (const f of files) {
    if (!f.type.startsWith('image/')) continue;
    const item = { file: f, origBlob: f, preview: URL.createObjectURL(f), result: null, saved: null };
    items.push(item);
  }
  await recompressAll();
}

async function recompressAll() {
  for (const item of items) {
    try {
      item.result = await compress(item.file);
    } catch (e) {
      item.error = e.message;
    }
  }
  rerender();
}

async function rerender() {
  listEl.innerHTML = '';
  saveAllBtn.disabled = !items.length;
  for (const item of items) {
    const li = document.createElement('li');
    const orig = item.file.size;
    const out = item.result?.blob?.size || 0;
    const pct = out ? Math.round((1 - out / orig) * 100) : 0;
    li.innerHTML = `
      <img src="${item.preview}" alt="" />
      <div class="info">
        <div class="name">${item.file.name}</div>
        <div class="meta">
          ${humanSize(orig)} → <b style="color:#a78bfa">${humanSize(out)}</b>
          (${pct >= 0 ? '-' : '+'}${Math.abs(pct)}%)
          · ${item.result?.origWidth || '?'}×${item.result?.origHeight || '?'} → ${item.result?.width || '?'}×${item.result?.height || '?'}
        </div>
        ${item.saved ? `<div class="saved">Saved to ${item.saved}</div>` : ''}
      </div>
    `;
    const btn = document.createElement('button');
    btn.textContent = 'Save';
    btn.addEventListener('click', () => saveOne(item));
    li.appendChild(btn);
    listEl.appendChild(li);
  }
}

async function saveOne(item, dirOverride) {
  if (!item.result) return;
  const dir = dirOverride || await window.imgApi.chooseDir();
  if (!dir) return;
  const baseName = item.file.name.replace(/\.[^.]+$/, '');
  const name = `${baseName}.min.${extension()}`;
  const buffer = await item.result.blob.arrayBuffer();
  const r = await window.imgApi.save(dir, name, new Uint8Array(buffer));
  if (r.ok) { item.saved = r.path; rerender(); }
}

saveAllBtn.addEventListener('click', async () => {
  const dir = await window.imgApi.chooseDir();
  if (!dir) return;
  for (const item of items) await saveOne(item, dir);
});

drop.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', (e) => handleFiles([...e.target.files]));

drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('hover'); });
drop.addEventListener('dragleave', () => drop.classList.remove('hover'));
drop.addEventListener('drop', (e) => {
  e.preventDefault();
  drop.classList.remove('hover');
  handleFiles([...e.dataTransfer.files]);
});
