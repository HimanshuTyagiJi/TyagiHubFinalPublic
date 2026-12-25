/* ── TyagiHub Case Converter Logic ── */
const CASES = [
  { id:'upper',     name:'UPPERCASE',        desc:'ALL CHARACTERS UPPERCASE',     preview:'HELLO WORLD',      fn: t=>t.toUpperCase() },
  { id:'lower',     name:'lowercase',        desc:'all characters lowercase',     preview:'hello world',      fn: t=>t.toLowerCase() },
  { id:'title',     name:'Title Case',       desc:'Capitalize Each Word',         preview:'Hello World',      fn: toTitleCase },
  { id:'sentence',  name:'Sentence case',    desc:'First letter of sentence',    preview:'Hello world.',     fn: toSentenceCase },
  { id:'camel',     name:'camelCase',        desc:'First lower, rest capitalized',preview:'helloWorld',       fn: toCamelCase },
  { id:'pascal',    name:'PascalCase',       desc:'Every Word Capitalized',       preview:'HelloWorld',       fn: toPascalCase },
  { id:'snake',     name:'snake_case',       desc:'Joined with underscores',      preview:'hello_world',      fn: toSnakeCase },
  { id:'kebab',     name:'kebab-case',       desc:'Joined with hyphens',          preview:'hello-world',      fn: toKebabCase },
  { id:'const',     name:'CONSTANT_CASE',    desc:'Uppercase with underscores',   preview:'HELLO_WORLD',      fn: t=>toSnakeCase(t).toUpperCase() },
  { id:'dot',       name:'dot.case',         desc:'Joined with dots',             preview:'hello.world',      fn: t=>toSnakeCase(t).replace(/_/g,'.') },
  { id:'toggle',    name:'tOGGLE cASE',      desc:'Inverts character casing',    preview:'hELLO wORLD',      fn: toToggleCase },
  { id:'alternate', name:'AlTeRnAtE',       desc:'Alternating casing pattern',   preview:'HeLlO WoRlD',      fn: toAlternateCase }
];

let activeCase = 'upper';

function toTitleCase(t){ return t.replace(/\w\S*/g, w => w.charAt(0).toUpperCase()+w.substr(1).toLowerCase()); }
function toSentenceCase(t){ return t.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, c=>c.toUpperCase()); }
function toCamelCase(t){ return t.replace(/[^a-zA-Z0-9]+(.)/g,(_,c)=>c.toUpperCase()).replace(/^./,c=>c.toLowerCase()).replace(/[^a-zA-Z0-9]/g,''); }
function toPascalCase(t){ return t.replace(/[^a-zA-Z0-9]+(.)/g,(_,c)=>c.toUpperCase()).replace(/^./,c=>c.toUpperCase()).replace(/[^a-zA-Z0-9]/g,''); }
function toSnakeCase(t){ return t.trim().replace(/[^a-zA-Z0-9]+/g,'_').replace(/([a-z])([A-Z])/g,'$1_$2').toLowerCase().replace(/^_|_$/g,''); }
function toKebabCase(t){ return toSnakeCase(t).replace(/_/g,'-'); }
function toToggleCase(t){ return t.split('').map(c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase()).join(''); }
function toAlternateCase(t){ let i=0; return t.split('').map(c=>/[a-zA-Z]/.test(c)?(i++%2===0?c.toUpperCase():c.toLowerCase()):c).join(''); }

function buildGrid() {
  const grid = document.getElementById('cc-grid');
  if (!grid) return;
  grid.innerHTML = CASES.map(c => `
    <button class="cc-btn${c.id === activeCase ? ' active' : ''}" onclick="setCase('${c.id}')" id="btn-${c.id}">
      <span class="cc-btn-name">${c.name}</span>
      <span class="cc-btn-preview">${c.preview}</span>
      <span class="cc-btn-desc">${c.desc}</span>
    </button>
  `).join('');
}

function setCase(caseId) {
  activeCase = caseId;
  document.querySelectorAll('.cc-btn').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById('btn-' + caseId);
  if (btn) btn.classList.add('active');

  const badge = document.getElementById('active-badge');
  const badgeText = document.getElementById('active-badge-text');
  const found = CASES.find(c => c.id === caseId);
  if (badge && badgeText && found) {
    badgeText.textContent = found.name;
    badge.style.display = 'inline-flex';
  }

  convertAll();
}

function convertAll() {
  const inp = document.getElementById('cc-input');
  const out = document.getElementById('cc-output');
  if (!inp || !out) return;

  const text = inp.value;
  const inCount = document.getElementById('in-count');
  const outCount = document.getElementById('out-count');
  
  if (inCount) inCount.textContent = text.length + ' chars';

  if (!text) {
    out.value = '';
    if (outCount) outCount.textContent = '0 chars';
    return;
  }

  const found = CASES.find(c => c.id === activeCase);
  if (found) {
    const converted = found.fn(text);
    out.value = converted;
    if (outCount) outCount.textContent = converted.length + ' chars';
  }
}

async function copyOutput() {
  const out = document.getElementById('cc-output');
  if (!out || !out.value) { ttToast('⚠️ Nothing to copy!'); return; }
  try {
    await navigator.clipboard.writeText(out.value);
    ttToast('📋 Converted text copied!');
  } catch(e) { ttToast('⚠️ Copy failed.'); }
}

function swapIO() {
  const inp = document.getElementById('cc-input');
  const out = document.getElementById('cc-output');
  if (!inp || !out) return;
  inp.value = out.value;
  convertAll();
  ttToast('🔄 Swapped Input and Output!');
}

function clearAll() {
  const inp = document.getElementById('cc-input');
  const out = document.getElementById('cc-output');
  if (inp) inp.value = '';
  if (out) out.value = '';
  convertAll();
  ttToast('🧹 Cleared all text.');
}

function downloadResult() {
  const out = document.getElementById('cc-output');
  if (!out || !out.value) { ttToast('⚠️ Nothing to download!'); return; }
  const blob = new Blob([out.value], {type:'text/plain'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `case-converted-${activeCase}.txt`;
  a.click();
  ttToast('✅ Downloaded text file!');
}

function toggleFAQ(headerEl) {
  const item = headerEl.parentElement;
  const isActive = item.classList.contains('active');
  const parent = item.parentElement;
  if (parent) {
    parent.querySelectorAll('.tt-faq-item').forEach(i => i.classList.remove('active'));
  }
  if (!isActive) item.classList.add('active');
}

function ttToast(msg) {
  const t = document.getElementById('tt-toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  buildGrid();
  convertAll();
});
