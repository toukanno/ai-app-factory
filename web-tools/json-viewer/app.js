const $ = (id) => document.getElementById(id);
const input = $('input');
const tree = $('tree');
const status = $('status');
const search = $('search');

const sample = {
  app: "AI App Factory",
  version: "1.0.0",
  features: ["chrome", "electron", "web"],
  authors: [
    { name: "Claude", role: "Engineer" },
    { name: "You", role: "Owner" }
  ],
  active: true,
  metadata: null,
  stats: { downloads: 1234, rating: 4.9 }
};

function escape(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function setStatus(msg, kind) {
  status.textContent = msg;
  status.className = `status ${kind || ''}`;
}

function renderNode(value, keyName, isRoot) {
  const el = document.createElement('div');
  el.className = isRoot ? 'node root' : 'node';

  const label = keyName !== undefined
    ? `<span class="key">${escape(keyName)}</span>: `
    : '';

  if (Array.isArray(value)) {
    const children = document.createElement('div');
    children.className = 'children';
    el.innerHTML = `<span class="toggle">▾</span>${label}[<span class="count">${value.length}</span>`;
    value.forEach((v, i) => children.appendChild(renderNode(v, i)));
    const close = document.createElement('div');
    close.textContent = ']';
    el.appendChild(children);
    el.appendChild(close);
  } else if (value && typeof value === 'object') {
    const keys = Object.keys(value);
    const children = document.createElement('div');
    children.className = 'children';
    el.innerHTML = `<span class="toggle">▾</span>${label}{<span class="count">${keys.length}</span>`;
    keys.forEach((k) => children.appendChild(renderNode(value[k], k)));
    const close = document.createElement('div');
    close.textContent = '}';
    el.appendChild(children);
    el.appendChild(close);
  } else {
    const t = value === null ? 'null' : typeof value === 'string' ? 's' : typeof value === 'number' ? 'n' : typeof value === 'boolean' ? 'b' : 'null';
    const display = typeof value === 'string' ? `"${escape(value)}"` : escape(String(value));
    el.innerHTML = `${label}<span class="type-${t}">${display}</span>`;
  }

  const toggle = el.querySelector(':scope > .toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      el.classList.toggle('collapsed');
      toggle.textContent = el.classList.contains('collapsed') ? '▸' : '▾';
    });
  }
  return el;
}

function refresh() {
  if (!input.value.trim()) {
    tree.innerHTML = '';
    setStatus('Paste JSON to render a collapsible tree');
    return;
  }
  try {
    const v = JSON.parse(input.value);
    tree.innerHTML = '';
    tree.appendChild(renderNode(v, undefined, true));
    setStatus('Valid JSON', 'success');
    applySearch();
  } catch (e) {
    setStatus(`Error: ${e.message}`, 'error');
  }
}

function applySearch() {
  const q = search.value.trim().toLowerCase();
  tree.querySelectorAll('.hit').forEach((el) => el.classList.remove('hit'));
  if (!q) return;
  tree.querySelectorAll('.key, [class^="type-"]').forEach((el) => {
    if (el.textContent.toLowerCase().includes(q)) {
      el.classList.add('hit');
      let p = el.parentElement;
      while (p && p !== tree) {
        p.classList.remove('collapsed');
        const t = p.querySelector(':scope > .toggle');
        if (t) t.textContent = '▾';
        p = p.parentElement;
      }
    }
  });
}

function toggleAll(collapsed) {
  tree.querySelectorAll('.node').forEach((n) => {
    const t = n.querySelector(':scope > .toggle');
    if (!t) return;
    n.classList.toggle('collapsed', collapsed);
    t.textContent = collapsed ? '▸' : '▾';
  });
}

input.addEventListener('input', refresh);
search.addEventListener('input', applySearch);
$('sample').addEventListener('click', () => { input.value = JSON.stringify(sample, null, 2); refresh(); });
$('expand').addEventListener('click', () => toggleAll(false));
$('collapse').addEventListener('click', () => toggleAll(true));
