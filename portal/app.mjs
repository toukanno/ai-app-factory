import {decodeJwt, generateUuids, diffJson, makeCron, formatSql} from './tools.mjs';
const $ = id => document.getElementById(id);
const source = 'https://github.com/toukanno/ai-app-factory/tree/main/';
const textarea = (id,label,placeholder='') => ({id,label,placeholder,kind:'textarea'});
const field = (id,label,value,kind='text') => ({id,label,value,kind});
const builtins = [
  {id:'jwt',name:'JWT デコーダー',symbol:'JWT',description:'ヘッダーとペイロードをローカルでデコード。署名の検証は行いません。',fields:[textarea('token','JWT','eyJ...')],run:v=>JSON.stringify(decodeJwt(v.token),null,2)},
  {id:'uuid',name:'UUID 生成',symbol:'ID',description:'暗号学的乱数を使い UUID v4 を最大100件生成。',fields:[{...field('amount','生成数',1,'number'),min:1,max:100}],run:v=>generateUuids(Number(v.amount)).join('\n')},
  {id:'json-diff',name:'JSON 差分比較',symbol:'±',description:'2つの JSON の追加・削除・変更を JSON Pointer で表示。配列はインデックス単位で比較します。',fields:[textarea('before','変更前','{"name":"before"}'),textarea('after','変更後','{"name":"after"}')],run:v=>{const result=diffJson(v.before,v.after);return result.length?JSON.stringify(result,null,2):'差分はありません。';}},
  {id:'cron',name:'Cron 式ジェネレーター',symbol:'⏱',description:'標準5フィールドの cron 式を生成。曜日は0（日）〜6（土）。日と曜日を同時に制限した場合の挙動は実行環境を確認してください。',fields:[field('minute','分','0'),field('hour','時','9'),field('day','日','*'),field('month','月','*'),field('weekday','曜日','1-5')],run:makeCron},
  {id:'sql',name:'SQL 簡易整形',symbol:'SQL',description:'基本的な SQL 句の前で改行します。構文解析・実行・方言変換は行いません。特殊な引用構文は非対応です。',fields:[textarea('sql','SQL','SELECT id, name FROM users WHERE active = 1 ORDER BY id;')],run:v=>formatSql(v.sql)}
].map(t=>({...t,type:'web'}));
const links = [
 ['regex-tester','正規表現テスト','.*','マッチ・置換・キャプチャグループを確認','web'],
 ['json-viewer','JSON ビューアー','{}','ツリー表示・キーと値の検索','web'],
 ['base64-encoder','Base64 変換','64','テキスト・ファイルのエンコードとデコード','web'],
 ['markdown-editor','Markdown エディター','MD','リアルタイムプレビュー付きエディター','desktop'],
 ['shortcut-launcher','ショートカットランチャー','↗','URL・ファイル・コマンドの起動','desktop'],
 ['image-compressor','画像圧縮','IMG','画像の圧縮・リサイズ','desktop'],
 ['json-formatter','JSON フォーマッター','{}','整形・圧縮・キー順序の変更','desktop'],
 ['css-inspector','CSS Inspector','CSS','要素の CSS 情報をホバーで確認','extension'],
 ['margin-padding-viewer','Margin / Padding Viewer','BOX','ボックスモデルを可視化','extension'],
 ['font-size-viewer','Font Size Viewer','Aa','文字サイズ・行間・フォントの確認','extension'],
 ['color-picker','Color Picker','HEX','画面上の色を取得・コピー','extension']
].map(([id,name,symbol,description,type])=>({id,name,symbol,description,type,url:type==='web'?'web-tools/'+id+'/index.html':source+(type==='desktop'?'electron-apps/':'chrome-extensions/')+id}));
const tools=[...builtins,...links];
let selected=null, category='all';
function node(tag, text, cls) {const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
function renderCatalog() {
  const query=$('search').value.trim().toLowerCase();
  const matches=tools.filter(t=>(category==='all'||t.type===category)&&[t.name,t.id,t.description].join(' ').toLowerCase().includes(query));
  $('tools').replaceChildren();
  for(const t of matches) {
    const card=node(t.url?'a':'button',undefined,'tool-card');
    if(t.url){card.href=t.url;}else{card.type='button';card.addEventListener('click',()=>openTool(t));}
    const content=node('div');
    content.append(node('strong',t.name),node('p',t.description),node('span',t.type==='web'?'Web · 開く':t.type==='desktop'?'Desktop · ソース / セットアップ':'Extension · ソース / セットアップ','type'));
    card.append(node('span',t.symbol,'tool-symbol'),content);$('tools').append(card);
  }
  $('empty').hidden=matches.length!==0;
}
function clearResult(){$('output').value='';$('copy').disabled=true;showStatus('');}
function showStatus(message,error=false){$('status').textContent=message;$('status').className=error?'error':'';}
function openTool(t){
  selected=t;$('tool-title').textContent=t.name;$('tool-description').textContent=t.description;
  $('fields').replaceChildren();$('fields').className=t.id==='cron'?'field-grid':'';
  for(const f of t.fields){
    const wrap=node('div');const label=node('label',f.label);label.htmlFor='f-'+f.id;
    const input=node(f.kind==='textarea'?'textarea':'input');input.id='f-'+f.id;input.name=f.id;input.required=true;
    if(f.kind==='textarea')input.rows=5;else input.type=f.kind;
    if(f.placeholder)input.placeholder=f.placeholder;
    if(f.value!==undefined){input.defaultValue=f.value;input.value=f.value;}
    if(f.min!==undefined)input.min=f.min;if(f.max!==undefined)input.max=f.max;
    input.autocomplete='off';input.spellcheck=false;
    wrap.append(label,input);$('fields').append(wrap);
  }
  clearResult();$('workspace').hidden=false;$('tool-title').focus();$('workspace').scrollIntoView({block:'start'});
}
$('search').addEventListener('input',renderCatalog);
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(other=>other.setAttribute('aria-pressed',String(other===b)));renderCatalog();}));
$('tool-form').addEventListener('submit',e=>{
  e.preventDefault();if(!selected)return;clearResult();
  try{const values=Object.fromEntries(new FormData(e.currentTarget));$('output').value=selected.run(values);$('copy').disabled=false;showStatus('処理が完了しました。');}
  catch(err){showStatus(err instanceof Error?err.message:'処理に失敗しました。',true);}
});
$('clear').addEventListener('click',()=>{$('tool-form').reset();clearResult();});
$('close-tool').addEventListener('click',()=>{selected=null;$('fields').replaceChildren();clearResult();$('workspace').hidden=true;$('search').focus();});
$('copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText($('output').value);showStatus('コピーしました。');}
  catch{ $('output').focus();$('output').select();showStatus('自動コピーできないため、選択された結果を手動でコピーしてください。'); }
});
renderCatalog();
