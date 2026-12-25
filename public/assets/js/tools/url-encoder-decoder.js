/* ── TyagiHub URL Encoder / Decoder Logic ── */
let urlMode = 'encode-comp'; // 'encode-comp' | 'encode-full' | 'decode'

function processUrl() {
  const inputEl = document.getElementById('url-input');
  const outputEl = document.getElementById('url-output');
  if (!inputEl || !outputEl) return;

  const val = inputEl.value;
  if (!val) {
    outputEl.value = '';
    updateStats(0, 0);
    return;
  }

  try {
    let res = '';
    if (urlMode === 'encode-comp') {
      res = encodeURIComponent(val);
    } else if (urlMode === 'encode-full') {
      res = encodeURI(val);
    } else {
      res = decodeURIComponent(val.replace(/\+/g, ' '));
    }
    outputEl.value = res;
    updateStats(val.length, res.length);
  } catch (err) {
    outputEl.value = '❌ Invalid percent-encoded URL string!';
    updateStats(val.length, 0);
  }
}

function setUrlMode(mode, btn) {
  urlMode = mode;
  document.querySelectorAll('.url-mode-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  
  const lblIn = document.getElementById('lbl-url-in');
  const lblOut = document.getElementById('lbl-url-out');
  if (lblIn && lblOut) {
    if (mode === 'decode') {
      lblIn.textContent = 'Encoded URL String';
      lblOut.textContent = 'Decoded Plain Text / URL';
    } else if (mode === 'encode-full') {
      lblIn.textContent = 'Raw Website URL';
      lblOut.textContent = 'Encoded Full URL';
    } else {
      lblIn.textContent = 'Query Component String';
      lblOut.textContent = 'Encoded Component String';
    }
  }
  processUrl();
}

function swapUrl() {
  const inputEl = document.getElementById('url-input');
  const outputEl = document.getElementById('url-output');
  if (!inputEl || !outputEl) return;

  const temp = inputEl.value;
  inputEl.value = outputEl.value.startsWith('❌') ? '' : outputEl.value;
  
  urlMode = urlMode === 'decode' ? 'encode-comp' : 'decode';
  document.querySelectorAll('.url-mode-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === urlMode);
  });
  
  processUrl();
  urlToast('🔄 Swapped Input and Output!');
}

function updateStats(inLen, outLen) {
  const statIn = document.getElementById('url-stat-in');
  const statOut = document.getElementById('url-stat-out');
  const statEncoded = document.getElementById('url-stat-encoded');
  if (statIn) statIn.textContent = inLen + ' chars';
  if (statOut) statOut.textContent = outLen + ' chars';
  if (statEncoded) {
    const inputVal = document.getElementById('url-input')?.value || '';
    const matches = inputVal.match(/%[0-9a-fA-F]{2}/g);
    statEncoded.textContent = matches ? matches.length + ' sequences' : '0 sequences';
  }
}

async function copyUrlOutput() {
  const outputEl = document.getElementById('url-output');
  if (!outputEl || !outputEl.value || outputEl.value.startsWith('❌')) {
    urlToast('⚠️ Nothing to copy!');
    return;
  }
  try {
    await navigator.clipboard.writeText(outputEl.value);
    urlToast('📋 Output copied to clipboard!');
  } catch (err) {
    urlToast('⚠️ Copy failed.');
  }
}

function clearUrlAll() {
  const inputEl = document.getElementById('url-input');
  const outputEl = document.getElementById('url-output');
  if (inputEl) inputEl.value = '';
  if (outputEl) outputEl.value = '';
  updateStats(0, 0);
  urlToast('🧹 Cleared all text.');
}

function insertRefChar(code) {
  const inputEl = document.getElementById('url-input');
  if (!inputEl) return;
  inputEl.value += code;
  processUrl();
  urlToast(`Inserted ${code}`);
}

function toggleFAQ(headerEl) {
  const item = headerEl.parentElement;
  const isActive = item.classList.contains('active');
  const parent = item.parentElement;
  if (parent) {
    parent.querySelectorAll('.url-faq-item').forEach(i => i.classList.remove('active'));
  }
  if (!isActive) {
    item.classList.add('active');
  }
}

function urlToast(msg) {
  const t = document.getElementById('url-toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  processUrl();
});
