const editor = document.getElementById('editor');
const tree = document.getElementById('tree');
const status = document.getElementById('status');
const stats = document.getElementById('stats');
const indentSel = document.getElementById('indent');

function indentStr() {
  const v = indentSel.value;
  if (v === 'tab') return '\t';
  return Number(v);
}

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === 'object') {
    return Object.keys(value).sort().reduce((acc, k) => { acc[k] = sortKeys(value[k]); return acc; }, {});
  }
  return value;
}

function setStatus(msg, kind) {
  status.textContent = msg;
  status.className = kind || '';
}

function tryParse() {
  try {
    const v = JSON.parse(editor.value);
    setStatus('Valid JSON', 'success');
    return { ok: true, value: v };
  } catch (e) {
    setStatus(`Error: ${e.message}`, 'error');
    return { ok: false, error: e };
  }
}

function escape(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderTree(value, keyName, root) {
  const el = document.createElement('div');
  el.className = 'tree-node';

  const label = keyName !== undefined
    ? `<span class="tree-key">${escape(keyName)}</span>: `
    : '';

  if (Array.isArray(value)) {
    const children = document.createElement('div');
    children.className = 'tree-children';
    el.innerHTML = `<span class="tree-toggle">▾</span>${label}<span>[</span><span class="tree-count">${value.length} items</span>`;
    value.forEach((v, i) => children.appendChild(renderTree(v, i)));
    const close = document.createElement('div');
    close.textContent = ']';
    el.appendChild(children);
    el.appendChild(close);
  } else if (value && typeof value === 'object') {
    const keys = Object.keys(value);
    const children = document.createElement('div');
    children.className = 'tree-children';
    el.innerHTML = `<span class="tree-toggle">▾</span>${label}<span>{</span><span class="tree-count">${keys.length} keys</span>`;
    keys.forEach((k) => children.appendChild(renderTree(value[k], k)));
    const close = document.createElement('div');
    close.textContent = '}';
    el.appendChild(children);
    el.appendChild(close);
  } else {
    const t = value === null ? 'null' : typeof value === 'string' ? 's' : typeof value === 'number' ? 'n' : typeof value === 'boolean' ? 'b' : 'null';
    const display = typeof value === 'string' ? `"${escape(value)}"` : escape(String(value));
    el.innerHTML = `${label}<span class="tree-type-${t}">${display}</span>`;
  }

  const toggle = el.querySelector(':scope > .tree-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      el.classList.toggle('tree-collapsed');
      toggle.textContent = el.classList.contains('tree-collapsed') ? '▸' : '▾';
    });
  }
  return el;
}

function refreshTree() {
  tree.innerHTML = '';
  const r = tryParse();
  if (r.ok) tree.appendChild(renderTree(r.value));
  updateStats();
}

function updateStats() {
  const len = editor.value.length;
  const lines = editor.value.split('\n').length;
  stats.textContent = `${len} chars · ${lines} lines`;
}

editor.addEventListener('input', refreshTree);

document.getElementById('format').addEventListener('click', () => {
  const r = tryParse();
  if (r.ok) { editor.value = JSON.stringify(r.value, null, indentStr()); refreshTree(); }
});
document.getElementById('minify').addEventListener('click', () => {
  const r = tryParse();
  if (r.ok) { editor.value = JSON.stringify(r.value); refreshTree(); }
});
document.getElementById('sort').addEventListener('click', () => {
  const r = tryParse();
  if (r.ok) { editor.value = JSON.stringify(sortKeys(r.value), null, indentStr()); refreshTree(); }
});
document.getElementById('copy').addEventListener('click', async () => {
  await navigator.clipboard.writeText(editor.value);
  setStatus('Copied to clipboard', 'success');
});
document.getElementById('open').addEventListener('click', async () => {
  const r = await window.jsonApi.open();
  if (r) { editor.value = r.content; refreshTree(); }
});
document.getElementById('save').addEventListener('click', async () => {
  const r = await window.jsonApi.save(editor.value, 'data.json');
  if (r.ok) setStatus(`Saved to ${r.path}`, 'success');
});

editor.value = '{\n  "hello": "world",\n  "count": 3,\n  "items": [1, 2, 3]\n}';
refreshTree();
