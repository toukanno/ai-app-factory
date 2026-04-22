const $ = (id) => document.getElementById(id);
const pattern = $('pattern');
const flags = $('flags');
const input = $('input');
const status = $('status');
const highlight = $('highlight');
const matches = $('matches');
const count = $('count');
const replace = $('replace');
const replaced = $('replaced');

function escape(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function setStatus(msg, kind) {
  status.textContent = msg;
  status.className = `status ${kind || ''}`;
}

function run() {
  const pat = pattern.value;
  const text = input.value;
  const flg = /g/.test(flags.value) ? flags.value : flags.value + 'g';

  if (!pat) {
    setStatus('Enter a pattern');
    highlight.innerHTML = escape(text);
    matches.innerHTML = '';
    count.textContent = '';
    replaced.textContent = '';
    return;
  }

  let regex;
  try { regex = new RegExp(pat, flg); }
  catch (e) {
    setStatus(`Invalid regex: ${e.message}`, 'error');
    highlight.innerHTML = escape(text);
    matches.innerHTML = '';
    count.textContent = '';
    replaced.textContent = '';
    return;
  }

  let parts = [];
  let last = 0;
  const all = [];
  let m;
  let guard = 0;
  while ((m = regex.exec(text)) !== null) {
    if (guard++ > 10000) break;
    parts.push(escape(text.slice(last, m.index)));
    parts.push(`<mark>${escape(m[0])}</mark>`);
    last = m.index + m[0].length;
    all.push(m);
    if (m[0] === '') regex.lastIndex++;
  }
  parts.push(escape(text.slice(last)));
  highlight.innerHTML = parts.join('');

  count.textContent = `${all.length} match${all.length === 1 ? '' : 'es'}`;
  setStatus(all.length ? `Found ${all.length}` : 'No matches', all.length ? 'success' : '');

  matches.innerHTML = '';
  all.slice(0, 200).forEach((m, i) => {
    const row = document.createElement('div');
    row.className = 'match';
    const groupsHtml = m.length > 1
      ? `<div class="groups">${m.slice(1).map((g, gi) => `<span>$${gi + 1}</span>=${escape(g ?? '')}`).join(' · ')}</div>`
      : '';
    row.innerHTML = `
      <span class="idx">#${i + 1}</span>
      <span class="pos">@${m.index}</span>
      <span class="val">${escape(m[0])}</span>
      ${groupsHtml}
    `;
    matches.appendChild(row);
  });

  try {
    replaced.textContent = text.replace(regex, replace.value);
  } catch (e) {
    replaced.textContent = `Replace error: ${e.message}`;
  }
}

[pattern, flags, input, replace].forEach((el) => el.addEventListener('input', run));
run();
