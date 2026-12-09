'use strict';

/* ============================================================
   UI: canvas panels — dock, library, quick settings, tooltip.
   ============================================================ */

const ui = new THREE.Group();
scene.add(ui);

var panels = {};

/* ---------------- panel factory ---------------- */

function makePanel(cfg) {
  const canvas = document.createElement('canvas');
  canvas.width = cfg.pxW;
  canvas.height = cfg.pxH;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAniso;

  const worldH = cfg.worldW * cfg.pxH / cfg.pxW;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(cfg.worldW, worldH),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false, opacity: 1 })
  );
  mesh.position.copy(cfg.position);
  if (cfg.rotationY) mesh.rotation.y = cfg.rotationY;
  mesh.renderOrder = cfg.renderOrder || 20;
  ui.add(mesh);

  const panel = {
    id: cfg.id, mesh, canvas, ctx, texture,
    pxW: cfg.pxW, pxH: cfg.pxH, worldW: cfg.worldW, worldH,
    regions: [], open: !!cfg.open, anim: cfg.open ? 1 : 0
  };
  mesh.userData.panel = panel;
  if (!cfg.open) {
    mesh.visible = false;
    mesh.material.opacity = 0;
  }
  panels[cfg.id] = panel;
  return panel;
}

function paintGlass(c, W, H, r) {
  c.clearRect(0, 0, W, H);
  rr(c, 2, 2, W - 4, H - 4, r);
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, 'rgba(34,38,48,0.95)');
  bg.addColorStop(0.45, 'rgba(20,23,31,0.965)');
  bg.addColorStop(1, 'rgba(12,14,19,0.975)');
  c.fillStyle = bg;
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.10)';
  c.lineWidth = 2;
  c.stroke();

  c.save();
  rr(c, 2, 2, W - 4, H - 4, r);
  c.clip();
  const sheen = c.createLinearGradient(0, 0, W * 0.45, H * 0.5);
  sheen.addColorStop(0, 'rgba(255,255,255,0.10)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.025)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = sheen;
  c.fillRect(0, 0, W, H);
  const shade = c.createLinearGradient(0, H * 0.62, 0, H);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.16)');
  c.fillStyle = shade;
  c.fillRect(0, 0, W, H);
  c.restore();
}

/* ============================================================
   DOCK
   ============================================================ */

const DOCK_ICONS = [
  { id: 'library',  icon: 'grid',     label: 'Библиотека' },
  { id: 'explore',  icon: 'compass',  label: 'Обзор' },
  { id: 'store',    icon: 'bag',      label: 'Магазин' },
  { id: 'browser',  icon: 'globe',    label: 'Браузер' },
  { id: 'gallery',  icon: 'photo',    label: 'Галерея' },
  { id: 'people',   icon: 'users',    label: 'Люди' },
  { id: 'files',    icon: 'folder',   label: 'Файлы' },
  { id: 'settings', icon: 'gear',     label: 'Настройки' }
];

function drawDock() {
  const p = panels.dock;
  const c = p.ctx, W = p.pxW, H = p.pxH;
  c.clearRect(0, 0, W, H);
  const regions = [];

  const pill = { x: 20, y: 16, w: W - 40, h: H - 32, r: (H - 32) / 2 };
  rr(c, pill.x, pill.y, pill.w, pill.h, pill.r);
  const bg = c.createLinearGradient(0, pill.y, 0, pill.y + pill.h);
  bg.addColorStop(0, 'rgba(44,48,60,0.78)');
  bg.addColorStop(0.5, 'rgba(20,23,31,0.88)');
  bg.addColorStop(1, 'rgba(30,34,43,0.80)');
  c.fillStyle = bg;
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.13)';
  c.lineWidth = 2;
  c.stroke();

  c.save();
  rr(c, pill.x, pill.y, pill.w, pill.h, pill.r);
  c.clip();
  const sheen = c.createLinearGradient(0, pill.y, 0, pill.y + pill.h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
  sheen.addColorStop(0.35, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = sheen;
  c.fillRect(0, 0, W, H);
  const innerGlow = c.createRadialGradient(W * 0.5, H * 0.25, 10, W * 0.5, H * 0.4, W * 0.45);
  innerGlow.addColorStop(0, 'rgba(140,180,255,0.06)');
  innerGlow.addColorStop(1, 'rgba(140,180,255,0)');
  c.fillStyle = innerGlow;
  c.fillRect(0, 0, W, H);
  c.restore();

  // meta logo
  drawMetaLogo(c, 118, H / 2, 44);
  c.strokeStyle = 'rgba(255,255,255,0.10)';
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(202, 62);
  c.lineTo(202, H - 62);
  c.stroke();

  // app icons
  const startX = 302, step = 156;
  DOCK_ICONS.forEach((it, i) => {
    const x = startX + i * step;
    const hovered = state.hoverKey === 'dock-' + it.id;
    if (hovered) {
      const hg = c.createRadialGradient(x, H / 2, 8, x, H / 2, 96);
      hg.addColorStop(0, 'rgba(150,200,255,0.28)');
      hg.addColorStop(0.55, 'rgba(120,175,255,0.12)');
      hg.addColorStop(1, 'rgba(120,175,255,0)');
      c.fillStyle = hg;
      c.beginPath();
      c.arc(x, H / 2, 96, 0, Math.PI * 2);
      c.fill();
    }
    drawIcon(c, it.icon, x, H / 2, hovered ? 82 : 66,
      hovered ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0.94)', 1.65);
    regions.push({
      id: 'dock-' + it.id, x: x - 70, y: H / 2 - 70, w: 140, h: 140,
      kind: 'circle', interactive: true, tooltip: it.label, dock: true,
      action: () => dockAction(it)
    });
  });

  c.strokeStyle = 'rgba(255,255,255,0.10)';
  c.beginPath();
  c.moveTo(1489, 62);
  c.lineTo(1489, H - 62);
  c.stroke();

  // time
  txt(c, fmtTime(), 1696, H / 2 + 1, '500 50px ' + FONT, 'rgba(255,255,255,0.94)', 'center', 'middle');

  // wifi + battery
  drawIcon(c, 'wifi', 1858, H / 2, 46, 'rgba(255,255,255,0.86)', 1.7);
  drawBattery(c, 1912, H / 2 - 14, 58, 28, 0.86, 'rgba(255,255,255,0.86)');

  regions.push({
    id: 'dock-status', x: 1540, y: 40, w: 488, h: H - 80,
    kind: 'rect', r: 34, interactive: true, tooltip: 'Быстрые настройки',
    action: () => toggleQuickSettings()
  });

  p.regions = regions;
  p.texture.needsUpdate = true;
}

function dockAction(it) {
  if (it.id === 'library') { toggleLibrary(); return; }
  if (it.id === 'settings') { toggleSettings(); return; }
  openApp(it.id);
}

/* ============================================================
   LIBRARY
   ============================================================ */

function visibleApps() {
  let list = APPS.slice();
  const cat = CATS.find((x) => x.id === state.category);
  if (cat && cat.apps) list = list.filter((a) => cat.apps.indexOf(a.key) >= 0);
  if (state.category === 'installed') list = list.filter((a) => a.key !== 'more');
  if (state.category === 'updates') list = [];
  const q = state.query.trim().toLowerCase();
  if (q) {
    list = list.filter((a) => t(a.name).toLowerCase().indexOf(q) >= 0 || a.key.indexOf(q) >= 0);
  }
  if (state.sort === 'name') list.sort((a, b) => t(a.name).localeCompare(t(b.name), state.lang === 'en' ? 'en' : 'ru'));
  return list;
}

function drawLibrary() {
  const p = panels.library;
  const c = p.ctx, W = p.pxW, H = p.pxH;
  paintGlass(c, W, H, 44);
  const regions = [];

  // header
  txt(c, 'Библиотека', 64, 106, '600 54px ' + FONT, '#ffffff');
  txt(c, APPS.length + ' приложений · 110 ГБ свободно', 66, 151, '400 24px ' + FONT, 'rgba(255,255,255,0.46)');

  // search
  const sx = 1006, sy = 58, sw = 604, sh = 86;
  rr(c, sx, sy, sw, sh, 26);
  c.fillStyle = state.searchFocus ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.065)';
  c.fill();
  c.strokeStyle = state.searchFocus ? 'rgba(150,200,255,0.6)' : 'rgba(255,255,255,0.10)';
  c.lineWidth = 2;
  c.stroke();
  drawIcon(c, 'search', sx + 44, sy + sh / 2, 30, 'rgba(255,255,255,0.5)', 1.8);

  const textX = sx + 78;
  const fontSearch = '400 29px ' + FONT;
  c.save();
  rr(c, sx + 4, sy + 4, sw - 8, sh - 8, 22);
  c.clip();
  if (state.query) {
    txt(c, state.query, textX, sy + sh / 2 + 1, fontSearch, '#ffffff', 'left', 'middle');
  } else {
    txt(c, 'Поиск приложений', textX, sy + sh / 2 + 1, fontSearch, 'rgba(255,255,255,0.36)', 'left', 'middle');
  }
  if (state.searchFocus) {
    const caret = textX + (state.query ? measure(c, state.query, fontSearch) : 0) + 2;
    c.fillStyle = 'rgba(150,205,255,0.95)';
    c.fillRect(caret, sy + 27, 2, 32);
  }
  c.restore();

  const closeX = 1688, closeY = 101;
  rr(c, closeX - 44, closeY - 44, 88, 88, 44);
  c.fillStyle = 'rgba(255,255,255,0.06)';
  c.fill();
  drawIcon(c, 'close', closeX, closeY, 26, 'rgba(255,255,255,0.75)', 1.9);

  regions.push({
    id: 'lib-search', x: sx, y: sy, w: sw, h: sh, kind: 'rect', r: 26, interactive: true,
    action: () => { state.searchFocus = true; drawLibrary(); }
  });
  if (state.query) {
    const ccx = sx + sw - 44, ccy = sy + sh / 2;
    regions.push({
      id: 'lib-search-clear', x: ccx - 26, y: ccy - 26, w: 52, h: 52, kind: 'circle', interactive: true,
      tooltip: 'Очистить',
      action: () => { state.query = ''; state.searchFocus = true; drawLibrary(); }
    });
    c.beginPath();
    c.arc(ccx, ccy, 20, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,0.12)';
    c.fill();
    drawIcon(c, 'close', ccx, ccy, 16, 'rgba(255,255,255,0.8)', 2);
  }
  regions.push({
    id: 'lib-close', x: closeX - 46, y: closeY - 46, w: 92, h: 92, kind: 'circle', interactive: true, tooltip: 'Закрыть',
    action: () => closeLibrary()
  });

  // sidebar
  txt(c, 'КАТЕГОРИИ', 64, 232, '600 19px ' + FONT, 'rgba(255,255,255,0.34)');
  let catY = 256;
  const activeCat = CATS.find((x) => x.id === state.category);
  CATS.forEach((cat) => {
    const active = state.category === cat.id;
    if (active) {
      rr(c, 52, catY, 364, 64, 20);
      c.fillStyle = 'rgba(255,255,255,0.10)';
      c.fill();
    }
    drawIcon(c, cat.icon, 84, catY + 32, 25, active ? '#ffffff' : 'rgba(255,255,255,0.52)', 1.8);
    txt(c, cat.name, 116, catY + 33, (active ? '600 ' : '400 ') + '25px ' + FONT, active ? '#ffffff' : 'rgba(255,255,255,0.58)', 'left', 'middle');
    regions.push({
      id: 'lib-cat-' + cat.id, x: 52, y: catY, w: 364, h: 64, kind: 'rect', r: 20, interactive: true,
      action: () => {
        state.category = cat.id;
        state.searchFocus = false;
        drawLibrary();
        playClick(700);
      }
    });
    catY += 72;
  });

  // storage card
  const stY = 752;
  rr(c, 52, stY, 364, 178, 24);
  c.fillStyle = 'rgba(255,255,255,0.045)';
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.07)';
  c.lineWidth = 1.5;
  c.stroke();
  txt(c, 'Хранилище', 78, stY + 40, '500 24px ' + FONT, 'rgba(255,255,255,0.85)');
  txt(c, '18 ГБ занято', 78, stY + 74, '400 19px ' + FONT, 'rgba(255,255,255,0.42)');
  rr(c, 78, stY + 92, 312, 9, 5);
  c.fillStyle = 'rgba(255,255,255,0.12)';
  c.fill();
  rr(c, 78, stY + 92, 312 * 0.14, 9, 5);
  const stGrad = c.createLinearGradient(78, 0, 390, 0);
  stGrad.addColorStop(0, '#6aa8ff');
  stGrad.addColorStop(1, '#9ad0ff');
  c.fillStyle = stGrad;
  c.fill();
  txt(c, '110 ГБ свободно', 78, stY + 136, '400 19px ' + FONT, 'rgba(255,255,255,0.52)');
  txt(c, '128 ГБ всего', 78, stY + 160, '400 18px ' + FONT, 'rgba(255,255,255,0.3)');
  regions.push({
    id: 'lib-storage', x: 52, y: stY, w: 364, h: 178, kind: 'rect', r: 24, interactive: true,
    tooltip: 'Хранилище', action: () => openSettings()
  });

  // main heading + sort
  const catName = activeCat ? activeCat.name : 'Все приложения';
  txt(c, catName, 470, 250, '600 31px ' + FONT, 'rgba(255,255,255,0.92)', 'left', 'middle');
  const listCount = visibleApps().length;
  txt(c, listCount + '', 470 + measure(c, catName, '600 31px ' + FONT) + 16, 250, '400 22px ' + FONT, 'rgba(255,255,255,0.34)', 'left', 'middle');

  rr(c, 1456, 220, 292, 60, 30);
  c.fillStyle = 'rgba(255,255,255,0.055)';
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.08)';
  c.lineWidth = 1.5;
  c.stroke();
  txt(c, state.sort === 'name' ? 'По алфавиту' : 'По недавним', 1484, 251, '400 23px ' + FONT, 'rgba(255,255,255,0.68)', 'left', 'middle');
  drawIcon(c, 'chevron', 1714, 251, 18, 'rgba(255,255,255,0.5)', 1.9);
  regions.push({
    id: 'lib-sort', x: 1456, y: 220, w: 292, h: 60, kind: 'rect', r: 30, interactive: true,
    action: () => { state.sort = state.sort === 'name' ? 'recent' : 'name'; drawLibrary(); playClick(700); }
  });

  // grid
  const apps = visibleApps();
  if (apps.length === 0) {
    const emptyTitle = state.category === 'updates' ? 'Обновлений нет' : 'Ничего не найдено';
    const emptySub = state.category === 'updates' ? 'Все приложения обновлены' : 'Попробуйте изменить запрос или категорию';
    drawIcon(c, state.category === 'updates' ? 'check' : 'search', 1110, 560, 66, 'rgba(255,255,255,0.22)', 1.7);
    txt(c, emptyTitle, 1110, 646, '500 31px ' + FONT, 'rgba(255,255,255,0.7)', 'center', 'middle');
    txt(c, emptySub, 1110, 688, '400 22px ' + FONT, 'rgba(255,255,255,0.38)', 'center', 'middle');
  }

  const gw = 297, gh = 228, gapX = 30, gapY = 22, gx = 470, gy = 300;
  apps.forEach((app, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = gx + col * (gw + gapX);
    const y = gy + row * (gh + gapY);
    rr(c, x, y, gw, gh, 26);
    c.fillStyle = 'rgba(255,255,255,0.045)';
    c.fill();
    c.strokeStyle = state.selectedApp === app.key ? 'rgba(140,195,255,0.85)' : 'rgba(255,255,255,0.065)';
    c.lineWidth = state.selectedApp === app.key ? 2.5 : 1.5;
    c.stroke();

    const cx = x + gw / 2, cy = y + 82;
    rr(c, cx - 64, cy - 64, 128, 128, 34);
    const grad = c.createLinearGradient(cx - 64, cy - 64, cx + 64, cy + 64);
    grad.addColorStop(0, app.c1);
    grad.addColorStop(1, app.c2);
    c.fillStyle = grad;
    c.fill();

    c.save();
    rr(c, cx - 64, cy - 64, 128, 128, 34);
    c.clip();
    c.globalAlpha = 0.22;
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(cx + 44, cy - 42, 48, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(cx - 52, cy + 58, 34, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
    const gloss = c.createLinearGradient(0, cy - 64, 0, cy + 64);
    gloss.addColorStop(0, 'rgba(255,255,255,0.22)');
    gloss.addColorStop(0.5, 'rgba(255,255,255,0)');
    gloss.addColorStop(1, 'rgba(0,0,0,0.16)');
    c.fillStyle = gloss;
    c.fillRect(cx - 64, cy - 64, 128, 128);
    c.restore();

    drawIcon(c, app.icon, cx, cy, 58, 'rgba(255,255,255,0.96)', 1.7);
    txt(c, app.name, cx, y + 197, '500 25px ' + FONT, 'rgba(255,255,255,0.9)', 'center', 'middle');

    regions.push({
      id: 'lib-app-' + app.key, x: x, y: y, w: gw, h: gh, kind: 'rect', r: 26, interactive: true,
      action: () => {
        state.selectedApp = app.key;
        playClick(840);
        if (app.key === 'settings') { openSettings(); return; }
        goApp(app.key);
      }
    });
  });

  panels.library.regions = regions;
  panels.library.texture.needsUpdate = true;
}

/* ============================================================
   SETTINGS
   ============================================================ */

const SETTINGS_CARDS = [
  { id: 'wifi',    icon: 'wifi',      name: 'Wi-Fi',              tint: '#3f7ef0' },
  { id: 'bt',      icon: 'bluetooth', name: 'Bluetooth',          tint: '#4a6fd6' },
  { id: 'display', icon: 'sun',       name: 'Дисплей',            tint: '#e8a13c' },
  { id: 'sound',   icon: 'volume',    name: 'Звук',               tint: '#33a795' },
  { id: 'notify',  icon: 'moon',      name: 'Уведомления',        tint: '#7b6cf0' },
  { id: 'privacy', icon: 'users',     name: 'Конфиденциальность', tint: '#4f8dff' },
  { id: 'account', icon: 'heart',     name: 'Аккаунт',            tint: '#e2607a' },
  { id: 'about',   icon: 'planet',    name: 'О системе',          tint: '#4f9de0' }
];

function settingsSub(id) {
  switch (id) {
    case 'wifi': return state.toggles.wifi ? 'Home_5G · подключено' : 'Выключено';
    case 'bt': return state.toggles.bt ? 'Включено' : 'Выключено';
    case 'display': return 'Яркость ' + Math.round(state.brightness * 100) + '%';
    case 'sound': return 'Громкость ' + Math.round(state.volume * 100) + '%';
    case 'notify': return state.toggles.dnd ? 'Не беспокоить включено' : 'Не беспокоить выкл.';
    case 'privacy': return 'Разрешения и данные';
    case 'account': return 'Профиль и подписки';
    case 'about': return 'Версия ПО 68.0';
    default: return '';
  }
}

function settingsAction(it) {
  playClick(720);
  if (it.id === 'wifi' || it.id === 'bt' || it.id === 'notify') {
    const key = it.id === 'notify' ? 'dnd' : it.id;
    state.toggles[key] = !state.toggles[key];
    drawSettings();
    playClick(state.toggles[key] ? 880 : 620);
    const label = it.id === 'notify' ? 'Не беспокоить' : it.name;
    toast(label + ' — ' + (state.toggles[key] ? 'включено' : 'выключено'), 1400);
    return;
  }
  if (it.id === 'display') {
    state.brightness = state.brightness > 0.85 ? 0.45 : Math.min(1, state.brightness + 0.2);
    renderer.toneMappingExposure = 0.35 + state.brightness * 1.1;
    drawSettings();
    toast('Яркость: ' + Math.round(state.brightness * 100) + '%', 1200);
    return;
  }
  if (it.id === 'sound') {
    state.volume = state.volume > 0.85 ? 0.3 : Math.min(1, state.volume + 0.2);
    drawSettings();
    toast('Громкость: ' + Math.round(state.volume * 100) + '%', 1200);
    return;
  }
  if (it.id === 'about') {
    goApp('about');
    return;
  }
  if (it.id === 'privacy' || it.id === 'account') {
    goApp(it.id);
    return;
  }
  toast('«' + it.name + '» — раздел в демо недоступен');
}

function drawSettings() {
  const p = panels.settings;
  const c = p.ctx, W = p.pxW, H = p.pxH;
  paintGlass(c, W, H, 44);
  const regions = [];

  txt(c, 'Настройки', 64, 106, '600 54px ' + FONT, '#ffffff');
  txt(c, 'Устройство · Quest 3', 66, 151, '400 24px ' + FONT, 'rgba(255,255,255,0.46)');

  const closeX = 1688, closeY = 101;
  rr(c, closeX - 44, closeY - 44, 88, 88, 44);
  c.fillStyle = 'rgba(255,255,255,0.06)';
  c.fill();
  drawIcon(c, 'close', closeX, closeY, 26, 'rgba(255,255,255,0.75)', 1.9);

  regions.push({
    id: 'set-close', x: closeX - 46, y: closeY - 46, w: 92, h: 92, kind: 'circle',
    interactive: true, tooltip: 'Закрыть', action: () => closeSettings()
  });

  const cw = 400, ch = 250, gx = 64, gy = 236, gapX = 28, gapY = 26;
  SETTINGS_CARDS.forEach((it, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = gx + col * (cw + gapX), y = gy + row * (ch + gapY);

    rr(c, x, y, cw, ch, 28);
    c.fillStyle = 'rgba(255,255,255,0.05)';
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.07)';
    c.lineWidth = 1.5;
    c.stroke();

    const tx = x + 34, ty = y + 30, ts = 92;
    const grad = c.createLinearGradient(tx, ty, tx + ts, ty + ts);
    grad.addColorStop(0, it.tint);
    grad.addColorStop(1, 'rgba(255,255,255,0.09)');
    rr(c, tx, ty, ts, ts, 26);
    c.fillStyle = grad;
    c.fill();
    drawIcon(c, it.icon, tx + ts / 2, ty + ts / 2, 44, 'rgba(255,255,255,0.96)', 1.7);

    txt(c, it.name, x + 34, y + 172, '500 28px ' + FONT, 'rgba(255,255,255,0.94)');
    txt(c, it.sub || settingsSub(it.id), x + 34, y + 210, '400 21px ' + FONT, 'rgba(255,255,255,0.42)');

    regions.push({
      id: 'set-' + it.id, x, y, w: cw, h: ch, kind: 'rect', r: 28, interactive: true,
      action: () => settingsAction(it)
    });
  });

  // device / storage strip
  const sy = 812;
  rr(c, 64, sy, 1684, 152, 28);
  c.fillStyle = 'rgba(255,255,255,0.04)';
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.06)';
  c.lineWidth = 1.5;
  c.stroke();

  txt(c, 'Хранилище', 100, sy + 48, '500 24px ' + FONT, 'rgba(255,255,255,0.86)');
  rr(c, 100, sy + 70, 430, 9, 5);
  c.fillStyle = 'rgba(255,255,255,0.12)';
  c.fill();
  const sg = c.createLinearGradient(100, 0, 530, 0);
  sg.addColorStop(0, '#6aa8ff');
  sg.addColorStop(1, '#9ad0ff');
  rr(c, 100, sy + 70, 430 * 0.14, 9, 5);
  c.fillStyle = sg;
  c.fill();
  txt(c, '110 ГБ свободно из 128 ГБ', 100, sy + 118, '400 20px ' + FONT, 'rgba(255,255,255,0.4)');

  txt(c, 'Meta Quest 3', 1712, sy + 48, '500 24px ' + FONT, 'rgba(255,255,255,0.86)', 'right');
  txt(c, 'Версия ПО 68.0 · сборка 4012', 1712, sy + 92, '400 20px ' + FONT, 'rgba(255,255,255,0.4)', 'right');
  txt(c, 'Нажмите Esc, чтобы закрыть', 1712, sy + 124, '400 18px ' + FONT, 'rgba(255,255,255,0.26)', 'right');

  p.regions = regions;
  p.texture.needsUpdate = true;
}

/* ============================================================
   QUICK SETTINGS
   ============================================================ */

function drawSwitch(c, x, y, w, h, on) {
  rr(c, x, y, w, h, h / 2);
  c.fillStyle = on ? '#4d9dff' : 'rgba(255,255,255,0.15)';
  c.fill();
  if (on) {
    c.save();
    c.globalAlpha = 0.22;
    c.fillStyle = '#6cb4ff';
    c.beginPath();
    c.arc(x + w - h / 2, y + h / 2, h / 2 + 6, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  const kx = on ? x + w - h / 2 : x + h / 2;
  c.beginPath();
  c.arc(kx, y + h / 2, h / 2 - 5, 0, Math.PI * 2);
  c.fillStyle = '#ffffff';
  c.fill();
}

function drawQuick() {
  const p = panels.quick;
  const c = p.ctx, W = p.pxW, H = p.pxH;
  paintGlass(c, W, H, 38);
  const regions = [];

  txt(c, fmtTime(), 48, 92, '600 50px ' + FONT, '#ffffff');
  txt(c, fmtDate(), 48, 130, '400 21px ' + FONT, 'rgba(255,255,255,0.46)');

  rr(c, 524, 58, 148, 52, 26);
  c.fillStyle = 'rgba(255,255,255,0.06)';
  c.fill();
  drawBattery(c, 544, 75, 40, 18, 0.86, 'rgba(255,255,255,0.88)');
  txt(c, '86%', 596, 85, '500 21px ' + FONT, 'rgba(255,255,255,0.88)', 'left', 'middle');

  c.strokeStyle = 'rgba(255,255,255,0.09)';
  c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(44, 158); c.lineTo(676, 158); c.stroke();

  const rows = [
    { id: 'wifi', icon: 'wifi', title: 'Wi-Fi', sub: state.toggles.wifi ? 'Home_5G' : 'Выключено', on: state.toggles.wifi },
    { id: 'bt', icon: 'bluetooth', title: 'Bluetooth', sub: state.toggles.bt ? 'Наушники подключены' : 'Выключено', on: state.toggles.bt },
    { id: 'dnd', icon: 'moon', title: 'Не беспокоить', sub: state.toggles.dnd ? 'Включено' : 'Выключено', on: state.toggles.dnd }
  ];

  let rowY = 180;
  rows.forEach((row) => {
    rr(c, 44, rowY, 632, 84, 22);
    c.fillStyle = 'rgba(255,255,255,0.045)';
    c.fill();
    drawIcon(c, row.icon, 82, rowY + 42, 28, 'rgba(255,255,255,0.85)', 1.7);
    txt(c, row.title, 114, rowY + 34, '500 25px ' + FONT, 'rgba(255,255,255,0.92)', 'left', 'middle');
    txt(c, row.sub, 114, rowY + 59, '400 18px ' + FONT, 'rgba(255,255,255,0.4)', 'left', 'middle');
    drawSwitch(c, 578, rowY + 20, 80, 44, row.on);
    regions.push({
      id: 'q-' + row.id, x: 44, y: rowY, w: 632, h: 84, kind: 'rect', r: 22, interactive: true,
      action: () => {
        state.toggles[row.id] = !state.toggles[row.id];
        drawQuick();
        playClick(state.toggles[row.id] ? 860 : 620);
      }
    });
    rowY += 92;
  });

  // sliders
  const sliders = [
    { id: 'brightness', label: 'Яркость', icon: 'sun', value: state.brightness, y: 508 },
    { id: 'volume', label: 'Громкость', icon: 'volume', value: state.volume, y: 604 }
  ];
  sliders.forEach((sl) => {
    drawIcon(c, sl.icon, 62, sl.y + 12, 26, 'rgba(255,255,255,0.7)', 1.7);
    txt(c, sl.label, 94, sl.y + 13, '500 23px ' + FONT, 'rgba(255,255,255,0.8)', 'left', 'middle');
    txt(c, Math.round(sl.value * 100) + '%', 676, sl.y + 13, '400 20px ' + FONT, 'rgba(255,255,255,0.45)', 'right', 'middle');
    const ty = sl.y + 44;
    rr(c, 44, ty, 632, 8, 4);
    c.fillStyle = 'rgba(255,255,255,0.13)';
    c.fill();
    rr(c, 44, ty, 632 * sl.value, 8, 4);
    const grad = c.createLinearGradient(44, 0, 676, 0);
    grad.addColorStop(0, '#69aaff');
    grad.addColorStop(1, '#a6d4ff');
    c.fillStyle = grad;
    c.fill();
    c.beginPath();
    c.arc(44 + 632 * sl.value, ty + 4, 14, 0, Math.PI * 2);
    c.fillStyle = '#ffffff';
    c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.18)';
    c.lineWidth = 1;
    c.stroke();
    regions.push({
      id: 'q-slider-' + sl.id, x: 44, y: ty - 26, w: 632, h: 52, kind: 'rect', r: 20, interactive: true,
      slider: sl.id, trackX: 44, trackW: 632
    });
  });

  // buttons
  const quickBtn = [
    { id: 'settings', icon: 'gear', label: 'Настройки', x: 44, w: 204 },
    { id: 'cast', icon: 'tv', label: 'Трансляция', x: 264, w: 232 },
    { id: 'lang', icon: 'globe', label: 'RU / EN', x: 512, w: 164 }
  ];
  quickBtn.forEach((b) => {
    rr(c, b.x, 684, b.w, 76, 20);
    c.fillStyle = 'rgba(255,255,255,0.075)';
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.08)';
    c.lineWidth = 1.5;
    c.stroke();
    drawIcon(c, b.icon, b.x + 36, 722, 26, 'rgba(255,255,255,0.85)', 1.7);
    txt(c, b.label, b.x + 70, 723, '500 23px ' + FONT, 'rgba(255,255,255,0.9)', 'left', 'middle');
    regions.push({
      id: 'q-' + b.id, x: b.x, y: 684, w: b.w, h: 76, kind: 'rect', r: 20, interactive: true,
      action: () => {
        if (b.id === 'settings') { closeQuickSettings(); openSettings(); return; }
        if (b.id === 'lang') { toggleLanguage(); return; }
        closeQuickSettings();
        openApp('cast');
      }
    });
  });

  c.strokeStyle = 'rgba(255,255,255,0.07)';
  c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(44, 796); c.lineTo(676, 796); c.stroke();
  txt(c, 'Версия ПО 68.0 · Quest 3', 44, 828, '400 17px ' + FONT, 'rgba(255,255,255,0.3)');
  txt(c, 'Нажмите Esc, чтобы закрыть', 676, 828, '400 17px ' + FONT, 'rgba(255,255,255,0.3)', 'right');

  regions.push({
    id: 'q-close', x: 560, y: 856, w: 116, h: 52, kind: 'rect', r: 26, interactive: true,
    action: () => closeQuickSettings()
  });
  rr(c, 560, 856, 116, 52, 26);
  c.fillStyle = 'rgba(255,255,255,0.06)';
  c.fill();
  txt(c, 'Готово', 618, 883, '500 19px ' + FONT, 'rgba(255,255,255,0.7)', 'center', 'middle');

  p.regions = regions;
  p.texture.needsUpdate = true;
}

/* ============================================================
   TOOLTIP
   ============================================================ */

const tooltipCanvas = document.createElement('canvas');
tooltipCanvas.width = 512;
tooltipCanvas.height = 128;
const tooltipCtx = tooltipCanvas.getContext('2d');
const tooltipTexture = new THREE.CanvasTexture(tooltipCanvas);
tooltipTexture.colorSpace = THREE.SRGBColorSpace;
const tooltipMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(0.33, 0.0825),
  new THREE.MeshBasicMaterial({ map: tooltipTexture, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 })
);
tooltipMesh.renderOrder = 90;
tooltipMesh.visible = false;
scene.add(tooltipMesh);

let tooltipTarget = 0;
let tooltipText = '';

function drawTooltipLabel(text) {
  const c = tooltipCtx;
  c.clearRect(0, 0, 512, 128);
  rr(c, 6, 12, 500, 104, 52);
  c.fillStyle = 'rgba(10,12,17,0.93)';
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.16)';
  c.lineWidth = 2;
  c.stroke();
  txt(c, text, 256, 65, '500 38px ' + FONT, 'rgba(255,255,255,0.92)', 'center', 'middle');
  tooltipTexture.needsUpdate = true;
}

function showTooltip(text) {
  if (!text) { tooltipTarget = 0; return; }
  if (text !== tooltipText) {
    tooltipText = text;
    drawTooltipLabel(text);
  }
  tooltipTarget = 1;
}

function hideTooltip() {
  tooltipTarget = 0;
}

function resetTooltip() {
  tooltipText = '';
  tooltipTarget = 0;
}

/* ============================================================
   HOVER GLOW
   ============================================================ */

const glowState = { mesh: null, panel: null, key: null };

function roundedShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function clearGlow() {
  if (glowState.mesh && glowState.mesh.parent) glowState.mesh.parent.remove(glowState.mesh);
  glowState.mesh = null;
  glowState.panel = null;
  glowState.key = null;
}

function setGlow(panel, region) {
  const key = panel.id + ':' + region.id;
  if (glowState.key === key && glowState.panel === panel) return;
  clearGlow();

  const sx = panel.worldW / panel.pxW;
  const sy = panel.worldH / panel.pxH;
  let geo;
  if (region.kind === 'circle') {
    geo = new THREE.CircleGeometry((region.w / 2) * sx, 40);
  } else {
    const w = Math.max(0.002, region.w * sx);
    const h = Math.max(0.002, region.h * sy);
    const rad = Math.min(region.r || 18, region.w / 2, region.h / 2) * sx;
    geo = new THREE.ShapeGeometry(roundedShape(w, h, rad), 10);
  }
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: panel.id === 'dock' ? 0.05 : 0.11, depthWrite: false,
      blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide
    })
  );
  mesh.position.set(
    ((region.x + region.w / 2) / panel.pxW - 0.5) * panel.worldW,
    (0.5 - (region.y + region.h / 2) / panel.pxH) * panel.worldH,
    0.0015
  );
  mesh.renderOrder = panel.mesh.renderOrder + 1;
  panel.mesh.add(mesh);
  glowState.mesh = mesh;
  glowState.panel = panel;
  glowState.key = key;
}

/* ---------------- create panels ---------------- */

makePanel({
  id: 'dock', pxW: 2048, pxH: 250, worldW: 1.42,
  position: new THREE.Vector3(0, 1.09, -1.15), open: true, renderOrder: 20
});
makePanel({
  id: 'library', pxW: 1800, pxH: 1050, worldW: 1.92,
  position: new THREE.Vector3(0, 1.8, -1.55), open: false, renderOrder: 22
});
makePanel({
  id: 'settings', pxW: 1800, pxH: 1050, worldW: 1.92,
  position: new THREE.Vector3(0, 1.8, -1.55), open: false, renderOrder: 23
});
makePanel({
  id: 'quick', pxW: 720, pxH: 940, worldW: 0.6,
  position: new THREE.Vector3(-0.61, 1.64, -1.05), rotationY: 0.46, open: false, renderOrder: 24
});
makePanel({
  id: 'app', pxW: 1800, pxH: 1050, worldW: 1.92,
  position: new THREE.Vector3(0, 1.8, -1.55), open: false, renderOrder: 25
});
makePanel({
  id: 'worldHud', pxW: 1200, pxH: 200, worldW: 1.0,
  position: new THREE.Vector3(0, 1.07, -1.03), open: false, renderOrder: 26
});

drawDock();
drawLibrary();
drawSettings();
drawQuick();
drawApp();
