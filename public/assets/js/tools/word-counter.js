/* ── TyagiHub Word Counter Controller ── */

function analyzeText() {
  const textEl = document.getElementById('wc-input');
  if (!textEl) return;

  const text = textEl.value;

  // 1. Basic Stats
  const charsWithSpaces = text.length;
  const charsNoSpaces = text.replace(/\s/g, '').length;
  
  const wordsArray = text.trim() ? text.trim().split(/\s+/).filter(Boolean) : [];
  const wordCount = wordsArray.length;

  const sentences = text.trim() ? text.split(/[.!?]+/).filter(s => s.trim().length > 0).length : 0;
  const paragraphs = text.trim() ? text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length : 0;
  const lines = text.length > 0 ? text.split('\n').length : 0;

  // Update DOM elements
  setElemText('stat-words', wordCount.toLocaleString());
  setElemText('stat-chars', charsWithSpaces.toLocaleString());
  setElemText('stat-sentences', sentences.toLocaleString());
  setElemText('stat-para', paragraphs.toLocaleString());

  setElemText('sub-chars-nospace', charsNoSpaces.toLocaleString() + ' (no spaces)');
  setElemText('sub-lines', lines.toLocaleString() + ' lines');

  // 2. Reading Speeds (WPM)
  // Silent: ~238 WPM, Aloud: ~183 WPM, Skim: ~700 WPM
  setElemText('read-silent', formatTime(wordCount / 238));
  setElemText('read-aloud', formatTime(wordCount / 183));
  setElemText('read-skim', formatTime(wordCount / 700));

  // 3. Custom Limit Progress
  updateLimitBar(charsWithSpaces);

  // 4. Keyword Density
  updateKeywordDensity(wordsArray);
}

function updateLimitBar(currentChars) {
  const limitInput = document.getElementById('wc-limit');
  if (!limitInput) return;
  const maxLimit = parseInt(limitInput.value, 10) || 1000;
  const pct = Math.min(100, Math.round((currentChars / maxLimit) * 100));

  const bar = document.getElementById('wc-limit-bar');
  const label = document.getElementById('wc-limit-val');
  if (bar) bar.style.width = pct + '%';
  if (label) label.textContent = `${currentChars} / ${maxLimit} (${pct}%)`;
}

function setLimitPreset(val) {
  const limitInput = document.getElementById('wc-limit');
  if (limitInput) {
    limitInput.value = val;
    analyzeText();
    ttToast(`🎯 Target limit set to ${val} characters`);
  }
}

function updateKeywordDensity(words) {
  const container = document.getElementById('wc-kw-body');
  if (!container) return;

  if (words.length === 0) {
    container.innerHTML = '<tr><td colspan="3" style="text-align:center; color:var(--w-muted); padding:1rem;">Type or paste text above to see keyword density statistics.</td></tr>';
    return;
  }

  // Stop words to ignore in density table
  const stopWords = new Set(['the','be','to','of','and','a','in','that','have','i','it','for','not','on','with','he','as','you','do','at','this','but','his','by','from','they','we','say','her','she','or','an','will','my','one','all','would','there','their','what','so','up','out','if','about','who','get','which','go','me','when','make','can','like','time','no','just','him','know','take','people','into','year','your','good','some','could','them','see','other','than','then','now','look','only','come','its','over','think','also','back','after','use','two','how','our','work','first','well','way','even','new','want','because','any','these','give','day','most','us']);

  const freqMap = {};
  let totalValidWords = 0;

  words.forEach(w => {
    const clean = w.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (clean.length > 2 && !stopWords.has(clean)) {
      freqMap[clean] = (freqMap[clean] || 0) + 1;
      totalValidWords++;
    }
  });

  const sorted = Object.entries(freqMap).sort((a, b) => b[1] - a[1]).slice(0, 5);

  if (sorted.length === 0) {
    container.innerHTML = '<tr><td colspan="3" style="text-align:center; color:var(--w-muted); padding:1rem;">No prominent keywords found.</td></tr>';
    return;
  }

  const maxCount = sorted[0][1];

  container.innerHTML = sorted.map(([word, count]) => {
    const density = ((count / words.length) * 100).toFixed(1);
    const barPct = Math.round((count / maxCount) * 100);
    return `
      <tr>
        <td class="wc-kw-word">${escapeHTML(word)}</td>
        <td><strong>${count}</strong> (${density}%)</td>
        <td>
          <div class="wc-kw-row">
            <div class="wc-kw-bar-wrap">
              <div class="wc-kw-bar" style="width:${barPct}%;"></div>
            </div>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function formatTime(minutes) {
  if (minutes <= 0) return '0 sec';
  const totalSeconds = Math.round(minutes * 60);
  if (totalSeconds < 60) return totalSeconds + ' sec';
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}m ${s}s`;
}

function setElemText(id, txt) {
  const el = document.getElementById(id);
  if (el) el.textContent = txt;
}

function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function copyText() {
  const textEl = document.getElementById('wc-input');
  if (!textEl || !textEl.value) { ttToast('⚠️ Nothing to copy!'); return; }
  try {
    await navigator.clipboard.writeText(textEl.value);
    ttToast('📋 Text copied to clipboard!');
  } catch(e) { ttToast('⚠️ Copy failed.'); }
}

function clearText() {
  const textEl = document.getElementById('wc-input');
  if (textEl) textEl.value = '';
  analyzeText();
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
  analyzeText();
});
