/* ── TyagiHub QR Generator Controller ── */
let qrType = 'url', qrEC = 'L', logoData = null, qrReady = false;

/* Dynamic Type Titles mapping */
const TYPE_TITLES = {
  'url':       'Website & Destination URL Link',
  'pdf':       'PDF Document & Menu Link',
  'multi-url': 'Multi-URL Landing Destination',
  'vcard':     'vCard Business Contact Card',
  'text':      'Plain Text Note & Instructions',
  'app':       'App Store & Play Store Download',
  'sms':       'Pre-formatted SMS Message',
  'email':     'Pre-filled Email Outreach',
  'call':      'Click to Call Phone Number',
  'social':    'Social Media Profile Link',
  'wifi':      'Instant Wi-Fi Network Access',
  'location':  'GPS Map Pin Coordinates',
  'upi':       'UPI Mobile Payment Link'
};

/* Color Presets */
const PRESETS = [
  {fg:'#000000',bg:'#ffffff',l:'Classic'},
  {fg:' #005B99',bg:'#1a1d2e',l:'TyagiHub Gold'},
  {fg:'#0284c7',bg:'#f0f9ff',l:'Ocean Blue'},
  {fg:'#059669',bg:'#ecfdf5',l:'Emerald'},
  {fg:'#e11d48',bg:'#fff1f2',l:'Crimson'},
  {fg:'#7c3aed',bg:'#f5f3ff',l:'Purple'},
  {fg:'#ffffff',bg:'#111827',l:'Dark Mode'}
];

// Initialize preset dots in custom color drawer
(function initPresets() {
  const w = document.getElementById('qr-presets');
  if(!w) return;
  PRESETS.forEach((p,i) => {
    const d = document.createElement('div');
    d.className = 'qr-preset-dot' + (i===0?' selected':'');
    d.title = p.l;
    d.style.background = `linear-gradient(135deg,${p.fg} 50%,${p.bg} 50%)`;
    d.onclick = () => {
      document.querySelectorAll('.qr-preset-dot').forEach(x=>x.classList.remove('selected'));
      d.classList.add('selected');
      document.getElementById('qr-fg').value = p.fg;
      document.getElementById('qr-bg').value = p.bg;
      updateClr('fg'); updateClr('bg');
      autoGen();
    };
    w.appendChild(d);
  });
})();

function updateClr(w) {
  const id  = w==='fg' ? 'qr-fg' : 'qr-bg';
  const lbl = w==='fg' ? 'fg-lbl': 'bg-lbl';
  const el = document.getElementById(lbl);
  if(el) el.textContent = document.getElementById(id).value;
}

/* Apply color preset from left block */
function applyQuickColor(fg, bg, el) {
  document.querySelectorAll('.qr-preset-card').forEach(t=>t.classList.remove('active'));
  if(el) el.classList.add('active');
  const fgEl = document.getElementById('qr-fg');
  const bgEl = document.getElementById('qr-bg');
  if(fgEl) fgEl.value = fg;
  if(bgEl) bgEl.value = bg;
  updateClr('fg'); updateClr('bg');
  autoGen();
}

/* Toggle Custom Colors Drawer */
function toggleColorDrawer() {
  const drawer = document.getElementById('qr-custom-drawer');
  if(drawer) {
    const open = drawer.classList.toggle('open');
    const toggle = document.getElementById('qr-advanced-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
    if (window.matchMedia('(max-width: 599px)').matches) {
      if (open) drawer.scrollIntoView({ block: 'start', behavior: 'auto' });
      else if (toggle) {
        toggle.focus({ preventScroll: true });
        toggle.scrollIntoView({ block: 'center', behavior: 'auto' });
      }
    }
  }
}

/* ── Type Switch ── */
function switchType(t, btn) {
  qrType = t;
  
  // Update Tab buttons active state
  document.querySelectorAll('.qr-tab-btn').forEach(b=>b.classList.remove('active'));
  const activeTab = btn || document.querySelector('.qr-tab-btn[data-type="' + t + '"]');
  if(activeTab) activeTab.classList.add('active');
  const mobileSelect = document.getElementById('qr-type-select');
  if (mobileSelect) mobileSelect.value = t;
  
  // Update Dynamic Heading
  const heading = document.getElementById('qr-dynamic-heading');
  if(heading && TYPE_TITLES[t]) {
    heading.textContent = TYPE_TITLES[t];
  }

  // Switch form visibility
  document.querySelectorAll('.qr-form').forEach(f=>f.classList.remove('active'));
  const targetForm = document.getElementById('form-'+t);
  if(targetForm) targetForm.classList.add('active');
  
  autoGen();
}

/* ── Build QR Data String ── */
function buildStr() {
  const v = id => document.getElementById(id)?.value.trim() || '';
  switch(qrType) {
    case 'url':       return v('url-link') || null;
    case 'pdf':       return v('pdf-url') || null;
    case 'multi-url': return v('multi-url-1') || null;
    case 'vcard': {
      const fn = v('vc-first'); if(!fn) return null;
      const ln = v('vc-last');
      const l = ['BEGIN:VCARD','VERSION:3.0',`N:${ln};${fn};;;`,`FN:${fn} ${ln}`.trim()];
      if(v('vc-phone')) l.push(`TEL:${v('vc-phone')}`);
      if(v('vc-email')) l.push(`EMAIL:${v('vc-email')}`);
      if(v('vc-org'))   l.push(`ORG:${v('vc-org')}`);
      if(v('vc-title')) l.push(`TITLE:${v('vc-title')}`);
      l.push('END:VCARD');
      return l.join('\n');
    }
    case 'text':      return v('plain-text') || null;
    case 'app':       return v('app-url') || null;
    case 'sms': {
      const ph = v('sms-phone'); if(!ph) return null;
      const m = v('sms-msg');
      return `sms:${ph}${m?'?body='+encodeURIComponent(m):''}`;
    }
    case 'email': {
      const to = v('email-to'); if(!to) return null;
      let s = `mailto:${to}?`;
      const sub = encodeURIComponent(v('email-sub'));
      const cc  = encodeURIComponent(v('email-cc'));
      if(sub) s+=`subject=${sub}&`;
      if(cc)  s+=`cc=${cc}&`;
      return s.replace(/[&?]$/,'');
    }
    case 'call':      { const ph=v('call-phone'); return ph?`tel:${ph}`:null; }
    case 'social': {
      const handle = v('social-handle');
      const platform = v('social-platform') || 'instagram';
      if(!handle) return null;
      const clean = handle.replace(/^@/,'');
      if(platform==='instagram') return `https://instagram.com/${clean}`;
      if(platform==='facebook')  return `https://facebook.com/${clean}`;
      if(platform==='youtube')   return `https://youtube.com/@${clean}`;
      if(platform==='linkedin')  return `https://linkedin.com/in/${clean}`;
      if(platform==='twitter')   return `https://x.com/${clean}`;
      return `https://${platform}.com/${clean}`;
    }
    case 'wifi': {
      const ssid = v('wifi-ssid'); if(!ssid) return null;
      return `WIFI:T:${v('wifi-enc')};S:${ssid};P:${v('wifi-pass')};H:${v('wifi-hidden')};;`;
    }
    case 'location': {
      const la=v('loc-lat'),ln=v('loc-lng');
      return (la&&ln)?`geo:${la},${ln}`:null;
    }
    case 'upi': {
      const id=v('upi-id'); if(!id) return null;
      let s=`upi://pay?pa=${encodeURIComponent(id)}`;
      if(v('upi-name')) s+=`&pn=${encodeURIComponent(v('upi-name'))}`;
      return s;
    }
    default: return null;
  }
}

/* ── Generate QR ── */
function generateQR() {
  const data = buildStr();
  if(!data) {
    const wrap = document.getElementById('qr-canvas-wrap');
    if (wrap) {
      wrap.querySelector('#qr-inner')?.remove();
      wrap.style.background = '';
    }
    const ph = document.getElementById('qr-ph');
    const logo = document.getElementById('qr-logo-img');
    if (ph) ph.style.display = '';
    if (logo) logo.style.display = 'none';
    qrReady = false;
    setExport(false);
    return;
  }

  const fg   = document.getElementById('qr-fg')?.value || '#000000';
  const bg   = document.getElementById('qr-bg')?.value || '#ffffff';
  const size = parseInt(document.getElementById('qr-size')?.value || '256');
  const ecMap = {L:QRCode.CorrectLevel.L,M:QRCode.CorrectLevel.M,Q:QRCode.CorrectLevel.Q,H:QRCode.CorrectLevel.H};

  const wrap = document.getElementById('qr-canvas-wrap');
  if(!wrap) return;

  // Clear placeholder & existing QR inner
  const ph = document.getElementById('qr-ph');
  if(ph) ph.style.display = 'none';
  wrap.querySelector('#qr-inner')?.remove();

  const inner = document.createElement('div');
  inner.id = 'qr-inner';
  const logoImg = wrap.querySelector('#qr-logo-img');
  wrap.insertBefore(inner, logoImg);

  try {
    new QRCode(inner, {
      text: data, width: size, height: size,
      colorDark: fg, colorLight: bg,
      correctLevel: ecMap[qrEC] || QRCode.CorrectLevel.L
    });

    wrap.style.background = bg;

    if(logoData && logoImg) { 
      logoImg.src = logoData; 
      logoImg.style.display = 'block'; 
    } else if(logoImg) { 
      logoImg.style.display = 'none'; 
    }

    qrReady = true;
    setExport(true);
  } catch(err) {
    inner.remove();
    if (ph) ph.style.display = '';
    if (logoImg) logoImg.style.display = 'none';
    qrReady = false;
    setExport(false);
    qrToast('Unable to generate QR. Try shorter content.');
    console.error("QR Generation error:", err);
  }
}

let _timer;
function autoGen() {
  clearTimeout(_timer);
  _timer = setTimeout(generateQR, 300);
}

/* ── Error Correction ── */
function setEC(l, btn) {
  qrEC = l;
  document.querySelectorAll('.qr-ec-btn').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  if(qrReady) generateQR();
}

/* ── Logo Upload ── */
function handleLogo(inp) {
  const f = inp.files[0]; if(!f) return;
  const r = new FileReader();
  r.onload = e => {
    logoData = e.target.result;
    const fn = document.getElementById('logo-fn');
    if(fn) {
      fn.textContent = f.name;
      fn.style.display = 'block';
    }
    if(qrReady) generateQR();
    qrToast('🖼️ Center Logo attached successfully!');
  };
  r.readAsDataURL(f);
}

function removeLogo() {
  logoData = null;
  const fileInp = document.getElementById('logo-file');
  if(fileInp) fileInp.value = '';
  const fn = document.getElementById('logo-fn');
  if(fn) { fn.style.display='none'; fn.textContent=''; }
  const logoImg = document.getElementById('qr-logo-img');
  if(logoImg) logoImg.style.display='none';
  if(qrReady) generateQR();
}

/* ── Geolocation ── */
function getGeoLoc() {
  if(!navigator.geolocation) { qrToast('❌ Geolocation not supported by browser.'); return; }
  navigator.geolocation.getCurrentPosition(p=>{
    const lat = document.getElementById('loc-lat');
    const lng = document.getElementById('loc-lng');
    if(lat) lat.value = p.coords.latitude.toFixed(6);
    if(lng) lng.value = p.coords.longitude.toFixed(6);
    autoGen();
    qrToast('📍 GPS Location captured!');
  }, ()=>qrToast('❌ Geolocation permission denied.'));
}

/* ── Export Controls ── */
function setExport(on) {
  ['btn-png','btn-jpg','btn-svg','btn-copy','btn-save'].forEach(id=>{ 
    const el = document.getElementById(id);
    if(el) el.disabled = !on; 
  });
}

function getCanvas() { return document.querySelector('#qr-canvas-wrap canvas'); }

function exportQR(fmt) {
  const c = getCanvas();
  if(!c) { qrToast('⚠️ Enter content to generate QR code first!'); return; }
  if(fmt==='svg') { exportSVG(); return; }

  const M=20, bg=document.getElementById('qr-bg')?.value || '#ffffff';
  const exp=document.createElement('canvas');
  exp.width=c.width+M*2; exp.height=c.height+M*2;
  const ctx=exp.getContext('2d');
  ctx.fillStyle=bg; ctx.fillRect(0,0,exp.width,exp.height);
  ctx.drawImage(c,M,M);

  if(logoData) {
    const ls=Math.round(c.width*0.18);
    const lx=M+(c.width-ls)/2, ly=M+(c.height-ls)/2;
    const img=new Image();
    img.onload=()=>{
      ctx.save();
      ctx.beginPath(); ctx.roundRect(lx-4,ly-4,ls+8,ls+8,8);
      ctx.fillStyle='#fff'; ctx.fill();
      ctx.drawImage(img,lx,ly,ls,ls);
      ctx.restore();
      dlCanvas(exp,fmt);
    };
    img.src=logoData; return;
  }
  dlCanvas(exp,fmt);
}

/* Use the same Blob URL + attached download link flow as the image tools.
   Android WebView's download handler can read the Blob URL; keep it alive
   briefly after the click so its asynchronous file read can finish. */
function downloadQRBlob(blob,fmt) {
  if (!blob || !blob.size) {
    qrToast('Unable to create the QR file. Please try again.');
    return;
  }

  let url, a;
  try {
    url = URL.createObjectURL(blob);
    a = document.createElement('a');
    a.href = url;
    a.download = `tyagihub-qr.${fmt}`;
    document.body.appendChild(a);
    a.click();
    qrToast(`QR ${fmt.toUpperCase()} download requested.`);
  } catch (err) {
    console.error('QR download error:', err);
    qrToast('Unable to start the QR download. Please try again.');
  } finally {
    if (a && a.parentNode) a.parentNode.removeChild(a);
    if (url) setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
}

function dlCanvas(c,fmt) {
  const mime=fmt==='jpg'?'image/jpeg':'image/png';
  try {
    c.toBlob(blob => downloadQRBlob(blob,fmt), mime, 0.95);
  } catch (err) {
    console.error('QR image export error:', err);
    qrToast('Unable to create the QR image. Please try again.');
  }
}

function exportSVG() {
  const c=getCanvas(); if(!c) return;
  const fg=document.getElementById('qr-fg')?.value || '#000000';
  const bg=document.getElementById('qr-bg')?.value || '#ffffff';
  const size=parseInt(document.getElementById('qr-size')?.value || '256');
  const M=20, total=size+M*2;
  const ctx=c.getContext('2d');
  const d=ctx.getImageData(0,0,c.width,c.height);
  const scale=size/c.width;
  let rects='';
  for(let y=0;y<c.width;y++) for(let x=0;x<c.width;x++) {
    const i=(y*c.width+x)*4;
    if(d.data[i]<128&&d.data[i+1]<128&&d.data[i+2]<128)
      rects+=`<rect x="${M+x*scale}" y="${M+y*scale}" width="${scale}" height="${scale}" fill="${fg}"/>`;
  }
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="${total}" viewBox="0 0 ${total} ${total}"><rect width="${total}" height="${total}" fill="${bg}"/>${rects}</svg>`;
  downloadQRBlob(new Blob([svg],{type:'image/svg+xml'}),'svg');
}

/* ── Copy Image ── */
async function copyQRImage() {
  const c = getCanvas();
  if(!c) { qrToast('⚠️ Generate a QR code first!'); return; }
  try {
    if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
      throw new Error('Clipboard images not supported');
    }
    const blob = await new Promise(resolve => c.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Unable to create image');
    await navigator.clipboard.write([new ClipboardItem({'image/png': blob})]);
    qrToast('📋 QR Code copied to clipboard!');
  } catch(err) {
    qrToast('Image copy is unavailable. Use Save PNG instead.');
  }
}

/* ── FAQ Accordion ── */
function toggleFAQ(headerEl) {
  const item = headerEl.parentElement;
  const isActive = item.classList.contains('active');
  const parent = item.parentElement;
  if(parent) {
    parent.querySelectorAll('.qr-faq-item').forEach(i => i.classList.remove('active'));
  }
  if(!isActive) {
    item.classList.add('active');
  }
}

/* ── Toast ── */
function qrToast(msg) {
  const t=document.getElementById('qr-toast');
  if(!t) return;
  t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),3000);
}

// Initial state
document.addEventListener('DOMContentLoaded', () => {
  setExport(false);
  autoGen();
});
