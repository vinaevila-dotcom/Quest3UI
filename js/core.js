'use strict';

/* ============================================================
   Meta Quest 3 — UI mock. Core: helpers, scene, room, state.
   ============================================================ */

const FONT = '"Segoe UI Variable Display", "Segoe UI", Inter, system-ui, -apple-system, Arial, sans-serif';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

function rr(c, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function txt(c, text, x, y, font, color, align, baseline) {
  if (typeof t === 'function') text = t(text);
  c.font = font;
  c.fillStyle = color;
  c.textAlign = align || 'left';
  c.textBaseline = baseline || 'alphabetic';
  c.fillText(text, x, y);
}

function measure(c, text, font) {
  if (typeof t === 'function') text = t(text);
  c.font = font;
  return c.measureText(text).width;
}

function fmtTime(d) {
  d = d || new Date();
  return d.toLocaleTimeString(state.lang === 'en' ? 'en-GB' : 'ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function fmtDate(d) {
  d = d || new Date();
  return d.toLocaleDateString(state.lang === 'en' ? 'en-GB' : 'ru-RU', { weekday: 'short', day: 'numeric', month: 'long' });
}

/* ---------------- icons (24×24) ---------------- */

function drawIcon(c, name, x, y, size, color, lw) {
  color = color || '#fff';
  lw = lw || 1.8;
  c.save();
  c.translate(x, y);
  c.scale(size / 24, size / 24);
  c.translate(-12, -12);
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = lw;
  c.lineCap = 'round';
  c.lineJoin = 'round';

  switch (name) {
    case 'grid':
      [[3.2, 3.2], [13.6, 3.2], [3.2, 13.6], [13.6, 13.6]].forEach((q) => {
        rr(c, q[0], q[1], 7.2, 7.2, 2.1);
        c.stroke();
      });
      break;
    case 'compass':
      c.beginPath(); c.arc(12, 12, 9.2, 0, Math.PI * 2); c.stroke();
      c.beginPath();
      c.moveTo(16.3, 7.7); c.lineTo(13.8, 13.8); c.lineTo(7.7, 16.3);
      c.lineTo(10.2, 10.2); c.closePath(); c.fill();
      break;
    case 'bag':
      c.beginPath();
      c.moveTo(6.6, 3.2); c.lineTo(3.4, 6.8); c.lineTo(3.4, 19.2);
      c.quadraticCurveTo(3.4, 21, 5.2, 21); c.lineTo(18.8, 21);
      c.quadraticCurveTo(20.6, 21, 20.6, 19.2); c.lineTo(20.6, 6.8);
      c.lineTo(17.4, 3.2); c.closePath();
      c.stroke();
      c.beginPath(); c.moveTo(3.4, 6.9); c.lineTo(20.6, 6.9); c.stroke();
      c.beginPath(); c.moveTo(15.7, 10.4); c.bezierCurveTo(15.7, 12.4, 13.9, 14.1, 12, 14.1);
      c.bezierCurveTo(10.1, 14.1, 8.3, 12.4, 8.3, 10.4); c.stroke();
      break;
    case 'globe':
      c.beginPath(); c.arc(12, 12, 9.2, 0, Math.PI * 2); c.stroke();
      c.beginPath();
      c.moveTo(12, 2.8); c.bezierCurveTo(15.1, 5.6, 16.8, 8.7, 16.8, 12);
      c.bezierCurveTo(16.8, 15.3, 15.1, 18.4, 12, 21.2);
      c.bezierCurveTo(8.9, 18.4, 7.2, 15.3, 7.2, 12);
      c.bezierCurveTo(7.2, 8.7, 8.9, 5.6, 12, 2.8); c.stroke();
      c.beginPath(); c.moveTo(3, 12); c.lineTo(21, 12); c.stroke();
      break;
    case 'photo':
      rr(c, 3, 3.5, 18, 17, 3.2); c.stroke();
      c.beginPath(); c.arc(8.7, 8.8, 1.7, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(4, 18.4); c.lineTo(9.6, 12.9); c.lineTo(14.2, 17.5);
      c.lineTo(17, 14.8); c.lineTo(20.5, 18.4); c.stroke();
      break;
    case 'users':
      c.beginPath(); c.arc(9.2, 8, 3.6, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(2.2, 20.5); c.lineTo(2.2, 18.4);
      c.bezierCurveTo(2.2, 16, 4.3, 14.4, 7.1, 14.4);
      c.lineTo(11.3, 14.4);
      c.bezierCurveTo(14.1, 14.4, 16.2, 16, 16.2, 18.4);
      c.lineTo(16.2, 20.5); c.stroke();
      c.beginPath(); c.arc(17.2, 8.4, 2.6, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(18.7, 14.7);
      c.bezierCurveTo(20.6, 15.2, 21.9, 16.6, 21.9, 18.4); c.lineTo(21.9, 20.5); c.stroke();
      break;
    case 'folder':
      c.beginPath();
      c.moveTo(3.2, 6.2); c.bezierCurveTo(3.2, 4.9, 4.2, 4, 5.4, 4);
      c.lineTo(9.1, 4); c.lineTo(11.2, 6.4); c.lineTo(18.6, 6.4);
      c.bezierCurveTo(19.9, 6.4, 20.8, 7.4, 20.8, 8.7);
      c.lineTo(20.8, 18); c.bezierCurveTo(20.8, 19.2, 19.9, 20.1, 18.6, 20.1);
      c.lineTo(5.4, 20.1); c.bezierCurveTo(4.2, 20.1, 3.2, 19.2, 3.2, 18);
      c.closePath(); c.stroke();
      break;
    case 'gear': {
      c.beginPath(); c.arc(12, 12, 3.3, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(12, 12, 6.6, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        c.beginPath();
        c.moveTo(12 + Math.cos(a) * 6.6, 12 + Math.sin(a) * 6.6);
        c.lineTo(12 + Math.cos(a) * 9.5, 12 + Math.sin(a) * 9.5);
        c.stroke();
      }
      break;
    }
    case 'search':
      c.beginPath(); c.arc(10.8, 10.8, 7, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(16.1, 16.1); c.lineTo(21, 21); c.stroke();
      break;
    case 'close':
      c.beginPath(); c.moveTo(6.5, 6.5); c.lineTo(17.5, 17.5); c.stroke();
      c.beginPath(); c.moveTo(17.5, 6.5); c.lineTo(6.5, 17.5); c.stroke();
      break;
    case 'wifi':
      c.beginPath(); c.arc(12, 19.2, 1.15, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(12, 19.2, 7.4, Math.PI * 1.22, Math.PI * 1.78); c.stroke();
      c.beginPath(); c.arc(12, 19.2, 12.2, Math.PI * 1.24, Math.PI * 1.76); c.stroke();
      break;
    case 'bluetooth':
      c.beginPath();
      c.moveTo(7.4, 7.2); c.lineTo(16.6, 16.8); c.lineTo(12, 21); c.lineTo(12, 3);
      c.lineTo(16.6, 7.2); c.lineTo(7.4, 16.8); c.stroke();
      break;
    case 'moon':
      c.beginPath();
      c.moveTo(20.4, 14.6); c.bezierCurveTo(19.4, 18.6, 15.8, 21.4, 11.6, 21.4);
      c.bezierCurveTo(6.4, 21.4, 2.2, 17.2, 2.2, 12);
      c.bezierCurveTo(2.2, 7.8, 5, 4.2, 8.9, 3.2);
      c.bezierCurveTo(7.4, 6.9, 8.1, 11.2, 10.9, 14);
      c.bezierCurveTo(13.7, 16.8, 18, 17.5, 20.4, 14.6);
      c.closePath(); c.stroke();
      break;
    case 'sun':
      c.beginPath(); c.arc(12, 12, 4.2, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        c.beginPath();
        c.moveTo(12 + Math.cos(a) * 7.1, 12 + Math.sin(a) * 7.1);
        c.lineTo(12 + Math.cos(a) * 10, 12 + Math.sin(a) * 10);
        c.stroke();
      }
      break;
    case 'volume':
      c.beginPath();
      c.moveTo(11, 4.6); c.lineTo(6.2, 8.6); c.lineTo(2.6, 8.6);
      c.lineTo(2.6, 15.4); c.lineTo(6.2, 15.4); c.lineTo(11, 19.4);
      c.closePath(); c.fill();
      c.beginPath(); c.arc(11.6, 12, 5.6, -0.95, 0.95); c.stroke();
      c.beginPath(); c.arc(11.6, 12, 9.2, -0.95, 0.95); c.stroke();
      break;
    case 'download':
      c.beginPath(); c.moveTo(12, 3.2); c.lineTo(12, 15.2); c.stroke();
      c.beginPath(); c.moveTo(6.8, 10.2); c.lineTo(12, 15.4); c.lineTo(17.2, 10.2); c.stroke();
      c.beginPath(); c.moveTo(3.2, 20.8); c.lineTo(20.8, 20.8); c.stroke();
      break;
    case 'check':
      c.beginPath(); c.moveTo(4.2, 12.6); c.lineTo(9.4, 17.8); c.lineTo(20.2, 6.4); c.stroke();
      break;
    case 'chevron':
      c.beginPath(); c.moveTo(7, 9.4); c.lineTo(12, 14.4); c.lineTo(17, 9.4); c.stroke();
      break;
    case 'heart':
      c.beginPath();
      c.moveTo(12, 20.4); c.bezierCurveTo(10.9, 19.5, 3.2, 14.6, 3.2, 8.7);
      c.bezierCurveTo(3.2, 5.7, 5.6, 3.4, 8.4, 3.4);
      c.bezierCurveTo(10.1, 3.4, 11.3, 4.2, 12, 5.4);
      c.bezierCurveTo(12.7, 4.2, 13.9, 3.4, 15.6, 3.4);
      c.bezierCurveTo(18.4, 3.4, 20.8, 5.7, 20.8, 8.7);
      c.bezierCurveTo(20.8, 14.6, 13.1, 19.5, 12, 20.4);
      c.closePath(); c.stroke();
      break;
    case 'play':
      c.beginPath(); c.moveTo(8.4, 5.4); c.lineTo(19, 12); c.lineTo(8.4, 18.6); c.closePath(); c.fill();
      break;
    case 'clock':
      c.beginPath(); c.arc(12, 12, 9.2, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(12, 6.6); c.lineTo(12, 12.3); c.lineTo(16, 14.6); c.stroke();
      break;
    case 'tv':
      rr(c, 2.4, 4.2, 19.2, 13.4, 2.2); c.stroke();
      c.beginPath(); c.moveTo(8.2, 21); c.lineTo(15.8, 21); c.stroke();
      c.beginPath(); c.moveTo(10.2, 8.4); c.lineTo(14.4, 11); c.lineTo(10.2, 13.6); c.closePath(); c.fill();
      break;
    case 'planet':
      c.beginPath(); c.arc(12, 12, 5.8, 0, Math.PI * 2); c.stroke();
      c.save();
      c.translate(12, 12); c.rotate(-0.42);
      c.beginPath(); c.ellipse(0, 0, 10.6, 3.4, 0, 0, Math.PI * 2); c.stroke();
      c.restore();
      break;
    case 'camera':
      c.beginPath();
      c.moveTo(4.4, 7.2); c.lineTo(7.2, 7.2); c.lineTo(8.9, 4.4); c.lineTo(15.1, 4.4);
      c.lineTo(16.8, 7.2); c.lineTo(19.6, 7.2);
      c.bezierCurveTo(20.6, 7.2, 21.4, 8, 21.4, 9); c.lineTo(21.4, 18);
      c.bezierCurveTo(21.4, 19, 20.6, 19.8, 19.6, 19.8); c.lineTo(4.4, 19.8);
      c.bezierCurveTo(3.4, 19.8, 2.6, 19, 2.6, 18); c.lineTo(2.6, 9);
      c.bezierCurveTo(2.6, 8, 3.4, 7.2, 4.4, 7.2); c.closePath(); c.stroke();
      c.beginPath(); c.arc(12, 13.2, 3.6, 0, Math.PI * 2); c.stroke();
      break;
    case 'dots':
      c.beginPath(); c.arc(5, 12, 1.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(12, 12, 1.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(19, 12, 1.5, 0, Math.PI * 2); c.fill();
      break;
  }
  c.restore();
}

function drawMetaLogo(c, cx, cy, size) {
  c.save();
  c.translate(cx, cy);
  c.scale(size / 56, size / 56);
  c.strokeStyle = 'rgba(255,255,255,0.92)';
  c.lineWidth = 5.6;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-23, 0);
  c.bezierCurveTo(-23, -15, -6, -15, 0, 0);
  c.bezierCurveTo(6, 15, 23, 15, 23, 0);
  c.bezierCurveTo(23, -15, 6, -15, 0, 0);
  c.bezierCurveTo(-6, 15, -23, 15, -23, 0);
  c.stroke();
  c.restore();
}

function drawBattery(c, x, y, w, h, pct, color) {
  c.save();
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = 1.8;
  rr(c, x, y, w, h, h * 0.3);
  c.stroke();
  c.beginPath();
  c.moveTo(x + w + 1.6, y + h * 0.3);
  c.lineTo(x + w + 1.6, y + h * 0.7);
  c.stroke();
  const iw = Math.max(1, (w - 5) * pct);
  c.globalAlpha = 0.95;
  rr(c, x + 2.5, y + 2.5, iw, h - 5, (h - 5) * 0.24);
  c.fill();
  c.globalAlpha = 1;
  c.restore();
}

/* ---------------- state ---------------- */

const state = {
  started: false,
  searchFocus: false,
  query: '',
  category: 'all',
  sort: 'name',
  selectedApp: null,
  toggles: { wifi: true, bt: false, dnd: false },
  brightness: 0.7,
  volume: 0.45,
  pinch: 0,
  targetPinch: 0,
  dragging: null,
  hoverKey: null
};

const APPS = [
  { key: 'explore',  name: 'Обзор',     icon: 'compass', c1: '#3b82f6', c2: '#22d3ee' },
  { key: 'store',    name: 'Магазин',   icon: 'bag',     c1: '#2563eb', c2: '#60a5fa' },
  { key: 'browser',  name: 'Браузер',   icon: 'globe',   c1: '#8b5cf6', c2: '#38bdf8' },
  { key: 'gallery',  name: 'Галерея',   icon: 'photo',   c1: '#f472b6', c2: '#fb923c' },
  { key: 'people',   name: 'Люди',      icon: 'users',   c1: '#34d399', c2: '#0ea5e9' },
  { key: 'files',    name: 'Файлы',     icon: 'folder',  c1: '#f59e0b', c2: '#fbbf24' },
  { key: 'tv',       name: 'ТВ',        icon: 'tv',      c1: '#ef4444', c2: '#f97316' },
  { key: 'worlds',   name: 'Worlds',    icon: 'planet',  c1: '#a78bfa', c2: '#ec4899' },
  { key: 'settings', name: 'Настройки', icon: 'gear',    c1: '#64748b', c2: '#94a3b8' },
  { key: 'clock',    name: 'Часы',      icon: 'clock',   c1: '#0f172a', c2: '#475569' },
  { key: 'camera',   name: 'Камера',    icon: 'camera',  c1: '#14b8a6', c2: '#67e8f9' },
  { key: 'more',     name: 'Ещё',       icon: 'dots',    c1: '#27272a', c2: '#52525b' }
];

const CATS = [
  { id: 'all',       name: 'Все приложения', icon: 'grid',     apps: null },
  { id: 'recent',    name: 'Недавние',       icon: 'clock',    apps: ['browser', 'gallery', 'explore', 'files', 'worlds'] },
  { id: 'installed', name: 'Установленные',  icon: 'check',    apps: null },
  { id: 'updates',   name: 'Обновления',     icon: 'download', apps: [] },
  { id: 'media',     name: 'Медиа',          icon: 'play',     apps: ['gallery', 'tv', 'camera', 'worlds'] },
  { id: 'favorites', name: 'Избранное',      icon: 'heart',    apps: ['explore', 'browser', 'worlds', 'tv'] }
];

/* ---------------- three core ---------------- */

let renderer, scene, camera, maxAniso, roomGroup, scarePlane;

renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.insertBefore(renderer.domElement, document.body.firstChild);
maxAniso = renderer.capabilities.getMaxAnisotropy();

scene = new THREE.Scene();
scene.background = new THREE.Color(0x171b22);
scene.fog = new THREE.FogExp2(0x2b2721, 0.02);

camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.02, 70);
camera.position.set(0, 1.6, 0);
camera.rotation.order = 'YXZ';
scene.add(camera);

/* ---------------- textures ---------------- */

function makeWoodTexture() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1024;
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 1024, 1024);
  g.addColorStop(0, '#8b694b');
  g.addColorStop(0.45, '#7b5a40');
  g.addColorStop(1, '#6a4c36');
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 1024);
  for (let x = 0; x < 1024; x += 160) {
    c.fillStyle = Math.random() > 0.5 ? 'rgba(255,240,220,0.028)' : 'rgba(0,0,0,0.03)';
    c.fillRect(x, 0, 160, 1024);
    c.strokeStyle = 'rgba(34,19,10,0.34)';
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1024); c.stroke();
    c.strokeStyle = 'rgba(255,225,195,0.05)';
    c.beginPath(); c.moveTo(x + 2, 0); c.lineTo(x + 2, 1024); c.stroke();
  }
  for (let i = 0; i < 300; i++) {
    const x = Math.random() * 1024, y = Math.random() * 1024, len = 40 + Math.random() * 280;
    c.strokeStyle = 'rgba(38,22,11,' + (0.018 + Math.random() * 0.05) + ')';
    c.lineWidth = 0.6 + Math.random() * 1.8;
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + Math.random() * 12 - 6, y + len * 0.3, x + Math.random() * 12 - 6, y + len * 0.7, x, y + len);
    c.stroke();
  }
  for (let y = 0; y < 1024; y += 256) {
    c.strokeStyle = 'rgba(30,17,9,0.22)';
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 10);
  t.anisotropy = maxAniso;
  return t;
}

function makeRugTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 700;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, 1024, 700);
  rr(c, 8, 8, 1008, 684, 42);
  c.fillStyle = '#9a8875';
  c.fill();
  c.save();
  rr(c, 8, 8, 1008, 684, 42);
  c.clip();
  /* subtle woven pattern */
  c.strokeStyle = 'rgba(255,246,232,0.05)';
  c.lineWidth = 10;
  for (let x = -700; x < 1300; x += 46) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 700, 700); c.stroke();
  }
  c.strokeStyle = 'rgba(58,44,32,0.06)';
  for (let x = -700; x < 1300; x += 46) {
    c.beginPath(); c.moveTo(x, 700); c.lineTo(x + 700, 0); c.stroke();
  }
  c.strokeStyle = 'rgba(90,72,55,0.42)';
  c.lineWidth = 9;
  rr(c, 42, 42, 940, 616, 26);
  c.stroke();
  c.strokeStyle = 'rgba(250,240,226,0.22)';
  c.lineWidth = 3;
  rr(c, 58, 58, 908, 584, 20);
  c.stroke();
  for (let i = 0; i < 5200; i++) {
    c.fillStyle = 'rgba(70,55,42,' + (0.015 + Math.random() * 0.05) + ')';
    c.fillRect(Math.random() * 1024, Math.random() * 700, 1.6, 1.6);
  }
  const g = c.createLinearGradient(0, 0, 1024, 700);
  g.addColorStop(0, 'rgba(255,255,255,0.10)');
  g.addColorStop(0.5, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.10)');
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 700);
  c.restore();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

/* Verity — yellow smiley ball that lives on the sofa */
function makeVerityBallTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const c = cv.getContext('2d');

  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#ffd31c');
  g.addColorStop(0.5, '#f7c500');
  g.addColorStop(1, '#e7b100');
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 512);

  /* paint the face on the +Z side of the sphere (u = 0.25) */
  const cx = 256;
  const cy = 256;

  c.fillStyle = '#15130d';
  c.beginPath();
  c.ellipse(cx - 62, 214, 18, 34, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(cx + 62, 214, 18, 34, 0, 0, Math.PI * 2);
  c.fill();

  c.strokeStyle = '#15130d';
  c.lineWidth = 30;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(cx - 108, 288);
  c.quadraticCurveTo(cx, 392, cx + 108, 288);
  c.stroke();

  c.lineWidth = 1.5;
  c.strokeStyle = 'rgba(255,255,255,0.5)';
  c.beginPath();
  c.ellipse(cx - 67, 204, 6, 12, 0, 0, Math.PI * 2);
  c.stroke();

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

/* retail box artwork */
function makeQuestBoxFront() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 592;
  const c = cv.getContext('2d');

  const g = c.createLinearGradient(0, 0, 0, 592);
  g.addColorStop(0, '#faf8f4');
  g.addColorStop(0.7, '#eeeae2');
  g.addColorStop(1, '#e2ddd4');
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 592);

  /* headset illustration */
  c.save();
  c.translate(640, 150);
  const bodyGrad = c.createLinearGradient(0, 0, 0, 250);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(1, '#d9d6cf');
  rr(c, 0, 0, 340, 236, 88);
  c.fillStyle = bodyGrad;
  c.fill();
  c.strokeStyle = 'rgba(50,52,56,0.25)';
  c.lineWidth = 5;
  c.stroke();
  c.beginPath();
  c.arc(112, 118, 54, 0, Math.PI * 2);
  c.fillStyle = 'rgba(40,44,52,0.14)';
  c.fill();
  c.beginPath();
  c.arc(228, 118, 54, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.arc(112, 118, 26, 0, Math.PI * 2);
  c.fillStyle = '#23262d';
  c.fill();
  c.beginPath();
  c.arc(228, 118, 26, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(40,44,52,0.3)';
  c.lineWidth = 10;
  c.beginPath();
  c.moveTo(18, 66);
  c.quadraticCurveTo(-40, 6, -18, -66);
  c.stroke();
  c.beginPath();
  c.moveTo(322, 66);
  c.quadraticCurveTo(380, 6, 358, -66);
  c.stroke();
  c.restore();

  c.fillStyle = '#2f3a4f';
  c.font = '600 54px ' + FONT;
  c.fillText('∞', 62, 116);
  c.fillStyle = '#20242c';
  c.font = '600 34px ' + FONT;
  c.fillText('meta', 122, 108);

  c.fillStyle = '#191b20';
  c.font = '700 132px ' + FONT;
  c.fillText('Quest 3', 60, 340);

  c.fillStyle = 'rgba(35,38,44,0.58)';
  c.font = '400 34px ' + FONT;
  c.fillText('Mixed reality headset', 64, 398);

  c.fillStyle = '#23262d';
  c.fillRect(0, 492, 1024, 100);
  c.fillStyle = '#f4f1ea';
  c.font = '500 32px ' + FONT;
  c.fillText('128 GB', 64, 552);
  c.fillStyle = 'rgba(244,241,234,0.62)';
  c.font = '400 26px ' + FONT;
  c.fillText('Snapdragon XR2 Gen 2  ·  All-in-one', 260, 551);

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

function makeQuestBoxTop() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 748;
  const c = cv.getContext('2d');

  const g = c.createLinearGradient(0, 0, 0, 748);
  g.addColorStop(0, '#fbf9f5');
  g.addColorStop(1, '#e5e0d7');
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 748);

  c.fillStyle = '#2f3a4f';
  c.font = '600 90px ' + FONT;
  c.textAlign = 'center';
  c.fillText('∞ meta', 512, 190);

  c.fillStyle = '#191b20';
  c.font = '700 150px ' + FONT;
  c.fillText('Quest 3', 512, 400);

  c.fillStyle = 'rgba(35,38,44,0.55)';
  c.font = '400 40px ' + FONT;
  c.fillText('MIXED REALITY', 512, 488);

  c.strokeStyle = 'rgba(35,38,44,0.22)';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(300, 560);
  c.lineTo(724, 560);
  c.stroke();

  c.fillStyle = 'rgba(35,38,44,0.45)';
  c.font = '400 28px ' + FONT;
  c.fillText('128 GB  ·  Meta Quest 3', 512, 630);

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

function makeWindowTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1200;
  cv.height = 720;
  const c = cv.getContext('2d');
  const sky = c.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#a9c8e2');
  sky.addColorStop(0.45, '#d9e6ec');
  sky.addColorStop(0.7, '#f6e7ce');
  sky.addColorStop(1, '#e9d3b4');
  c.fillStyle = sky;
  c.fillRect(0, 0, 1200, 720);
  const sun = c.createRadialGradient(760, 300, 10, 760, 300, 330);
  sun.addColorStop(0, 'rgba(255,244,215,0.95)');
  sun.addColorStop(0.4, 'rgba(255,236,196,0.45)');
  sun.addColorStop(1, 'rgba(255,236,196,0)');
  c.fillStyle = sun;
  c.fillRect(0, 0, 1200, 720);
  c.fillStyle = 'rgba(150,165,155,0.55)';
  c.beginPath();
  c.moveTo(0, 560);
  c.bezierCurveTo(180, 500, 330, 545, 520, 520);
  c.bezierCurveTo(720, 492, 900, 540, 1200, 505);
  c.lineTo(1200, 720); c.lineTo(0, 720); c.closePath(); c.fill();
  c.fillStyle = 'rgba(110,130,118,0.5)';
  c.beginPath();
  c.moveTo(0, 620);
  c.bezierCurveTo(220, 575, 380, 610, 560, 590);
  c.bezierCurveTo(780, 565, 980, 610, 1200, 580);
  c.lineTo(1200, 720); c.lineTo(0, 720); c.closePath(); c.fill();
  for (let i = 0; i < 34; i++) {
    const x = -30 + Math.random() * 1260;
    const baseY = 588 + Math.random() * 72;
    const h = 42 + Math.random() * 100;
    const w = 14 + Math.random() * 22;
    c.fillStyle = 'rgba(64,86,70,' + (0.3 + Math.random() * 0.28) + ')';
    c.beginPath();
    c.moveTo(x - w / 2, baseY);
    c.quadraticCurveTo(x - w * 0.34, baseY - h * 0.55, x, baseY - h);
    c.quadraticCurveTo(x + w * 0.34, baseY - h * 0.55, x + w / 2, baseY);
    c.closePath();
    c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,0.28)';
  c.beginPath();
  c.ellipse(300, 150, 170, 50, -0.1, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(420, 190, 110, 34, -0.1, 0, Math.PI * 2);
  c.fill();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

function makeArtTexture(hueA, hueB, variant) {
  const cv = document.createElement('canvas');
  cv.width = 700;
  cv.height = 880;
  const c = cv.getContext('2d');
  c.fillStyle = '#efe7db';
  c.fillRect(0, 0, 700, 880);
  const g = c.createLinearGradient(0, 0, 700, 880);
  g.addColorStop(0, hueA);
  g.addColorStop(1, hueB);
  c.fillStyle = g;
  c.fillRect(60, 60, 580, 760);
  c.globalAlpha = 0.55;
  c.fillStyle = '#f4efe6';
  if (variant === 0) {
    c.beginPath(); c.arc(300, 340, 210, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(30,32,40,0.55)';
    c.beginPath(); c.arc(430, 520, 150, 0, Math.PI * 2); c.fill();
  } else {
    c.beginPath();
    c.moveTo(120, 700); c.bezierCurveTo(260, 320, 470, 300, 600, 560);
    c.bezierCurveTo(520, 760, 280, 800, 120, 700);
    c.fill();
    c.fillStyle = 'rgba(250,250,250,0.5)';
    c.beginPath(); c.ellipse(350, 300, 220, 90, 0.4, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

/* ---------------- room ---------------- */

/* ---------------- jumpscare ---------------- */

const scareState = { active: false, t: 0, cooldown: 0, armed: true };

function makeScareTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 1024;
  const c = cv.getContext('2d');

  c.fillStyle = '#050506';
  c.fillRect(0, 0, 1024, 1024);

  const glow = c.createRadialGradient(512, 500, 40, 512, 500, 620);
  glow.addColorStop(0, 'rgba(96,12,14,0.4)');
  glow.addColorStop(0.55, 'rgba(38,6,8,0.18)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, 1024, 1024);

  /* face */
  const faceGrad = c.createRadialGradient(470, 420, 60, 512, 500, 420);
  faceGrad.addColorStop(0, '#ded6c6');
  faceGrad.addColorStop(0.55, '#b8ae9c');
  faceGrad.addColorStop(1, '#6e665a');
  c.beginPath();
  c.ellipse(512, 500, 305, 372, 0, 0, Math.PI * 2);
  c.fillStyle = faceGrad;
  c.fill();

  /* shading */
  const shade = c.createLinearGradient(0, 130, 0, 900);
  shade.addColorStop(0, 'rgba(255,255,255,0.08)');
  shade.addColorStop(0.55, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.42)');
  c.fillStyle = shade;
  c.beginPath();
  c.ellipse(512, 500, 305, 372, 0, 0, Math.PI * 2);
  c.fill();

  /* hair strands */
  c.fillStyle = '#070707';
  const rand = Math.random;
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2;
    const x = 512 + Math.cos(a) * 300;
    const y = 500 + Math.sin(a) * 366;
    c.save();
    c.translate(x, y);
    c.rotate(a + Math.PI / 2);
    c.beginPath();
    c.moveTo(-22, 0);
    c.quadraticCurveTo(0, 90 + rand() * 150, 22, 0);
    c.closePath();
    c.fill();
    c.restore();
  }

  /* eyes */
  function eye(cx, cy, tilt) {
    c.save();
    c.translate(cx, cy);
    c.rotate(tilt);
    c.beginPath();
    c.ellipse(0, 0, 92, 66, 0, 0, Math.PI * 2);
    c.fillStyle = '#090504';
    c.fill();
    const g = c.createRadialGradient(0, 0, 6, 0, 0, 70);
    g.addColorStop(0, 'rgba(120,10,10,0.55)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fill();
    c.beginPath();
    c.arc(6, 4, 7, 0, Math.PI * 2);
    c.save();
    c.shadowColor = '#ff2626';
    c.shadowBlur = 26;
    c.fillStyle = '#ff1f1f';
    c.fill();
    c.restore();
    c.beginPath();
    c.arc(6, 4, 2.2, 0, Math.PI * 2);
    c.fillStyle = '#2a0000';
    c.fill();
    /* red veins */
    c.strokeStyle = 'rgba(120,18,20,0.6)';
    c.lineWidth = 3;
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      c.moveTo(-70 + k * 16, -46);
      c.quadraticCurveTo(-30 + k * 8, -10, -8, 0);
      c.stroke();
    }
    c.restore();
  }
  eye(397, 432, 0.1);
  eye(627, 432, -0.1);

  /* nose */
  c.fillStyle = 'rgba(30,20,18,0.85)';
  c.beginPath();
  c.moveTo(512, 500);
  c.lineTo(478, 608);
  c.quadraticCurveTo(512, 628, 546, 608);
  c.closePath();
  c.fill();

  /* mouth */
  c.beginPath();
  c.moveTo(370, 700);
  c.quadraticCurveTo(512, 640, 654, 700);
  c.quadraticCurveTo(700, 820, 512, 880);
  c.quadraticCurveTo(324, 820, 370, 700);
  c.closePath();
  c.fillStyle = '#100405';
  c.fill();
  c.strokeStyle = 'rgba(90,14,16,0.8)';
  c.lineWidth = 6;
  c.stroke();

  /* teeth */
  c.fillStyle = '#e9e2cf';
  for (let i = 0; i < 7; i++) {
    const x = 392 + i * 40;
    c.beginPath();
    c.moveTo(x, 708);
    c.lineTo(x + 34, 708);
    c.lineTo(x + 17, 762 + (i % 3) * 12);
    c.closePath();
    c.fill();
  }
  for (let i = 0; i < 6; i++) {
    const x = 410 + i * 40;
    c.beginPath();
    c.moveTo(x, 846);
    c.lineTo(x + 32, 846);
    c.lineTo(x + 16, 786 - (i % 3) * 10);
    c.closePath();
    c.fill();
  }

  /* cracks and blood */
  c.strokeStyle = 'rgba(70,6,8,0.75)';
  c.lineWidth = 4;
  const cracks = [
    [300, 300, 360, 420, 330, 520],
    [720, 320, 670, 430, 700, 540],
    [512, 600, 545, 650, 520, 690],
    [430, 480, 380, 500, 365, 560],
    [600, 500, 640, 540, 655, 590]
  ];
  cracks.forEach((p) => {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    c.quadraticCurveTo(p[2], p[3], p[4], p[5]);
    c.stroke();
  });

  c.fillStyle = 'rgba(110,8,10,0.55)';
  for (let i = 0; i < 10; i++) {
    const x = 360 + rand() * 300;
    const y = 430 + rand() * 120;
    c.beginPath();
    c.ellipse(x, y, 2 + rand() * 4, 8 + rand() * 26, 0, 0, Math.PI * 2);
    c.fill();
  }

  /* grain */
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = 'rgba(255,255,255,' + (0.01 + Math.random() * 0.035) + ')';
    c.fillRect(Math.random() * 1024, Math.random() * 1024, 1.2, 1.2);
  }

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

function buildScarePlane() {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.25, 1.25),
    new THREE.MeshBasicMaterial({
      map: makeScareTexture(),
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    })
  );
  mesh.position.set(0, 0, -0.45);
  mesh.renderOrder = 250;
  mesh.visible = false;
  return mesh;
}

function updateScare(t, dt, yaw) {
  if (!scarePlane) return;
  if (!roomGroup || !roomGroup.visible) {
    if (scareState.active || scarePlane.visible) {
      scareState.active = false;
      scarePlane.visible = false;
      camera.position.x = 0;
      camera.rotation.z = 0;
    }
    return;
  }
  const fz = -Math.cos(yaw);
  const lookingBack = fz > 0.32;

  if (scareState.cooldown > 0) scareState.cooldown = Math.max(0, scareState.cooldown - dt);

  if (!scareState.active) {
    if (!lookingBack) scareState.armed = true;
    if (lookingBack && scareState.armed && scareState.cooldown <= 0) {
      scareState.active = true;
      scareState.t = 0;
      scareState.cooldown = 7;
      scareState.armed = false;
      scarePlane.visible = true;
      scarePlane.material.opacity = 1;
      if (typeof playScream === 'function') playScream();
    }
  }

  if (!scareState.active) return;

  scareState.t += dt;
  const st = scareState.t;
  let scale = 1.3;
  let opacity = 1;

  if (st < 0.12) {
    scale = 0.3 + (st / 0.12) * 0.48;
  } else if (st < 0.55) {
    scale = 0.78 + Math.sin(st * 70) * 0.02;
  } else if (st < 0.95) {
    scale = 0.78 + (st - 0.55) * 0.28;
    opacity = 1 - (st - 0.55) / 0.4;
  } else {
    scareState.active = false;
    scarePlane.visible = false;
    camera.position.x = 0;
    camera.rotation.z = 0;
    return;
  }

  scarePlane.scale.setScalar(scale);
  scarePlane.material.opacity = opacity;
  scarePlane.position.x = (Math.random() - 0.5) * 0.03;
  scarePlane.position.y = (Math.random() - 0.5) * 0.03;

  if (st < 0.72) {
    camera.position.x = (Math.random() - 0.5) * 0.03;
    camera.position.y = 1.6 + (Math.random() - 0.5) * 0.03;
    camera.rotation.z = (Math.random() - 0.5) * 0.025;
  } else {
    camera.position.x = 0;
    camera.rotation.z = 0;
  }
}

function buildRoom() {
  const room = new THREE.Group();
  room.name = 'room';
  scene.add(room);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(8.6, 96),
    new THREE.MeshStandardMaterial({ map: makeWoodTexture(), roughness: 0.62, metalness: 0.03 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  room.add(floor);

  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(4.0, 2.8),
    new THREE.MeshStandardMaterial({ map: makeRugTexture(), transparent: true, roughness: 0.98 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.rotation.z = 0.06;
  rug.position.set(0.85, 0.012, -3.55);
  rug.receiveShadow = true;
  room.add(rug);

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(8.6, 8.6, 4.6, 96, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xd7cec2, roughness: 0.98, metalness: 0, side: THREE.BackSide })
  );
  wall.position.y = 2.3;
  room.add(wall);

  const baseboard = new THREE.Mesh(
    new THREE.CylinderGeometry(8.56, 8.56, 0.16, 96, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x5b4c3e, roughness: 0.8, side: THREE.BackSide })
  );
  baseboard.position.y = 0.08;
  room.add(baseboard);

  const wainscot = new THREE.Mesh(
    new THREE.CylinderGeometry(8.575, 8.575, 0.86, 96, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xcabfb2, roughness: 0.97, side: THREE.BackSide })
  );
  wainscot.position.y = 0.6;
  room.add(wainscot);

  const chairRail = new THREE.Mesh(
    new THREE.CylinderGeometry(8.55, 8.55, 0.045, 96, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xb4a695, roughness: 0.9, side: THREE.BackSide })
  );
  chairRail.position.y = 1.04;
  room.add(chairRail);

  const ceiling = new THREE.Mesh(
    new THREE.CircleGeometry(8.6, 96),
    new THREE.MeshStandardMaterial({ color: 0xe3dacd, roughness: 1, emissive: 0x6a6054, emissiveIntensity: 0.6 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 4.59;
  room.add(ceiling);

  /* window */
  const win = new THREE.Mesh(
    new THREE.PlaneGeometry(4.9, 2.7),
    new THREE.MeshBasicMaterial({ map: makeWindowTexture(), toneMapped: false })
  );
  win.position.set(-0.1, 2.35, -7.96);
  room.add(win);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3a3128, roughness: 0.55, metalness: 0.15 });
  function frameBox(w, h, d, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat);
    m.position.set(x, y, z);
    m.castShadow = true;
    room.add(m);
    return m;
  }
  frameBox(5.1, 0.12, 0.16, -0.1, 3.73, -7.9);
  frameBox(5.1, 0.12, 0.16, -0.1, 0.97, -7.9);
  frameBox(0.12, 2.9, 0.16, -2.65, 2.35, -7.9);
  frameBox(0.12, 2.9, 0.16, 2.45, 2.35, -7.9);
  frameBox(0.075, 2.62, 0.14, -0.95, 2.35, -7.88);
  frameBox(0.075, 2.62, 0.14, 0.75, 2.35, -7.88);
  frameBox(4.9, 0.075, 0.14, -0.1, 2.35, -7.88);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.09, 0.34), new THREE.MeshStandardMaterial({ color: 0x6f5c49, roughness: 0.7 }));
  sill.position.set(-0.1, 0.93, -7.78);
  sill.castShadow = true;
  room.add(sill);

  const curtainMat = new THREE.MeshStandardMaterial({ color: 0xe0d3bf, roughness: 0.95 });
  [-2.85, 2.62].forEach((x) => {
    const cur = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.5, 0.14), curtainMat);
    cur.position.set(x, 2.15, -7.55);
    cur.rotation.y = x < 0 ? 0.06 : -0.06;
    cur.castShadow = true;
    room.add(cur);
  });

  /* sofa */
  const fabric = new THREE.MeshStandardMaterial({ color: 0xb9a68f, roughness: 0.98 });
  const fabricDark = new THREE.MeshStandardMaterial({ color: 0x9e8b74, roughness: 0.99 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b3626, roughness: 0.62, metalness: 0.03 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x2b2620, roughness: 0.4, metalness: 0.7 });

  function box(w, h, d, mat, x, y, z, parent) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    (parent || room).add(m);
    return m;
  }

  const sofa = new THREE.Group();
  sofa.position.set(2.95, 0, -4.65);
  sofa.rotation.y = -0.58;
  room.add(sofa);
  box(2.35, 0.32, 0.98, fabricDark, 0, 0.27, 0, sofa);
  box(2.35, 0.76, 0.24, fabricDark, 0, 0.74, -0.36, sofa);
  box(0.24, 0.56, 0.98, fabricDark, -1.09, 0.5, 0, sofa);
  box(0.24, 0.56, 0.98, fabricDark, 1.09, 0.5, 0, sofa);
  for (let i = 0; i < 3; i++) {
    const cg = new THREE.CapsuleGeometry(0.14, 0.38, 5, 14);
    cg.rotateZ(Math.PI / 2);
    const cush = new THREE.Mesh(cg, fabric);
    cush.scale.set(1, 0.5, 1.05);
    cush.position.set(-0.7 + i * 0.7, 0.52, 0.06);
    cush.castShadow = true;
    cush.receiveShadow = true;
    sofa.add(cush);
  }
  [-1.02, 1.02].forEach((x) => {
    [-0.32, 0.32].forEach((z) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.024, 0.14, 10), woodMat);
      leg.position.set(x, 0.07, z);
      leg.castShadow = true;
      sofa.add(leg);
    });
  });
  const pillow = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.22, 4, 12), new THREE.MeshStandardMaterial({ color: 0x7d8b7a, roughness: 0.95 }));
  pillow.rotation.z = Math.PI / 2;
  pillow.scale.set(1, 0.62, 1);
  pillow.position.set(0.6, 0.7, -0.22);
  pillow.castShadow = true;
  sofa.add(pillow);

  /* Verity — yellow smiley ball sitting on the sofa */
  const verityBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 64, 40),
    new THREE.MeshPhysicalMaterial({
      map: makeVerityBallTexture(),
      roughness: 0.34,
      metalness: 0,
      clearcoat: 0.55,
      clearcoatRoughness: 0.32
    })
  );
  verityBall.name = 'verityBall';
  verityBall.position.set(-0.55, 0.855, 0.1);
  verityBall.rotation.y = 0.02;
  verityBall.castShadow = true;
  verityBall.receiveShadow = true;
  sofa.add(verityBall);

  /* coffee table — moved to the right of the sofa */
  const table = new THREE.Group();
  table.position.set(4.58, 0, -3.58);
  table.rotation.y = -0.58;
  room.add(table);
  box(1.55, 0.07, 0.86, woodMat, 0, 0.43, 0, table);
  box(0.08, 0.4, 0.72, woodMat, -0.62, 0.21, 0, table);
  box(0.08, 0.4, 0.72, woodMat, 0.62, 0.21, 0, table);
  box(1.3, 0.04, 0.62, woodMat, 0, 0.14, 0, table);

  const mugMat = new THREE.MeshStandardMaterial({ color: 0xe9e2d6, roughness: 0.5 });
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.038, 0.09, 20), mugMat);
  mug.position.set(0.33, 0.51, 0.13);
  mug.castShadow = true;
  table.add(mug);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.009, 8, 16), mugMat);
  handle.position.set(0.375, 0.51, 0.13);
  handle.rotation.y = Math.PI / 2;
  table.add(handle);

  const bookColors = [0x435268, 0x8a6a4d, 0x6f7f6d];
  for (let i = 0; i < 3; i++) {
    box(0.34, 0.045, 0.25, new THREE.MeshStandardMaterial({ color: bookColors[i], roughness: 0.8 }), -0.3, 0.49 + i * 0.046, 0.05, table);
  }

  /* Meta Quest 3 retail box on the table */
  const questBoxSide = new THREE.MeshStandardMaterial({ color: 0xe8e3da, roughness: 0.72 });
  const questBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.3, 0.38),
    [
      questBoxSide,
      questBoxSide,
      new THREE.MeshStandardMaterial({ map: makeQuestBoxTop(), roughness: 0.62 }),
      questBoxSide,
      new THREE.MeshStandardMaterial({ map: makeQuestBoxFront(), roughness: 0.62 }),
      questBoxSide
    ]
  );
  questBox.position.set(0.28, 0.615, -0.16);
  questBox.rotation.y = 0.05;
  questBox.castShadow = true;
  questBox.receiveShadow = true;
  table.add(questBox);

  /* plant */
  const plant = new THREE.Group();
  plant.position.set(-3.05, 0, -5.15);
  room.add(plant);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.42, 24), new THREE.MeshStandardMaterial({ color: 0x8c7c6a, roughness: 0.9 }));
  pot.position.y = 0.21;
  pot.castShadow = true;
  plant.add(pot);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 20), new THREE.MeshStandardMaterial({ color: 0x2f251c, roughness: 1 }));
  soil.position.y = 0.42;
  plant.add(soil);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3d6b4c, roughness: 0.85, side: THREE.DoubleSide });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x497a55, roughness: 0.85, side: THREE.DoubleSide });
  for (let i = 0; i < 11; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), i % 2 ? leafMat : leafMat2);
    const a = (i / 11) * Math.PI * 2;
    leaf.scale.set(0.035, 0.34 + Math.random() * 0.16, 0.075);
    leaf.position.set(Math.cos(a) * 0.09, 0.78 + Math.random() * 0.12, Math.sin(a) * 0.09);
    leaf.rotation.set(Math.cos(a) * 0.5, 0, Math.sin(a) * -0.5);
    leaf.castShadow = true;
    plant.add(leaf);
  }

  /* floor lamp */
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-4.15, 0, -2.5);
  room.add(lampGroup);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.035, 24), metalMat);
  lampBase.position.y = 0.02;
  lampGroup.add(lampBase);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.42, 12), metalMat);
  pole.position.y = 0.73;
  lampGroup.add(pole);
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.27, 0.34, 28, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf3d7b2, emissive: 0xffb268, emissiveIntensity: 1.5, roughness: 0.85, side: THREE.DoubleSide })
  );
  shade.position.y = 1.53;
  lampGroup.add(shade);
  const bulb = new THREE.PointLight(0xffb370, 16, 7, 2);
  bulb.position.y = 1.47;
  lampGroup.add(bulb);
  const lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd9aa, toneMapped: false }));
  lampGlow.position.y = 1.45;
  lampGroup.add(lampGlow);

  /* sideboard */
  const side = new THREE.Group();
  side.position.set(-5.35, 0, -4.35);
  side.rotation.y = 0.9;
  room.add(side);
  box(1.9, 0.72, 0.46, woodMat, 0, 0.45, 0, side);
  box(2.0, 0.05, 0.5, new THREE.MeshStandardMaterial({ color: 0x5b4330, roughness: 0.5 }), 0, 0.84, 0, side);
  box(0.06, 0.12, 0.06, metalMat, -0.7, 0.06, 0, side);
  box(0.06, 0.12, 0.06, metalMat, 0.7, 0.06, 0, side);
  [-0.55, 0.05, 0.6].forEach((x, i) => {
    const vg = new THREE.CylinderGeometry(0.055 + i * 0.012, 0.042, 0.22 + i * 0.05, 16);
    const v = new THREE.Mesh(vg, new THREE.MeshStandardMaterial({ color: [0xa88a6b, 0x6f7c72, 0x9b6a52][i], roughness: 0.6 }));
    v.position.set(x, 0.98 + i * 0.02, 0);
    v.castShadow = true;
    side.add(v);
  });

  /* bookshelf */
  const shelf = new THREE.Group();
  shelf.position.set(-6.55, 0, 0.7);
  shelf.lookAt(0, 1.1, 0);
  room.add(shelf);
  const shelfWood = new THREE.MeshStandardMaterial({ color: 0x5a4230, roughness: 0.6 });
  box(1.5, 2.3, 0.06, shelfWood, 0, 1.15, -0.16, shelf);
  box(0.07, 2.3, 0.32, shelfWood, -0.75, 1.15, 0, shelf);
  box(0.07, 2.3, 0.32, shelfWood, 0.75, 1.15, 0, shelf);
  box(1.5, 0.07, 0.32, shelfWood, 0, 2.28, 0, shelf);
  box(1.5, 0.07, 0.32, shelfWood, 0, 0.06, 0, shelf);
  const bookPalette = [0x6c4a38, 0x8b5b45, 0x4c5a68, 0x77664b, 0x5c6c57, 0xa47c58, 0x39434f];
  for (let s = 0; s < 4; s++) {
    const shelfY = 0.18 + s * 0.55;
    box(1.36, 0.035, 0.28, shelfWood, 0, shelfY + 0.02, 0.02, shelf);
    let bx = -0.63;
    let bi = 0;
    while (bx < 0.56) {
      const bw = 0.035 + ((bi * 7 + s * 3) % 5) * 0.011;
      const bh = 0.21 + ((bi * 3 + s * 5) % 4) * 0.035;
      const color = bookPalette[(bi + s * 2) % bookPalette.length];
      const b = box(bw, bh, 0.19, new THREE.MeshStandardMaterial({ color, roughness: 0.85 }), bx + bw / 2, shelfY + 0.03 + bh / 2, 0.055, shelf);
      b.rotation.z = ((bi + s) % 9 === 0) ? 0.06 : 0;
      bx += bw + 0.012;
      bi++;
    }
  }
  const shelfVase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.05, 0.22, 16),
    new THREE.MeshStandardMaterial({ color: 0x8f7a61, roughness: 0.5 })
  );
  shelfVase.position.set(0.42, 2.42, 0.02);
  shelfVase.castShadow = true;
  shelf.add(shelfVase);

  /* artwork */
  function art(x, y, z, hueA, hueB, variant, w, h, map) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.lookAt(0, y, 0);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.045), new THREE.MeshStandardMaterial({ color: 0x2a2722, roughness: 0.5 }));
    frame.castShadow = true;
    g.add(frame);
    const canvas = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: map || makeArtTexture(hueA, hueB, variant) })
    );
    canvas.position.z = 0.026;
    g.add(canvas);
    room.add(g);
  }
  const oguzokSrc = (typeof OGUZOK_IMAGE === 'string') ? OGUZOK_IMAGE : 'assets/oguzok.jpg';
  const oguzokTex = new THREE.TextureLoader().load(oguzokSrc);
  oguzokTex.colorSpace = THREE.SRGBColorSpace;
  oguzokTex.anisotropy = maxAniso;
  const zhalSrc = (typeof ZHAL_IMAGE === 'string') ? ZHAL_IMAGE : 'assets/zhal.png';
  const zhalTex = new THREE.TextureLoader().load(zhalSrc);
  zhalTex.colorSpace = THREE.SRGBColorSpace;
  zhalTex.anisotropy = maxAniso;
  art(4.55, 2.25, -7.15, null, null, 0, 1.6, 1.0, oguzokTex);
  art(-5.85, 2.3, -6.0, '#5e7f76', '#d5b98c', 1, 1.05, 1.3);
  art(6.55, 2.28, -5.45, null, null, 1, 1.3, 1.03, zhalTex);

  /* meme gallery wall to the right of the sofa */
  function memeTex(data, file) {
    const src = (typeof data === 'string') ? data : file;
    const t = new THREE.TextureLoader().load(src);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }
  const meme1 = memeTex(typeof MEME1_IMAGE === 'string' ? MEME1_IMAGE : null, 'assets/memewall1.jpg');
  const meme2 = memeTex(typeof MEME2_IMAGE === 'string' ? MEME2_IMAGE : null, 'assets/memewall2.jpg');
  const meme3 = memeTex(typeof MEME3_IMAGE === 'string' ? MEME3_IMAGE : null, 'assets/memewall3.jpg');
  const meme4 = memeTex(typeof MEME4_IMAGE === 'string' ? MEME4_IMAGE : null, 'assets/memewall4.jpg');
  const meme5 = memeTex(typeof MEME5_IMAGE === 'string' ? MEME5_IMAGE : null, 'assets/memewall5.jpg');

  const wallR = 8.45;
  function artAngle(a, y, w, h, tex) {
    art(Math.sin(a) * wallR, y, -Math.cos(a) * wallR, null, null, 0, w, h, tex);
  }
  artAngle(1.03, 2.62, 0.60, 0.82, meme1);
  artAngle(1.15, 2.62, 0.78, 0.69, meme2);
  artAngle(1.27, 2.62, 0.54, 0.91, meme3);
  artAngle(1.09, 1.75, 0.68, 0.68, meme4);
  artAngle(1.21, 1.75, 0.62, 0.62, meme5);

  /* door */
  const door = new THREE.Group();
  door.position.set(-8.05, 0, -2.6);
  door.lookAt(0, 0, 0);
  room.add(door);
  const frameD = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.5, 0.1), new THREE.MeshStandardMaterial({ color: 0x41382e, roughness: 0.85 }));
  frameD.position.y = 1.25;
  door.add(frameD);
  const panelD = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 2.32), new THREE.MeshStandardMaterial({ color: 0x595045, roughness: 0.85 }));
  panelD.position.set(0, 1.22, 0.055);
  door.add(panelD);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshStandardMaterial({ color: 0x9b8a6a, metalness: 0.8, roughness: 0.35 }));
  knob.position.set(0.42, 1.12, 0.1);
  door.add(knob);

  /* ceiling light */
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.022, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0xf0d9b8, emissive: 0xffc98c, emissiveIntensity: 1.2, roughness: 0.6 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0.5, 4.5, -2.2);
  room.add(ring);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.33, 32), new THREE.MeshBasicMaterial({ color: 0xffe3bb, toneMapped: false }));
  disc.rotation.x = Math.PI / 2;
  disc.position.set(0.5, 4.49, -2.2);
  room.add(disc);

  /* lights */
  room.add(new THREE.HemisphereLight(0xccd9ee, 0x7b6957, 1.05));

  const sun = new THREE.DirectionalLight(0xffe0bb, 2.05);
  sun.position.set(2.8, 4.9, -7.4);
  sun.target.position.set(-0.6, 0.9, 0.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -8;
  sun.shadow.camera.right = 8;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -8;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 24;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  room.add(sun);
  room.add(sun.target);

  const fill = new THREE.DirectionalLight(0x93b7ff, 0.5);
  fill.position.set(-3.5, 2.6, 4.5);
  room.add(fill);

  const ceilLight = new THREE.PointLight(0xffd6a8, 26, 11, 2);
  ceilLight.position.set(0.5, 4.1, -2.2);
  room.add(ceilLight);

  /* dust */
  const dustGeo = new THREE.BufferGeometry();
  const count = 130;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 11;
    pos[i * 3 + 1] = 0.4 + Math.random() * 3.2;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 11;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xffe6c2, size: 0.012, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })
  );
  dust.name = 'dust';
  room.add(dust);

  return room;
}

roomGroup = buildRoom();
scarePlane = buildScarePlane();
camera.add(scarePlane);
