/**
 * TyagiHub Tools  JavaScript Master Engine
 * TyagiHub
 * ============================================================
 * File: assets/js/tools.js
 * Feature: Smart Dual-View Router Injection Layer.
 * - Global View (/tools/): No subsections headers anywhere. Simple truncated single row grid.
 * - Dedicated PDF Page (/tools/pdf/): 4 Explicit clean subsections grids showing all 24 tools.
 * Rules: Laptop layout = 6 cards per row max. Mobile layout = 2 cards per row (4 total).
 * ============================================================
 */

'use strict';

/* ============================================================
   SVG ICONS LIBRARY (All original icons restored completely)
   ============================================================ */
const ICONS = {
  // PDF Icons
  pdftoword: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
  editpdf: `<svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  scandoc: `<svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  offlinescantopdf: `<svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="3"/><path d="M12 10v3l1.5 1.5"/></svg>`,
  createpdf: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="12" x2="12" y2="18"/><line x1="9" y1="15" x2="15" y2="15"/></svg>`,
  redact: `<svg viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  signature: `<svg viewBox="0 0 24 24"><path d="M3 17c3.33-3.33 5-5 5-8a4 4 0 0 1 8 0c0 3-1.34 4.68-2.67 6.33L12 17"/><path d="M5 21h14"/><circle cx="18" cy="8" r="3"/></svg>`,
  protect: `<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  unlock: `<svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>`,
  watermark: `<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>`,
  grayscale: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 0 20"/></svg>`,
  merge: `<svg viewBox="0 0 24 24"><path d="M8 6H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/><path d="M16 6h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3"/><line x1="12" y1="3" x2="12" y2="21"/></svg>`,
  split: `<svg viewBox="0 0 24 24"><path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/><path d="m15 9 6-6"/></svg>`,
  removepage: `<svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`,
  reorder: `<svg viewBox="0 0 24 24"><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>`,
  extractpage: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><polyline points="9 15 12 18 15 15"/><line x1="12" y1="12" x2="12" y2="18"/></svg>`,
  imgcrop: `<svg viewBox="0 0 24 24"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>`,
  headerfooter: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><rect x="4" y="4" width="16" height="3" rx="0.5" fill="currentColor" opacity="0.4"/><rect x="4" y="17" width="16" height="3" rx="0.5" fill="currentColor" opacity="0.4"/><line x1="8" y1="12" x2="16" y2="12"/></svg>`,
  rotate: `<svg viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
  pdftojpg: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  jpgtopdf: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><rect x="3" y="3" width="8" height="6" rx="1"/></svg>`,
  compress: `<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  repair: `<svg viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  metadata: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><rect x="8" y="16" width="4" height="2" rx="1"/></svg>`,
  ocrpdf: `<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="2" ry="2"/><line x1="7" y1="7" x2="17" y2="7"/><line x1="7" y1="11" x2="17" y2="11"/><line x1="7" y1="15" x2="13" y2="15"/></svg>`,

  // IMAGE
  imgcompress: `<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  imgresize: `<svg viewBox="0 0 24 24"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
  imgconvert: `<svg viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>`,
  bgremove: `<svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
  imgfilter: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`,
  imgflip: `<svg viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
  watermarkimg: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>`,
  imgtotext: `<svg viewBox="0 0 24 24"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="12" y1="8" x2="12" y2="16"/></svg>`,
  colorpicker: `<svg viewBox="0 0 24 24"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16" cy="10" r="1"/></svg>`,
  meme: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M8 13s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`,

  // CONVERT
  wordtopdf: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 13h6"/><path d="M9 17h6"/><path d="M9 9h1"/></svg>`,
  pptopdf: `<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  exceltopdf: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/><line x1="12" y1="9" x2="12" y2="21"/></svg>`,
  htmltopdf: `<svg viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  pngtojpg: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  jpgtopng: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  pngtowebp: `<svg viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>`,
  webptopng: `<svg viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>`,
  svgtopng: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  imgtopdf2: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><rect x="3" y="3" width="8" height="5" rx="1"/></svg>`,
  mp4tomp3: `<svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  mp3towav: `<svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,

  // VIDEO
  vidcompress: `<svg viewBox="0 0 24 24"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
  vidconvert: `<svg viewBox="0 0 24 24"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/><polyline points="1 4 1 10 7 10"/></svg>`,
  vidtrim: `<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>`,
  vidtogif: `<svg viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>`,
  screenshot: `<svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
  vidaudio: `<svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,

  // AUDIO
  audioconvert: `<svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  audiotrim: `<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/></svg>`,
  audiovolume: `<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`,
  audiomerge: `<svg viewBox="0 0 24 24"><path d="M8 6H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/><path d="M16 6h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3"/><line x1="12" y1="3" x2="12" y2="21"/></svg>`,

  // TEXT & SECURITY
  wordcount: `<svg viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="15" y2="18"/></svg>`,
  caseconv: `<svg viewBox="0 0 24 24"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>`,
  removeextraspaces: `<svg viewBox="0 0 24 24"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>`,
  lorem: `<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/><line x1="8" y1="9" x2="10" y2="9"/></svg>`,
  textdiff: `<svg viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  passgen: `<svg viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  qrgen: `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="5" height="5"/><rect x="16" y="3" width="5" height="5"/><rect x="3" y="16" width="5" height="5"/><rect x="4" y="4" width="3" height="3"/><rect x="17" y="4" width="3" height="3"/><rect x="4" y="17" width="3" height="3"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><line x1="21" y1="21" x2="21" y2="21"/><path d="M11 3H9v2h2V3z"/><path d="M11 7H9v2h2V7z"/><path d="M11 11H9v2h2v-2z"/><path d="M11 15H9v2h2v-2z"/></svg>`,
  hashgen: `<svg viewBox="0 0 24 24"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>`,
  base64: `<svg viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  urlenc: `<svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`
};

/* ============================================================
   TOOLS DATA ARRAY (24 PDF Tools with subcategories mapped)
   ============================================================ */
const TOOLS_DATA = [
  { id: 'pdf-edit', name: 'Edit PDF Online', desc: 'Add text, shapes, and annotations to your PDF document directly in your browser without uploading.', icon: 'editpdf', cat: 'pdf', subcat: 'convert', url: '/tools/pdf/edit/', color: '#005B99', bg: 'rgba(245,166,35,0.04)', isNew: true },
  { id: 'pdf-to-word-ppt', name: 'PDF to Word & PPT', desc: 'Convert your PDF documents into editable Word or PowerPoint formats for easy modification.', icon: 'pdftoword', cat: 'pdf', subcat: 'convert', url: '/tools/pdf/to-word-ppt/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'scan-to-doc', name: 'Scan to Document', desc: 'Extract text from scanned images and convert them into searchable, editable documents.', icon: 'scandoc', cat: 'pdf', subcat: 'convert', url: '/tools/pdf/scan-to-document/', color: '#005B99', bg: 'rgba(245,166,35,0.04)', isNew: true },
  { id: 'create-pdf', name: 'Create PDF', desc: 'Generate a new PDF document from scratch or combine text and images into a single file.', icon: 'createpdf', cat: 'pdf', subcat: 'convert', url: '/tools/pdf/create/', color: '#005B99', bg: 'rgba(245,166,35,0.04)', isNew: true },
  { id: 'pdf-ocr', name: 'OCR PDF', desc: 'Recognize text inside scanned PDFs to create a fully searchable and selectable text document.', icon: 'ocrpdf', cat: 'pdf', subcat: 'convert', url: '/tools/pdf/ocr/', color: '#005B99', bg: 'rgba(245,166,35,0.04)', isNew: true },
  { id: 'pdf-redact', name: 'Search & Redact PDF', desc: 'Permanently remove sensitive information or hidden text from your PDF files for security.', icon: 'redact', cat: 'pdf', subcat: 'security', url: '/tools/pdf/redact/', color: '#005B99', bg: 'rgba(245,166,35,0.04)', isNew: true },
  { id: 'pdf-signature-stamp', name: 'Sign & Stamp PDF', desc: 'Add your electronic signature or custom stamps to PDF contracts and forms securely.', icon: 'signature', cat: 'pdf', subcat: 'security', url: '/tools/pdf/signature-stamp/', color: '#005B99', bg: 'rgba(245,166,35,0.04)', isNew: true },
  { id: 'pdf-protect', name: 'Protect PDF', desc: 'Encrypt your PDF with a strong password to prevent unauthorized viewing or editing.', icon: 'protect', cat: 'pdf', subcat: 'security', url: '/tools/pdf/protect/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'pdf-unlock', name: 'Unlock PDF', desc: 'Remove password protection from your PDF files if you already know the correct password.', icon: 'unlock', cat: 'pdf', subcat: 'security', url: '/tools/pdf/unlock/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'pdf-watermark', name: 'Watermark PDF', desc: 'Overlay custom text or image watermarks onto your PDF pages to protect copyright.', icon: 'watermark', cat: 'pdf', subcat: 'security', url: '/tools/pdf/watermark/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'pdf-grayscale', name: 'PDF to Grayscale', desc: 'Convert colored PDF documents into black and white to save ink when printing.', icon: 'grayscale', cat: 'pdf', subcat: 'security', url: '/tools/pdf/grayscale/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'pdf-merge', name: 'Merge PDF', desc: 'Combine multiple PDF files into a single, continuous document in the order you choose.', icon: 'merge', cat: 'pdf', subcat: 'organize', url: '/tools/pdf/merge/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'pdf-split', name: 'Split PDF', desc: 'Separate a large PDF into multiple smaller files or extract specific page ranges.', icon: 'split', cat: 'pdf', subcat: 'organize', url: '/tools/pdf/split/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'pdf-remove-pg', name: 'Remove Pages', desc: 'Delete unwanted or blank pages from your PDF document to clean up the file.', icon: 'removepage', cat: 'pdf', subcat: 'organize', url: '/tools/pdf/remove-pages/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'pdf-reorder', name: 'Reorder Pages', desc: 'Rearrange the page sequence of your PDF document using a simple visual interface.', icon: 'reorder', cat: 'pdf', subcat: 'organize', url: '/tools/pdf/reorder-pages/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'pdf-extract-pg', name: 'Extract Pages', desc: 'Pull out specific pages from a PDF to save them as a new, standalone document.', icon: 'extractpage', cat: 'pdf', subcat: 'organize', url: '/tools/pdf/extract-pages/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'pdf-crop', name: 'Crop PDF', desc: 'Trim the margins or adjust the visible area of your PDF pages for better readability.', icon: 'imgcrop', cat: 'pdf', subcat: 'organize', url: '/tools/pdf/crop/', color: '#005B99', bg: 'rgba(245,166,35,0.04)', isNew: true },
  { id: 'pdf-header-footer', name: 'Add Header & Footer', desc: 'Insert consistent page numbers, dates, or titles across all pages in your PDF.', icon: 'headerfooter', cat: 'pdf', subcat: 'organize', url: '/tools/pdf/header-footer/', color: '#005B99', bg: 'rgba(245,166,35,0.04)', isNew: true },
  { id: 'pdf-rotate', name: 'Rotate PDF', desc: 'Fix upside-down or sideways pages by rotating them to the correct orientation.', icon: 'rotate', cat: 'pdf', subcat: 'organize', url: '/tools/pdf/rotate/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'pdf-to-image', name: 'PDF to Image', desc: 'Extract pages from your PDF and save them as high-quality JPG or PNG image files.', icon: 'pdftojpg', cat: 'pdf', subcat: 'optimize', url: '/tools/pdf/to-image/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'img-to-pdf', name: 'Image to PDF', desc: 'Convert JPG, PNG, or other image formats into a single, unified PDF document.', icon: 'jpgtopdf', cat: 'pdf', subcat: 'optimize', url: '/tools/pdf/image-to-pdf/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'pdf-compress', name: 'Compress PDF', desc: 'Reduce PDF file size while keeping the document practical for sharing, uploading, or storing.', icon: 'compress', cat: 'pdf', subcat: 'optimize', url: '/tools/pdf/compress/', color: '#005B99', bg: 'rgba(245,166,35,0.04)' },
  { id: 'pdf-repair', name: 'Repair PDF', desc: 'Attempt to recover data and fix structural errors in corrupted or damaged PDF files.', icon: 'repair', cat: 'pdf', subcat: 'optimize', url: '/tools/pdf/repair/', color: '#005B99', bg: 'rgba(245,166,35,0.04)', isNew: true },
  { id: 'pdf-metadata', name: 'Edit Metadata', desc: 'View and modify document properties like author, title, and keywords in your PDF.', icon: 'metadata', cat: 'pdf', subcat: 'optimize', url: '/tools/pdf/metadata/', color: '#005B99', bg: 'rgba(245,166,35,0.04)', isNew: true },
  { id: 'img-compress', name: 'Compress Image', desc: 'Optimize image file sizes for faster web loading while maintaining visual quality.', icon: 'imgcompress', cat: 'image', url: '/tools/image/compress/', color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
  { id: 'img-resize', name: 'Resize Image', desc: 'Change the dimensions of your images to fit specific width and height requirements.', icon: 'imgresize', cat: 'image', url: '/tools/image/resize/', color: '#a78bfa', bg: 'rgba(167,139,250,0.1)', isNew: true },
  { id: 'img-convert', name: 'Convert Image', desc: 'Change image formats effortlessly, such as converting PNG to JPG or WebP.', icon: 'imgconvert', cat: 'image', url: '/tools/image/convert/', color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
  { id: 'unit-convert', name: 'Unit Converter', desc: 'Quickly convert between different units of measurement including length, weight, and temperature.', icon: 'jpgtopng', cat: 'convert', url: '/tools/convert/unit-convert/', color: '#3ecfcf', bg: 'rgba(62,207,207,0.1)' },
  { id: 'text-convert', name: 'Text Converter', desc: 'Transform text encoding, convert between formats, or sanitize string inputs efficiently.', icon: 'textdiff', cat: 'convert', url: '/tools/convert/text/', color: '#3ecfcf', bg: 'rgba(62,207,207,0.1)' },
  { id: 'word-counter', name: 'Word Counter', desc: 'Count words, characters, and paragraphs in your text for essays, articles, or social media.', icon: 'wordcount', cat: 'text', url: '/tools/text/word-counter/', color: '#fb923c', bg: 'rgba(251,146,60,0.1)' },
  { id: 'case-convert', name: 'Case Convert', desc: 'Easily switch text between UPPERCASE, lowercase, Title Case, and Sentence case.', icon: 'caseconv', cat: 'text', url: '/tools/text/case-converter/', color: '#fb923c', bg: 'rgba(251,146,60,0.1)' },
  { id: 'remove-extra-spaces', name: 'Remove Spaces', desc: 'Clean up text formatting by removing double spaces, tabs, and unnecessary line breaks.', icon: 'removeextraspaces', cat: 'text', url: '/tools/text/remove-extra-spaces/', color: '#fb923c', bg: 'rgba(251,146,60,0.1)' },
  { id: 'text-diff', name: 'Text Compare', desc: 'Compare two text snippets side-by-side to highlight differences and modifications.', icon: 'textdiff', cat: 'text', url: '/tools/text/text-compare/', color: '#fb923c', bg: 'rgba(251,146,60,0.1)' },
  { id: 'pass-gen', name: 'Password Generator', desc: 'Create strong, unpredictable passwords to secure your accounts against brute-force attacks.', icon: 'passgen', cat: 'security', url: '/tools/security/password-generator/', color: '#f87171', bg: 'rgba(248,113,113,0.1)' },
  { id: 'hash-gen', name: 'Hash Generator', desc: 'Generate secure cryptographic hashes like SHA-256 and MD5 for data verification.', icon: 'hashgen', cat: 'security', url: '/tools/security/hash-generator/', color: '#f87171', bg: 'rgba(248,113,113,0.1)', isNew: true },
  { id: 'url-encode', name: 'URL Encoder/Decoder', desc: 'Safely encode or decode URL parameters to ensure web links function correctly.', icon: 'urlenc', cat: 'utilities', url: '/tools/utilities/url-encoder-decoder/', color: '#64748b', bg: 'rgba(100,116,139,0.1)' },
  { id: 'base64', name: 'Base64 Tool', desc: 'Encode text or files into Base64 format, or decode Base64 strings back to readable data.', icon: 'base64', cat: 'utilities', url: '/tools/utilities/base64-encoder-decoder/', color: '#64748b', bg: 'rgba(100,116,139,0.1)' },
  { id: 'qr-gen', name: 'QR Generator', desc: 'Create custom QR codes for URLs, text, or contact info that can be easily scanned.', icon: 'qrgen', cat: 'utilities', url: '/tools/utilities/qr-generator/', color: '#64748b', bg: 'rgba(100,116,139,0.1)' }
];

/* ============================================================
   STATE MANAGEMENT
   ============================================================ */

const STAR_EMPTY = '<svg class="star-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
const STAR_FILLED = '<svg class="star-icon" viewBox="0 0 24 24" width="16" height="16" fill="#f59e0b" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

const FAVORITES_KEY = 'th-tool-favorites';
let favorites = new Set(JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]'));
let pageContext = document.querySelector('.tools-page')?.dataset.page || 'all';
let searchQuery = '';

const CAT_CONFIG = [
  { 
    key: 'pdf', label: 'PDF Tools', svgKey: 'createpdf', color: '#4338ca',
    desc: 'Manipulate, convert, split, merge, and edit PDF documents directly in your browser. Most tools process your files locally without uploading them to external servers.',
    bigSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/></svg>`
  },
  { 
    key: 'image', label: 'Image Tools', svgKey: 'imgcompress', color: '#be185d',
    desc: 'Resize, compress, and convert images directly in your browser without uploading them to external servers.',
    bigSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`
  },
  { 
    key: 'convert', label: 'Format Converter', svgKey: 'imgconvert', color: '#0369a1',
    desc: 'Quickly convert between different measurement units and transform image formats effortlessly.',
    bigSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>`
  },
  { 
    key: 'text', label: 'Text Tools', svgKey: 'wordcount', color: '#b45309',
    desc: 'Format strings, convert text cases, compare differences, and accurately count words.',
    bigSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>`
  },
  { 
    key: 'security', label: 'Security Tools', svgKey: 'passgen', color: '#b91c1c',
    desc: 'Generate strong, unpredictable passwords and create secure cryptographic hashes for your data.',
    bigSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`
  },
  { 
    key: 'utilities', label: 'Utilities', svgKey: 'qrgen', color: '#334155',
    desc: 'Encode and decode text in Base64 format, safely process URL parameters, and generate custom QR codes.',
    bigSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/></svg>`
  }
];

// PDF Subsections Schema Definition Matrix Map (Used strictly on dedicated PDF catalog view)
const PDF_SUB_SECTIONS = [
  { key: 'convert', label: 'Creation & Direct Conversion' },
  { key: 'security', label: 'Security, Privacy & Overlays' },
  { key: 'organize', label: 'Page Manipulation & Organizing' },
  { key: 'optimize', label: 'Conversion & Optimization Diagnostics' }
];



/* ============================================================
   RENDER HELPERS
   ============================================================ */
function getFiltered() {
  return TOOLS_DATA.filter(t => {
    const matchCat = pageContext === 'all' || t.cat === pageContext;
    const q = searchQuery.toLowerCase();
    const matchQ = !q || t.name.toLowerCase().includes(q) || t.cat.includes(q) || t.id.includes(q);
    return matchCat && matchQ;
  });
}

function renderToolItem(t) {
    const isStarred = favorites.has(t.id);
    const svg = ICONS[t.icon] || ICONS['createpdf'];
    const coloredSvg = svg.replace('<svg', `<svg stroke="${t.color}"`);
    const desc = t.desc || "Use this tool to easily process your files directly in your browser.";
    return `
      <a href="${t.url}" class="tool-item"
         style="--tool-color:${t.color}; --tool-icon-bg:${t.bg};"
         title="${t.name}">
        ${t.isNew ? '<span class="tool-item__new">New</span>' : ''}
        <span class="tool-item__star ${isStarred ? 'starred' : ''}"
              role="button"
              tabindex="0"
              data-id="${t.id}"
              onclick="toggleStar(event,'${t.id}')"
              aria-label="Add to favorites">${isStarred ? STAR_FILLED : STAR_EMPTY}</span>
        <div class="tool-item__icon">${coloredSvg}</div>
        <div class="tool-item__content">
            <h3 class="tool-item__name">${t.name}</h3>
            <p class="tool-item__desc">${desc}</p>
            <span class="tool-item__btn">Use Tool</span>
        </div>
      </a>
    `;
  }
  
  /* ============================================================
     INTELLIGENT DUAL-ROUTER RENDER ENGINE
     ============================================================ */
  function renderByCategory(container, tools) {
  const isGlobalView = pageContext === 'all';
  if (isGlobalView) return;
  const isMobile = window.innerWidth <= 768;

  container.innerHTML = CAT_CONFIG.map((cat, index) => {
    const catTools = tools.filter(t => t.cat === cat.key);
    if (!catTools.length) return '';

    // Reverse alternate rows
    const isReverse = index % 2 !== 0;
    
    // Limits
    let displayLimit = catTools.length;
    if (isGlobalView) {
      displayLimit = isMobile ? 6 : 6;
    }
    const choppedTools = catTools.slice(0, displayLimit);

    const textContent = `
      <div class="th-category-text">
        <h2 class="th-category-title" style="color: ${cat.color}">${cat.label}</h2>
        <p class="th-category-desc">${cat.desc}</p>
        <a href="/tools/${cat.key}/" class="th-category-btn" style="background: ${cat.color}15; color: ${cat.color}; border: 1px solid ${cat.color}40;">
          Explore ${cat.label} &rarr;
        </a>
      </div>
    `;

    const svgContent = `
      <div class="th-category-illustration" style="color: ${cat.color}">
        <div class="th-category-illustration-glow" style="background: radial-gradient(circle, ${cat.color}20 0%, transparent 70%);"></div>
        ${cat.bigSvg}
      </div>
    `;

    return `
      <div class="th-category-block" data-cat="${cat.key}">
        
        <div class="th-category-hero ${isReverse ? 'th-category-hero--reverse' : ''}">
          ${isReverse ? svgContent + textContent : textContent + svgContent}
        </div>
        
        <div class="tools-grid">
          ${choppedTools.map(t => renderToolItem(t)).join('')}
        </div>

      </div>
    `;
  }).join('');
}

/* ============================================================
   FLAT MULTI-SUBSECTION EXPANSION LAYER (Strictly for Dedicated Pages)
   ============================================================ */
function renderFlat(container, tools) {
  let innerStructureMarkup = '';

  const cat = CAT_CONFIG.find(c => c.key === pageContext);

  //  PDF Page Only Condition mapping: Split all 24 tools into 4 clean subsection layouts!
  if (pageContext === 'pdf' && !searchQuery) {
    innerStructureMarkup = PDF_SUB_SECTIONS.map(sub => {
      const subTools = tools.filter(t => t.subcat === sub.key);
      if (!subTools.length) return '';
      return `
        <div class="tools-subsection-group" style="margin-bottom: 30px; text-align: left; width: 100%;">
          <h4 style="font-size: 13.5px; font-weight: 800; color: #4f46e5; text-transform: uppercase; letter-spacing: 0.05em; border-left: 3px solid #4f46e5; padding-left: 8px; margin: 24px 0 14px 0; font-family:var(--font-sans);">${sub.label}</h4>
          <div class="tools-grid">
            ${subTools.map(t => renderToolItem(t)).join('')}
          </div>
        </div>
      `;
    }).join('');
  } else {
    // Alternate category catalog listing flats grids maps
    innerStructureMarkup = `
      <div class="tools-grid">
        ${tools.map(t => renderToolItem(t)).join('')}
      </div>
    `;
  }

  if (searchQuery || !cat) {
    container.innerHTML = `
      <div class="tools-section">
        <div class="tools-section-header">
          <div class="tools-section-title">
            ${searchQuery ? `Search Results for "${searchQuery}"` : pageContext.toUpperCase() + ' Tools Workspace'}
            <span class="tools-section-count">${tools.length}</span>
          </div>
        </div>
        ${innerStructureMarkup}
      </div>
    `;
  } else {
    const textContent = `
      <div class="th-category-text">
        <h2 class="th-category-title" style="color: ${cat.color}">${cat.label} Workspace</h2>
        <p class="th-category-desc">${cat.desc}</p>
        <span style="display:inline-block; margin-top: 8px; padding: 4px 12px; background: var(--clr-surface-2); border-radius: 99px; font-size: 12px; font-weight: 600; color: var(--clr-text-2);">
          ${tools.length} Tools Available
        </span>
      </div>
    `;

    const svgContent = `
      <div class="th-category-illustration" style="color: ${cat.color}">
        <div class="th-category-illustration-glow" style="background: radial-gradient(circle, ${cat.color}20 0%, transparent 70%);"></div>
        ${cat.bigSvg}
      </div>
    `;

    container.innerHTML = `
      <div class="th-category-block" data-cat="${cat.key}" style="border: none; margin-bottom: 0; padding-bottom: 0;">
        <div class="th-category-hero">
          ${textContent + svgContent}
        </div>
        ${innerStructureMarkup}
      </div>
    `;
  }
}



/* Master controller triggers rendering loop */
function renderTools() {
  const container = document.getElementById('tools-container');
  const emptyEl = document.getElementById('tools-empty');
  if (!container) return;

  const filtered = getFiltered();

  if (filtered.length === 0) {
    container.innerHTML = '';
    if (emptyEl) emptyEl.style.display = 'block';
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';

  if (pageContext === 'all' && !searchQuery) {
    renderByCategory(container, filtered);
  } else {
    renderFlat(container, filtered);
  }
}

window.toggleStar = function (e, id) {
  e.preventDefault(); e.stopPropagation();
  const btn = e.currentTarget;
  if (favorites.has(id)) {
    favorites.delete(id);
    btn.innerHTML = STAR_EMPTY;
    btn.classList.remove('starred');
  } else {
    favorites.add(id);
    btn.innerHTML = STAR_FILLED;
    btn.classList.add('starred');
  }
  localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
};

window.addEventListener('resize', () => {
  if (pageContext === 'all' && !searchQuery) renderTools();
});

document.addEventListener('DOMContentLoaded', () => {
  const mainPageNode = document.querySelector('.tools-page');
  if (mainPageNode && mainPageNode.dataset.page) {
    pageContext = mainPageNode.dataset.page;
  }

  if (!document.getElementById('tools-container')) return;

  renderTools();

  document.querySelectorAll('.tools-catstrip__btn').forEach(btn => {
    btn.classList.remove('active');
    if ((btn.dataset.cat || 'all') === pageContext) btn.classList.add('active');
  });

  let timer;
  document.getElementById('tools-search-input')?.addEventListener('input', e => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      searchQuery = e.target.value.trim();
      renderTools();
    }, 250);
  });
});
