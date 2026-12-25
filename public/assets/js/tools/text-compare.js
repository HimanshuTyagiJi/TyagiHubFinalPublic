/* ── TyagiHub Text Compare Controller ── */

function liveCompare() {
  const left = document.getElementById('tc-left')?.value || '';
  const right = document.getElementById('tc-right')?.value || '';

  const ignoreCase = document.getElementById('opt-ignore-case')?.checked;
  const ignoreSpace = document.getElementById('opt-ignore-space')?.checked;

  // Toggle active class on option labels
  document.querySelectorAll('.tc-option').forEach(opt => {
    const chk = opt.querySelector('input');
    if (chk) opt.classList.toggle('active', chk.checked);
  });

  const leftLines = left.split('\n');
  const rightLines = right.split('\n');

  let added = 0;
  let removed = 0;
  let changed = 0;
  let unchanged = 0;

  const maxLines = Math.max(leftLines.length, rightLines.length);
  let leftHTML = '';
  let rightHTML = '';

  for (let i = 0; i < maxLines; i++) {
    let l = leftLines[i] !== undefined ? leftLines[i] : null;
    let r = rightLines[i] !== undefined ? rightLines[i] : null;

    if (l === null) {
      // Line added in modified text
      added++;
      leftHTML += `<div class="tc-line"><div class="tc-line-num"></div><div class="tc-line-text"></div></div>`;
      rightHTML += `<div class="tc-line added"><div class="tc-line-num">${i + 1}</div><div class="tc-line-text">+ ${escapeHTML(r)}</div></div>`;
    } else if (r === null) {
      // Line removed from original text
      removed++;
      leftHTML += `<div class="tc-line removed"><div class="tc-line-num">${i + 1}</div><div class="tc-line-text">- ${escapeHTML(l)}</div></div>`;
      rightHTML += `<div class="tc-line"><div class="tc-line-num"></div><div class="tc-line-text"></div></div>`;
    } else {
      let cmpL = l;
      let cmpR = r;
      if (ignoreCase) { cmpL = cmpL.toLowerCase(); cmpR = cmpR.toLowerCase(); }
      if (ignoreSpace) { cmpL = cmpL.replace(/\s+/g, ''); cmpR = cmpR.replace(/\s+/g, ''); }

      if (cmpL === cmpR) {
        unchanged++;
        leftHTML += `<div class="tc-line"><div class="tc-line-num">${i + 1}</div><div class="tc-line-text">${escapeHTML(l)}</div></div>`;
        rightHTML += `<div class="tc-line"><div class="tc-line-num">${i + 1}</div><div class="tc-line-text">${escapeHTML(r)}</div></div>`;
      } else {
        changed++;
        leftHTML += `<div class="tc-line changed"><div class="tc-line-num">${i + 1}</div><div class="tc-line-text">${escapeHTML(l)}</div></div>`;
        rightHTML += `<div class="tc-line changed"><div class="tc-line-num">${i + 1}</div><div class="tc-line-text">${escapeHTML(r)}</div></div>`;
      }
    }
  }

  const leftBody = document.getElementById('diff-left-body');
  const rightBody = document.getElementById('diff-right-body');
  if (leftBody) leftBody.innerHTML = leftHTML;
  if (rightBody) rightBody.innerHTML = rightHTML;

  updateStats(added, removed, changed, unchanged);
}

function updateStats(added, removed, changed, unchanged) {
  const wrap = document.getElementById('tc-stats');
  if (!wrap) return;
  wrap.innerHTML = `
    <div class="tc-stat added">Added Lines: <strong>+${added}</strong></div>
    <div class="tc-stat removed">Removed Lines: <strong>-${removed}</strong></div>
    <div class="tc-stat changed">Modified Lines: <strong>~${changed}</strong></div>
    <div class="tc-stat">Unchanged Lines: <strong>${unchanged}</strong></div>
  `;
}

function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function swapTexts() {
  const left = document.getElementById('tc-left');
  const right = document.getElementById('tc-right');
  if (!left || !right) return;
  const temp = left.value;
  left.value = right.value;
  right.value = temp;
  liveCompare();
  ttToast('🔄 Swapped Left and Right texts!');
}

async function copyDiff() {
  const leftBody = document.getElementById('diff-left-body')?.innerText || '';
  const rightBody = document.getElementById('diff-right-body')?.innerText || '';
  const fullDiff = `=== ORIGINAL TEXT ===\n${leftBody}\n\n=== MODIFIED TEXT ===\n${rightBody}`;
  
  try {
    await navigator.clipboard.writeText(fullDiff);
    ttToast('📋 Diff report copied to clipboard!');
  } catch (e) { ttToast('⚠️ Copy failed.'); }
}

function clearAll() {
  const left = document.getElementById('tc-left');
  const right = document.getElementById('tc-right');
  if (left) left.value = '';
  if (right) right.value = '';
  liveCompare();
  ttToast('🧹 Cleared text comparison.');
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
  liveCompare();
});
