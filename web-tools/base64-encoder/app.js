const $ = (id) => document.getElementById(id);
const plain = $('plain');
const b64 = $('b64');
const status = $('status');
const urlSafe = $('url-safe');
const drop = $('drop');
const fileInput = $('file');
const fileInfo = $('file-info');
const fileB64 = $('file-b64');
const dataUrlCheck = $('data-url');

let pickedFile = null;
let pickedB64 = '';

function setStatus(msg, kind) {
  status.textContent = msg;
  status.className = `status ${kind || ''}`;
}

function encodeText(text) {
  let out = btoa(unescape(encodeURIComponent(text)));
  if (urlSafe.checked) out = out.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  return out;
}

function decodeText(s) {
  let v = s.trim();
  if (urlSafe.checked) {
    v = v.replace(/-/g, '+').replace(/_/g, '/');
    while (v.length % 4) v += '=';
  }
  return decodeURIComponent(escape(atob(v)));
}

$('encode').addEventListener('click', () => {
  try {
    b64.value = encodeText(plain.value);
    setStatus(`Encoded · ${b64.value.length} chars`, 'success');
  } catch (e) {
    setStatus(`Encode error: ${e.message}`, 'error');
  }
});

$('decode').addEventListener('click', () => {
  try {
    plain.value = decodeText(b64.value);
    setStatus(`Decoded · ${plain.value.length} chars`, 'success');
  } catch (e) {
    setStatus(`Decode error: ${e.message}`, 'error');
  }
});

$('copy-b64').addEventListener('click', () => {
  navigator.clipboard.writeText(b64.value).then(() => setStatus('Copied Base64', 'success'));
});
$('copy-plain').addEventListener('click', () => {
  navigator.clipboard.writeText(plain.value).then(() => setStatus('Copied plain', 'success'));
});
$('clear').addEventListener('click', () => { plain.value = ''; b64.value = ''; setStatus('Cleared'); });

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    $('text-mode').classList.toggle('hidden', tab.dataset.mode !== 'text');
    $('file-mode').classList.toggle('hidden', tab.dataset.mode !== 'file');
  });
});

function humanSize(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

function arrayBufferToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function updateFileB64() {
  if (!pickedB64) { fileB64.value = ''; return; }
  fileB64.value = dataUrlCheck.checked
    ? `data:${pickedFile.type || 'application/octet-stream'};base64,${pickedB64}`
    : pickedB64;
}

async function handleFile(file) {
  if (!file) return;
  pickedFile = file;
  fileInfo.textContent = `${file.name} · ${humanSize(file.size)} · ${file.type || 'unknown'}`;
  const buffer = await file.arrayBuffer();
  pickedB64 = arrayBufferToBase64(buffer);
  updateFileB64();
  setStatus('Encoded file', 'success');
}

drop.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));
drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('hover'); });
drop.addEventListener('dragleave', () => drop.classList.remove('hover'));
drop.addEventListener('drop', (e) => {
  e.preventDefault();
  drop.classList.remove('hover');
  handleFile(e.dataTransfer.files[0]);
});
dataUrlCheck.addEventListener('change', updateFileB64);

$('copy-file-b64').addEventListener('click', () => {
  navigator.clipboard.writeText(fileB64.value).then(() => setStatus('Copied', 'success'));
});

$('download-file').addEventListener('click', () => {
  try {
    let src = fileB64.value.trim();
    const match = src.match(/^data:([^;]*);base64,(.+)$/);
    const mime = match ? match[1] : (pickedFile?.type || 'application/octet-stream');
    const raw = match ? match[2] : src;
    const bin = atob(raw);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const blob = new Blob([bytes], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = pickedFile?.name ? `decoded_${pickedFile.name}` : 'decoded.bin';
    a.click();
    URL.revokeObjectURL(a.href);
    setStatus('Download started', 'success');
  } catch (e) {
    setStatus(`Decode error: ${e.message}`, 'error');
  }
});
