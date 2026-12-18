/* Pure utilities; usable by the browser and Node tests. */
export function decodeJwt(token) {
  const parts = token.trim().split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts.every(p => /^[A-Za-z0-9_-]*$/.test(p))) {
    throw new Error('3つの Base64URL セグメントを持つ JWT を入力してください。');
  }
  function decode(segment) {
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  }
  const header = decode(parts[0]), payload = decode(parts[1]);
  if (!header || typeof header !== 'object' || Array.isArray(header) ||
      !payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('ヘッダーとペイロードは JSON オブジェクトである必要があります。');
  }
  return {header, payload};
}

export function generateUuids(amount, random = globalThis.crypto) {
  if (!Number.isInteger(amount) || amount < 1 || amount > 100) throw new Error('1〜100 の整数を指定してください。');
  return Array.from({length: amount}, () => {
    const b = random.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    const h = Array.from(b, n => n.toString(16).padStart(2, '0')).join('');
    return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-');
  });
}

export function diffJson(before, after) {
  const changes = [];
  const pointer = key => String(key).replace(/~/g,'~0').replace(/\//g,'~1');
  const object = x => x !== null && typeof x === 'object';
  function walk(a, b, path) {
    if (Object.is(a,b)) return;
    if (object(a) && object(b) && Array.isArray(a) === Array.isArray(b)) {
      const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
      for (const key of keys) {
        const p = path + '/' + pointer(key);
        if (!Object.hasOwn(a,key)) changes.push({type:'追加',path:p,after:b[key]});
        else if (!Object.hasOwn(b,key)) changes.push({type:'削除',path:p,before:a[key]});
        else walk(a[key],b[key],p);
      }
    } else changes.push({type:'変更',path,before:a,after:b});
  }
  walk(JSON.parse(before), JSON.parse(after), '');
  return changes;
}

export function makeCron({minute, hour, day, month, weekday}) {
  const validate = (value, min, max) => {
    const input = String(value).trim();
    if (!input || !input.split(',').every(part => {
      const match = /^(\*|\d+|\d+-\d+)(?:\/(\d+))?$/.exec(part);
      if (!match) return false;
      const [base, step] = [match[1], match[2]];
      if (step && (+step < 1 || +step > max-min+1 || /^\d+$/.test(base))) return false;
      if (base === '*') return true;
      const values = base.split('-').map(Number);
      return values.every(v=>v>=min&&v<=max) && (values.length===1 || values[0]<=values[1]);
    })) throw new Error(`範囲 ${min}〜${max} の値、*、リスト、範囲、ステップを指定してください。`);
    return input;
  };
  return [[minute,0,59],[hour,0,23],[day,1,31],[month,1,12],[weekday,0,6]].map(args=>validate(...args)).join(' ');
}

/* Conservative layout formatter for simple queries. Quotes and comments are
   left intact. Doesn't validate SQL syntax or rewrite/execute queries. */
export function formatSql(sql) {
  const input = sql.trim();
  if (!input) throw new Error('SQL を入力してください。');
  // Unsupported quoting modes can change comment/literal boundaries.
  if (/\$[A-Za-z_0-9]*\$|\\|\[|\]|\bq'/i.test(input)) {
    throw new Error('この簡易フォーマッターは特殊な引用構文・バックスラッシュ・角括弧に対応していません。');
  }
  const tokens = [];
  const re = /--[^\r\n]*|#[^\r\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`|[A-Za-z_][A-Za-z_0-9$]*|\s+|[^\s]/gy;
  let match, depth=0, out='', prev='', pendingSpace=false;
  while ((match=re.exec(input))) tokens.push(match[0]);
  const clauses = new Set(['SELECT','FROM','WHERE','HAVING','LIMIT','OFFSET','VALUES','SET','RETURNING','UNION','JOIN','ON','AND','OR','GROUP','ORDER','LEFT','RIGHT','INNER','OUTER','CROSS','FULL']);
  for (const token of tokens) {
    if (/^\s+$/.test(token)) { pendingSpace=true; continue; }
    if (token === "'" || token === '"' || token === '`' || (prev==='/' && token==='*')) throw new Error('閉じられていない引用符またはコメントです。');
    if (token === ')') depth=Math.max(0,depth-1);
    const keyword = token.toUpperCase();
    const joinContinuation = /^(LEFT|RIGHT|INNER|OUTER|CROSS|FULL)$/.test(prev.toUpperCase()) && /^(JOIN|OUTER)$/.test(keyword);
    if (pendingSpace && depth===0 && clauses.has(keyword) && !joinContinuation && out && !out.endsWith('\n') && prev!=='.') out += '\n';
    else if (pendingSpace && out && !out.endsWith('\n')) out += ' ';
    out += token;
    if (/^--|^#/.test(token)) out += '\n';
    if (token === '(') depth++;
    pendingSpace=false; prev=token;
  }
  return out.trim();
}
