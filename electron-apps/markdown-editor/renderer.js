const editor = document.getElementById('editor');
const preview = document.getElementById('preview');
const titleEl = document.getElementById('title');
const statusEl = document.getElementById('status');

let currentPath = null;
let dirty = false;

function escape(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderMarkdown(src) {
  const lines = src.split(/\r?\n/);
  const out = [];
  let i = 0;

  const inline = (s) => {
    s = escape(s);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2" />');
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    return s;
  };

  while (i < lines.length) {
    const line = lines[i];

    if (/^```/.test(line)) {
      const lang = line.slice(3).trim();
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) { buf.push(lines[i]); i++; }
      i++;
      out.push(`<pre><code class="lang-${escape(lang)}">${escape(buf.join('\n'))}</code></pre>`);
      continue;
    }

    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) { out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }

    if (/^\s*---\s*$/.test(line)) { out.push('<hr />'); i++; continue; }

    if (/^\s*>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      out.push(`<blockquote>${inline(buf.join('\n'))}</blockquote>`);
      continue;
    }

    if (/^\s*[-*+]\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        buf.push(`<li>${inline(lines[i].replace(/^\s*[-*+]\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ul>${buf.join('')}</ul>`);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        buf.push(`<li>${inline(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ol>${buf.join('')}</ol>`);
      continue;
    }

    if (line.trim() === '') { i++; continue; }

    const buf = [];
    while (i < lines.length && lines[i].trim() !== '' &&
           !/^(#{1,6})\s|^\s*[-*+]\s|^\s*\d+\.\s|^```|^\s*>\s?|^\s*---\s*$/.test(lines[i])) {
      buf.push(lines[i]); i++;
    }
    out.push(`<p>${inline(buf.join(' '))}</p>`);
  }

  return out.join('\n');
}

function update() {
  preview.innerHTML = renderMarkdown(editor.value);
  dirty = true;
  refreshStatus();
}

function refreshStatus() {
  const chars = editor.value.length;
  const words = editor.value.trim().split(/\s+/).filter(Boolean).length;
  statusEl.textContent = `${words} words · ${chars} chars${dirty ? ' · unsaved' : ''}`;
}

editor.addEventListener('input', update);

window.mdApi.onLoad(({ path, content }) => {
  currentPath = path;
  editor.value = content;
  titleEl.textContent = path ? path.split(/[\\/]/).pop() : 'Untitled.md';
  dirty = false;
  update();
  dirty = false;
  refreshStatus();
});

window.mdApi.onSaveRequest(async ({ saveAs }) => {
  const result = await window.mdApi.save(editor.value, saveAs);
  if (result?.ok) {
    currentPath = result.path;
    titleEl.textContent = result.path.split(/[\\/]/).pop();
    dirty = false;
    refreshStatus();
  }
});

update();
dirty = false;
refreshStatus();
