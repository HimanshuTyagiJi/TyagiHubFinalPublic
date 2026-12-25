/* ── TyagiHub Base64 Encoder / Decoder Logic ── */
let currentMode = 'encode'; // 'encode' | 'decode'

/* Base64 Encode UTF-8 */
function utf8ToBase64(str) {
  return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match, p1) => {
    return String.fromCharCode('0x' + p1);
  }));
}

/* Base64 Decode UTF-8 */
function base64ToUtf8(str) {
  const cleanStr = str.trim().replace(/\s+/g, '');
  return decodeURIComponent(atob(cleanStr).split('').map(c => {
    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
  }).join(''));
}

/* Convert String process */
function processBase64() {
  const inputEl = document.getElementById('b64-input');
  const outputEl = document.getElementById('b64-output');
  if (!inputEl || !outputEl) return;

  const val = inputEl.value;
  if (!val) {
    outputEl.value = '';
    inputEl.classList.remove('error-state');
    updateStats(0, 0);
    return;
  }

  try {
    if (currentMode === 'encode') {
      const res = utf8ToBase64(val);
      outputEl.value = res;
      inputEl.classList.remove('error-state');
      updateStats(val.length, res.length);
    } else {
      const res = base64ToUtf8(val);
      outputEl.value = res;
      inputEl.classList.remove('error-state');
      updateStats(val.length, res.length);
    }
  } catch (err) {
    inputEl.classList.add('error-state');
    outputEl.value = '❌ Invalid Base64 input string!';
    updateStats(val.length, 0);
  }
}

/* Swap Input and Output */
function swapBase64() {
  const inputEl = document.getElementById('b64-input');
  const outputEl = document.getElementById('b64-output');
  if (!inputEl || !outputEl) return;

  const temp = inputEl.value;
  inputEl.value = outputEl.value.startsWith('❌') ? '' : outputEl.value;
  
  // Switch Mode automatically
  currentMode = currentMode === 'encode' ? 'decode' : 'encode';
  updateModeButtons();
  processBase64();
  b64Toast('🔄 Swapped Input and Output!');
}

/* Set Mode explicitly */
function setMode(mode, btn) {
  currentMode = mode;
  updateModeButtons();
  processBase64();
}

function updateModeButtons() {
  document.querySelectorAll('.b64-mode-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === currentMode);
  });
  const labelIn = document.getElementById('lbl-input');
  const labelOut = document.getElementById('lbl-output');
  if (labelIn && labelOut) {
    labelIn.textContent = currentMode === 'encode' ? 'Plain Text Input' : 'Base64 Input String';
    labelOut.textContent = currentMode === 'encode' ? 'Base64 Output' : 'Decoded Plain Text';
  }
}

/* Update Statistics */
function updateStats(inLen, outLen) {
  const statIn = document.getElementById('stat-in');
  const statOut = document.getElementById('stat-out');
  const statRatio = document.getElementById('stat-ratio');
  if (statIn) statIn.textContent = inLen + ' chars';
  if (statOut) statOut.textContent = outLen + ' chars';
  if (statRatio) {
    if (inLen > 0 && outLen > 0) {
      const ratio = ((outLen / inLen) * 100).toFixed(0);
      statRatio.textContent = ratio + '%';
    } else {
      statRatio.textContent = '0%';
    }
  }
}

/* Copy Output to Clipboard */
async function copyOutput() {
  const outputEl = document.getElementById('b64-output');
  if (!outputEl || !outputEl.value || outputEl.value.startsWith('❌')) {
    b64Toast('⚠️ Nothing to copy!');
    return;
  }
  try {
    await navigator.clipboard.writeText(outputEl.value);
    b64Toast('📋 Output copied to clipboard!');
  } catch (err) {
    b64Toast('⚠️ Copy failed.');
  }
}

/* Clear all fields */
function clearAll() {
  const inputEl = document.getElementById('b64-input');
  const outputEl = document.getElementById('b64-output');
  if (inputEl) { inputEl.value = ''; inputEl.classList.remove('error-state'); }
  if (outputEl) outputEl.value = '';
  updateStats(0, 0);
  b64Toast('🧹 Cleared all text.');
}

/* Handle File Upload encoding to Base64 */
function handleFileUpload(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const inputEl = document.getElementById('b64-input');
    if (inputEl) {
      inputEl.value = e.target.result;
      currentMode = 'decode'; // File data URIs can be decoded or inspected
      updateModeButtons();
      processBase64();
      b64Toast(`📄 File "${file.name}" loaded & encoded to Base64!`);
    }
  };
  reader.readAsDataURL(file);
}

/* FAQ Toggle */
function toggleFAQ(headerEl) {
  const item = headerEl.parentElement;
  const isActive = item.classList.contains('active');
  const parent = item.parentElement;
  if (parent) {
    parent.querySelectorAll('.b64-faq-item').forEach(i => i.classList.remove('active'));
  }
  if (!isActive) {
    item.classList.add('active');
  }
}

/* Toast Notification */
function b64Toast(msg) {
  const t = document.getElementById('b64-toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  processBase64();
});
