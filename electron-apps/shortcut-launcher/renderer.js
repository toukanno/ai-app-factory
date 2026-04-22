const listEl = document.getElementById('list');
const searchEl = document.getElementById('search');
const addBtn = document.getElementById('add');
const editor = document.getElementById('editor');
const fName = document.getElementById('f-name');
const fType = document.getElementById('f-type');
const fTarget = document.getElementById('f-target');
const fKey = document.getElementById('f-key');
const browseBtn = document.getElementById('browse');
const editorTitle = document.getElementById('editor-title');

let state = { shortcuts: [] };
let editingId = null;
let selectedIndex = 0;

function uid() { return Math.random().toString(36).slice(2, 9); }

function filtered() {
  const q = searchEl.value.trim().toLowerCase();
  if (!q) return state.shortcuts;
  return state.shortcuts.filter((s) =>
    s.name.toLowerCase().includes(q) || s.target.toLowerCase().includes(q)
  );
}

function render() {
  const items = filtered();
  listEl.innerHTML = '';
  if (!items.length) {
    listEl.innerHTML = `<li class="empty">No shortcuts. Press "+ New" to create one.</li>`;
    return;
  }
  items.forEach((s, i) => {
    const li = document.createElement('li');
    if (i === selectedIndex) li.classList.add('selected');
    li.innerHTML = `
      <span class="badge">${s.type}</span>
      <div style="flex:1">
        <div class="name">${s.name}</div>
        <div class="target">${s.target}</div>
      </div>
      ${s.hotkey ? `<span class="kbd">${s.hotkey}</span>` : ''}
      <div class="actions">
        <button data-act="edit">Edit</button>
        <button data-act="delete">Delete</button>
      </div>
    `;
    li.addEventListener('click', (e) => {
      const act = e.target?.dataset?.act;
      if (act === 'edit') { openEditor(s); return; }
      if (act === 'delete') { remove(s.id); return; }
      launch(s);
    });
    listEl.appendChild(li);
  });
}

async function load() {
  state = await window.launcher.list();
  render();
}

async function save() {
  await window.launcher.save(state);
  render();
}

function openEditor(s) {
  editingId = s?.id || null;
  editorTitle.textContent = editingId ? 'Edit shortcut' : 'New shortcut';
  fName.value = s?.name || '';
  fType.value = s?.type || 'url';
  fTarget.value = s?.target || '';
  fKey.value = s?.hotkey || '';
  editor.showModal();
}

async function launch(sc) {
  const r = await window.launcher.launch(sc);
  if (!r.ok) alert(`Failed to launch: ${r.error || 'unknown error'}`);
}

async function remove(id) {
  state.shortcuts = state.shortcuts.filter((s) => s.id !== id);
  await save();
}

addBtn.addEventListener('click', () => openEditor(null));

editor.addEventListener('close', async () => {
  if (editor.returnValue !== 'save') return;
  const sc = {
    id: editingId || uid(),
    name: fName.value.trim(),
    type: fType.value,
    target: fTarget.value.trim(),
    hotkey: fKey.value.trim().toLowerCase().slice(0, 1)
  };
  if (!sc.name || !sc.target) return;
  const idx = state.shortcuts.findIndex((s) => s.id === sc.id);
  if (idx >= 0) state.shortcuts[idx] = sc; else state.shortcuts.push(sc);
  await save();
});

browseBtn.addEventListener('click', async () => {
  const p = await window.launcher.pickFile();
  if (p) { fTarget.value = p; fType.value = 'file'; }
});

searchEl.addEventListener('input', () => { selectedIndex = 0; render(); });

document.addEventListener('keydown', (e) => {
  const items = filtered();
  if (editor.open) return;
  if (e.key === 'ArrowDown') { selectedIndex = Math.min(selectedIndex + 1, items.length - 1); render(); e.preventDefault(); }
  if (e.key === 'ArrowUp') { selectedIndex = Math.max(selectedIndex - 1, 0); render(); e.preventDefault(); }
  if (e.key === 'Enter' && items[selectedIndex]) { launch(items[selectedIndex]); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') { openEditor(null); e.preventDefault(); }
  const hk = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && e.shiftKey) {
    const match = state.shortcuts.find((s) => s.hotkey === hk);
    if (match) { launch(match); e.preventDefault(); }
  }
});

load();
