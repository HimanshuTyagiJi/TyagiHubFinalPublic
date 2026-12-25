/* ── TyagiHub Remove Extra Spaces Controller ── */
const OPTIONS = [
  { id:'trim',           label:'Trim Leading & Trailing',    desc:'Remove spaces at start and end of text',      default:true },
  { id:'double',         label:'Remove Double Spaces',        desc:'Collapse multiple spaces to single space',    default:true },
  { id:'trim-lines',     label:'Trim Each Line',              desc:'Remove spaces at start/end of every line',    default:true },
  { id:'blank-lines',    label:'Remove All Blank Lines',      desc:'Delete all empty lines',                      default:false },
  { id:'extra-blank',    label:'Reduce Multiple Blanks',      desc:'Collapse multiple blank lines to one',        default:true },
  { id:'tabs',           label:'Convert Tabs to Spaces',      desc:'Replace tab characters with spaces',          default:false },
  { id:'newline-space',  label:'Strip End-of-Line Spaces',    desc:'Remove trailing spaces before newlines',      default:true },
  { id:'nbsp',           label:'Replace Non-Breaking Spaces',  desc:'Convert &nbsp; to normal space',             default:false },
  { id:'punctuation',    label:'Fix Spacing After Punctuation',desc:'Ensure single space after . , ; : ! ?',     default:false },
  { id:'all-spaces',     label:'Remove ALL Spaces Entirely',   desc:'Strip every single space character',          default:false }
];

const state = {};
OPTIONS.forEach(o => { state[o.id] = o.default; });

function buildOptions() {
  const wrap = document.getElementById('rs-options');
  if (!wrap) return;
  wrap.innerHTML = OPTIONS.map(o => `
    <label class="rs-opt${state[o.id] ? ' active' : ''}" id="opt-wrap-${o.id}">
      <input type="checkbox" id="opt-${o.id}" ${state[o.id] ? 'checked' : ''} onchange="toggleOpt('${o.id}', this.checked)">
      <div class="rs-opt-info">
        <span class="rs-opt-name">${o.label}</span>
        <span class="rs-opt-desc">${o.desc}</span>
      </div>
    </label>
  `).join('');
}

function toggleOpt(id, checked) {
  state[id] = checked;
  const wrap = document.getElementById('opt-wrap-' + id);
  if (wrap) wrap.classList.toggle('active', checked);
  liveClean();
}

function selectAll(val) {
  OPTIONS.forEach(o => {
    state[o.id] = val;
    const inp = document.getElementById('opt-' + o.id);
    const wrap = document.getElementById('opt-wrap-' + o.id);
    if (inp) inp.checked = val;
    if (wrap) wrap.classList.toggle('active', val);
  });
  liveClean();
}

function liveClean() {
  const inp = document.getElementById('rs-input');
  const out = document.getElementById('rs-output');
  if (!inp || !out) return;

  let text = inp.value;
  const inStat = document.getElementById('in-stat');
  const outStat = document.getElementById('out-stat');
  if (inStat) inStat.textContent = text.length + ' chars';

  if (!text) {
    out.value = '';
    if (outStat) outStat.textContent = '0 chars';
    updateStats(0, 0);
    return;
  }

  // 1. Non-breaking spaces
  if (state['nbsp']) {
    text = text.replace(/\u00A0/g, ' ');
  }

  // 2. Tabs to spaces
  if (state['tabs']) {
    text = text.replace(/\t/g, ' ');
  }

  // 3. All spaces entirely
  if (state['all-spaces']) {
    text = text.replace(/ /g, '');
  }

  // 4. Double spaces
  if (state['double'] && !state['all-spaces']) {
    text = text.replace(/ {2,}/g, ' ');
  }

  // 5. Trim lines
  if (state['trim-lines']) {
    text = text.split('\n').map(l => l.trim()).join('\n');
  }

  // 6. Space before newline
  if (state['newline-space']) {
    text = text.replace(/[ \t]+$/gm, '');
  }

  // 7. Blank lines
  if (state['blank-lines']) {
    text = text.split('\n').filter(l => l.trim() !== '').join('\n');
  } else if (state['extra-blank']) {
    text = text.replace(/\n{3,}/g, '\n\n');
  }

  // 8. Punctuation spacing
  if (state['punctuation']) {
    text = text.replace(/([.,;:!?])(?=[a-zA-Z])/g, '$1 ');
  }

  // 9. Trim outer text
  if (state['trim']) {
    text = text.trim();
  }

  out.value = text;
  if (outStat) outStat.textContent = text.length + ' chars';
  updateStats(inp.value.length, text.length);
}

function updateStats(inLen, outLen) {
  const wrap = document.getElementById('rs-stats');
  if (!wrap) return;
  const removed = Math.max(0, inLen - outLen);
  wrap.innerHTML = `
    <div class="rs-stat">Original: <strong>${inLen} chars</strong></div>
    <div class="rs-stat">Cleaned: <strong>${outLen} chars</strong></div>
    <div class="rs-stat green">Removed Spaces/Chars: <strong>-${removed}</strong></div>
  `;
}

async function copyOutput() {
  const out = document.getElementById('rs-output');
  if (!out || !out.value) { ttToast('⚠️ Nothing to copy!'); return; }
  try {
    await navigator.clipboard.writeText(out.value);
    ttToast('📋 Cleaned text copied!');
  } catch(e) { ttToast('⚠️ Copy failed.'); }
}

function useOutput() {
  const inp = document.getElementById('rs-input');
  const out = document.getElementById('rs-output');
  if (!inp || !out) return;
  inp.value = out.value;
  liveClean();
  ttToast('🔄 Used cleaned text as input!');
}

function clearAll() {
  const inp = document.getElementById('rs-input');
  const out = document.getElementById('rs-output');
  if (inp) inp.value = '';
  if (out) out.value = '';
  liveClean();
  ttToast('🧹 Cleared text.');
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
  buildOptions();
  liveClean();
});
