'use strict';

/* ============================================================
   Hand tracking mock, pointer interaction, camera, loop.
   ============================================================ */

/* ---------------- virtual hand ---------------- */

function buildHand() {
  const group = new THREE.Group();
  const skin = new THREE.MeshPhysicalMaterial({
    color: 0xb97e63, roughness: 0.56, metalness: 0,
    clearcoat: 0.16, clearcoatRoughness: 0.75,
    sheen: 0.35, sheenColor: new THREE.Color(0xffa98d), sheenRoughness: 0.8,
    emissive: 0x160805, emissiveIntensity: 0.22
  });
  const nailMat = new THREE.MeshPhysicalMaterial({
    color: 0xe7b9a2, roughness: 0.32, clearcoat: 0.55, clearcoatRoughness: 0.4
  });
  const cloth = new THREE.MeshStandardMaterial({ color: 0x24262d, roughness: 0.92 });

  const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), skin);
  palm.scale.set(0.0435, 0.0155, 0.051);
  palm.position.set(0, 0, 0.002);
  group.add(palm);

  const ridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.0118, 0.05, 4, 10), skin);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.set(0, 0.004, 0.037);
  group.add(ridge);

  const thenar = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), skin);
  thenar.scale.set(0.02, 0.0115, 0.03);
  thenar.position.set(-0.029, -0.002, 0.018);
  thenar.rotation.z = 0.25;
  group.add(thenar);

  const wrist = new THREE.Mesh(new THREE.CapsuleGeometry(0.0195, 0.05, 6, 16), skin);
  wrist.rotation.x = Math.PI / 2;
  wrist.position.set(0, -0.003, -0.075);
  group.add(wrist);

  const wristBlend = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), skin);
  wristBlend.scale.set(0.031, 0.0155, 0.028);
  wristBlend.position.set(0, -0.002, -0.044);
  group.add(wristBlend);

  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.0245, 0.0265, 0.042, 24), cloth);
  cuff.rotation.x = Math.PI / 2;
  cuff.position.set(0, -0.004, -0.119);
  group.add(cuff);

  const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.0285, 0.055, 6, 20), cloth);
  sleeve.rotation.x = Math.PI / 2;
  sleeve.position.set(0, -0.006, -0.168);
  group.add(sleeve);

  function finger(name, x, z, lens, r, curls, baseRotY, baseRotX) {
    const base = new THREE.Group();
    base.position.set(x, 0, z);
    base.rotation.set(baseRotX || 0, baseRotY || 0, 0);
    group.add(base);
    const segs = [];
    let parent = base;
    lens.forEach((L, i) => {
      const seg = new THREE.Group();
      if (i > 0) seg.position.z = lens[i - 1] * 0.92;
      const geo = new THREE.CapsuleGeometry(r * (1 - i * 0.06), Math.max(0.004, L - r * 1.4), 4, 12);
      geo.rotateX(Math.PI / 2);
      const mesh = new THREE.Mesh(geo, skin);
      mesh.position.z = L / 2;
      seg.add(mesh);
      if (i > 0) {
        const knuckle = new THREE.Mesh(new THREE.SphereGeometry(r * 1.02, 12, 10), skin);
        seg.add(knuckle);
      }
      seg.rotation.x = curls[i] || 0;
      parent.add(seg);
      parent = seg;
      segs.push(seg);
    });
    const last = segs[segs.length - 1];
    const nail = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), nailMat);
    nail.scale.set(r * 0.9, 0.0022, r * 1.25);
    nail.position.set(0, r * 0.68, lens[lens.length - 1] * 0.62);
    last.add(nail);
    return { name, base, segs, curls, lens };
  }

  const index = finger('index', -0.028, 0.043, [0.033, 0.024, 0.020], 0.0085, [0.02, 0.0, 0.0], -0.03, 0);
  const middle = finger('middle', -0.008, 0.045, [0.035, 0.026, 0.021], 0.0087, [0.3, 0.72, 0.42], 0.0, 0);
  const ring = finger('ring', 0.010, 0.043, [0.032, 0.024, 0.019], 0.0082, [0.38, 0.8, 0.46], 0.04, 0);
  const pinky = finger('pinky', 0.028, 0.040, [0.026, 0.020, 0.016], 0.0073, [0.48, 0.92, 0.52], 0.09, 0);
  const thumb = finger('thumb', -0.038, 0.018, [0.031, 0.026, 0.020], 0.0098, [0.12, 0.3, 0.24], -0.7, 0.1);
  thumb.base.rotation.z = 0.15;

  const tip = new THREE.Object3D();
  tip.position.set(0, 0, index.lens[2] * 0.95);
  index.segs[2].add(tip);

  return { group, index, middle, ring, pinky, thumb, tip };
}

const handRig = new THREE.Group();
handRig.position.set(0.375, -0.345, -0.71);
camera.add(handRig);
const handRefs = buildHand();
handRefs.group.scale.setScalar(0.87);
handRig.add(handRefs.group);

const handLight = new THREE.PointLight(0xffe8d8, 1.6, 2.4, 2);
handLight.position.set(0.22, 0.18, 0.2);
camera.add(handLight);

/* ---------------- pointer / aim ---------------- */

const mouse = new THREE.Vector2(0, 0);
const raycaster = new THREE.Raycaster();
const aim = {
  hit: false,
  point: new THREE.Vector3(0, 1.5, -1.6),
  panel: null,
  region: null
};

const cursorDotTex = (function () {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(230,244,255,0.9)');
  g.addColorStop(1, 'rgba(180,220,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

const cursorRingTex = (function () {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d');
  c.strokeStyle = 'rgba(255,255,255,0.9)';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(64, 64, 48, 0, Math.PI * 2);
  c.stroke();
  const g = c.createRadialGradient(64, 64, 34, 64, 64, 62);
  g.addColorStop(0, 'rgba(170,215,255,0)');
  g.addColorStop(0.7, 'rgba(170,215,255,0.18)');
  g.addColorStop(1, 'rgba(170,215,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

const cursorDot = new THREE.Sprite(new THREE.SpriteMaterial({
  map: cursorDotTex, transparent: true, depthTest: false, depthWrite: false,
  blending: THREE.AdditiveBlending, toneMapped: false
}));
cursorDot.scale.set(0.014, 0.014, 1);
cursorDot.renderOrder = 70;
cursorDot.visible = false;
scene.add(cursorDot);

const cursorRing = new THREE.Sprite(new THREE.SpriteMaterial({
  map: cursorRingTex, transparent: true, depthTest: false, depthWrite: false,
  blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0.55
}));
cursorRing.scale.set(0.05, 0.05, 1);
cursorRing.renderOrder = 69;
cursorRing.visible = false;
scene.add(cursorRing);

const rayGeo = new THREE.BufferGeometry();
rayGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
const rayLine = new THREE.Line(rayGeo, new THREE.LineBasicMaterial({
  color: 0xbfe0ff, transparent: true, opacity: 0.52, depthTest: false,
  depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false
}));
rayLine.renderOrder = 68;
rayLine.frustumCulled = false;
rayLine.visible = false;
scene.add(rayLine);

const rayStart = new THREE.Vector3();
const rayEnd = new THREE.Vector3();

/* ---------------- time / audio / toast ---------------- */

let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, dur, vol, type) {
  if (!audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(vol || 0.02, audioCtx.currentTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur + 0.02);
  } catch (e) { /* ignore */ }
}

function playClick(freq) { playTone(freq || 820, 0.05, 0.018, 'sine'); }
function playOpen() { playTone(540, 0.06, 0.012, 'sine'); setTimeout(() => playTone(780, 0.07, 0.01, 'sine'), 45); }
function playClose() { playTone(560, 0.055, 0.009, 'sine'); }

function playScream() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const dur = 0.95;
  const sr = audioCtx.sampleRate;

  const buffer = audioCtx.createBuffer(1, Math.floor(sr * dur), sr);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const p = i / data.length;
    data[i] = (Math.random() * 2 - 1) * (1 - p * 0.65);
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const bp = audioCtx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(1500, now);
  bp.frequency.exponentialRampToValueAtTime(320, now + dur);
  bp.Q.value = 0.9;
  const ng = audioCtx.createGain();
  ng.gain.setValueAtTime(0.0001, now);
  ng.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
  ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  noise.connect(bp);
  bp.connect(ng);
  ng.connect(audioCtx.destination);
  noise.start(now);
  noise.stop(now + dur);

  [920, 1380].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.22, now + 0.8);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(i ? 0.05 : 0.09, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.88);
  });
}

let toastTimer = 0;
function toast(text, ms) {
  if (typeof t === 'function') text = t(text);
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2600);
}

/* ---------------- panels open / close ---------------- */

function openLibrary() {
  panels.library.open = true;
  panels.settings.open = false;
  panels.quick.open = false;
  panels.app.open = false;
  state.searchFocus = false;
  drawLibrary();
  playOpen();
}

function closeLibrary() {
  panels.library.open = false;
  state.searchFocus = false;
  playClose();
}

function toggleLibrary() {
  if (panels.library.open) closeLibrary();
  else openLibrary();
}

function openSettings() {
  panels.settings.open = true;
  panels.library.open = false;
  panels.quick.open = false;
  panels.app.open = false;
  state.searchFocus = false;
  drawSettings();
  playOpen();
}

function closeSettings() {
  panels.settings.open = false;
  playClose();
}

function toggleSettings() {
  if (panels.settings.open) closeSettings();
  else openSettings();
}

function openQuickSettings() {
  panels.quick.open = true;
  panels.library.open = false;
  panels.settings.open = false;
  panels.app.open = false;
  state.searchFocus = false;
  drawQuick();
  playOpen();
}

function closeQuickSettings() {
  panels.quick.open = false;
  playClose();
}

function toggleQuickSettings() {
  if (panels.quick.open) closeQuickSettings();
  else openQuickSettings();
}

function openApp(key) {
  goApp(key);
  playOpen();
}

function closeApp() {
  panels.app.open = false;
  playClose();
}

/* ---------------- aim + hover ---------------- */

function findRegion(panel, px, py) {
  const regs = panel.regions;
  for (let i = regs.length - 1; i >= 0; i--) {
    const r = regs[i];
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
      if (r.kind === 'circle') {
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
        if (Math.hypot(px - cx, py - cy) > r.w / 2) continue;
      }
      return r;
    }
  }
  return null;
}

const tooltipAnchor = new THREE.Vector3();

function updateAim() {
  raycaster.setFromCamera(mouse, camera);
  const candidates = [];
  if (panels.dock.mesh.visible) candidates.push(panels.dock.mesh);
  if (panels.library.open) candidates.push(panels.library.mesh);
  if (panels.settings.open) candidates.push(panels.settings.mesh);
  if (panels.quick.open) candidates.push(panels.quick.mesh);
  if (panels.app.open) candidates.push(panels.app.mesh);
  if (panels.worldHud.open) candidates.push(panels.worldHud.mesh);

  const hits = raycaster.intersectObjects(candidates, false);
  let hit = hits.length ? hits[0] : null;
  aim.hit = !!hit;
  aim.panel = null;
  aim.region = null;

  if (hit) {
    const panel = hit.object.userData.panel;
    aim.panel = panel;
    aim.point.copy(hit.point);
    aim.point.addScaledVector(raycaster.ray.direction, -0.004);
    if (hit.uv) {
      const px = hit.uv.x * panel.pxW;
      const py = (1 - hit.uv.y) * panel.pxH;
      aim.region = findRegion(panel, px, py);
    }
  } else {
    raycaster.ray.at(2.6, aim.point);
  }

  const hoverId = (aim.region && aim.panel && aim.panel.id === 'dock') ? aim.region.id : null;
  if (hoverId !== state.hoverKey) {
    state.hoverKey = hoverId;
    drawDock();
  }

  if (aim.region) {
    setGlow(aim.panel, aim.region);
    if (aim.region.tooltip) {
      const p = aim.panel, r = aim.region;
      if (p.id === 'dock') {
        tooltipAnchor.set(
          ((r.x + r.w / 2) / p.pxW - 0.5) * p.worldW,
          p.worldH / 2 + 0.088,
          0.01
        );
      } else {
        tooltipAnchor.set(
          ((r.x + r.w / 2) / p.pxW - 0.5) * p.worldW,
          (0.5 - r.y / p.pxH) * p.worldH + 0.03,
          0.01
        );
      }
      p.mesh.localToWorld(tooltipAnchor);
      tooltipMesh.position.copy(tooltipAnchor);
      showTooltip(aim.region.tooltip);
    } else {
      hideTooltip();
    }
  } else {
    clearGlow();
    hideTooltip();
  }
}

/* ---------------- cursor / ray ---------------- */

function updateCursor(t) {
  cursorDot.visible = aim.hit;
  cursorRing.visible = !!(aim.hit && aim.region);
  rayLine.visible = aim.hit;

  if (aim.hit) {
    cursorDot.position.copy(aim.point);
    cursorRing.position.copy(aim.point);
    cursorRing.scale.setScalar(0.048 + Math.sin(t * 4.2) * 0.0025);
    cursorRing.material.opacity = 0.5;
  }

  if (aim.hit && handRefs.tip) {
    handRefs.tip.getWorldPosition(rayStart);
    rayEnd.copy(aim.point);
    const arr = rayGeo.attributes.position.array;
    arr[0] = rayStart.x; arr[1] = rayStart.y; arr[2] = rayStart.z;
    arr[3] = rayEnd.x; arr[4] = rayEnd.y; arr[5] = rayEnd.z;
    rayGeo.attributes.position.needsUpdate = true;
  }
}

/* ---------------- hand update ---------------- */

const handBase = new THREE.Vector3();

function updateHand(t, dt) {
  state.pinch = lerp(state.pinch, state.targetPinch, Math.min(1, dt * 16));
  const p = state.pinch;

  const tx = 0.375 + mouse.x * 0.05;
  const ty = -0.345 + mouse.y * 0.035 + Math.sin(t * 1.15) * 0.004;
  const k = Math.min(1, dt * 7);
  handRig.position.x = lerp(handRig.position.x, tx, k);
  handRig.position.y = lerp(handRig.position.y, ty, k);

  handRig.lookAt(aim.point);
  handRig.rotateZ(-0.11 + p * 0.05);

  const idle = Math.sin(t * 1.4) * 0.012;
  const idx = handRefs.index, mid = handRefs.middle, rng = handRefs.ring, pnk = handRefs.pinky, th = handRefs.thumb;

  idx.segs[0].rotation.x = idx.curls[0] + p * 0.38;
  idx.segs[1].rotation.x = idx.curls[1] + p * 0.95;
  idx.segs[2].rotation.x = idx.curls[2] + p * 0.72;

  mid.segs[0].rotation.x = mid.curls[0] + idle * 0.5;
  mid.segs[1].rotation.x = mid.curls[1] + idle;
  mid.segs[2].rotation.x = mid.curls[2] + idle * 0.6;
  rng.segs[1].rotation.x = rng.curls[1] + idle * 0.8;
  pnk.segs[1].rotation.x = pnk.curls[1] + idle * 0.7;

  th.base.rotation.y = -0.7 + p * 0.26;
  th.base.rotation.x = 0.1 - p * 0.3;
  th.segs[1].rotation.x = th.curls[1] - p * 0.5;
  th.segs[2].rotation.x = th.curls[2] - p * 0.55;

  handBase.copy(handRig.position);
}

/* ---------------- camera ---------------- */

const keys = {};
const look = { yaw: 0, pitch: -0.04, tyaw: 0, tpitch: -0.04 };

function updateCamera(dt) {
  const speed = 1.3;
  if (keys.ArrowLeft) look.tyaw += speed * dt;
  if (keys.ArrowRight) look.tyaw -= speed * dt;
  if (keys.ArrowUp) look.tpitch += speed * 0.72 * dt;
  if (keys.ArrowDown) look.tpitch -= speed * 0.72 * dt;
  look.tpitch = clamp(look.tpitch, -0.62, 0.5);
  const k = Math.min(1, dt * 9);
  look.yaw = lerp(look.yaw, look.tyaw, k);
  look.pitch = lerp(look.pitch, look.tpitch, k);
  camera.rotation.y = look.yaw;
  camera.rotation.x = look.pitch;
  camera.position.y = 1.6 + Math.sin(performance.now() * 0.0009) * 0.004;
}

/* ---------------- panels animation ---------------- */

function animatePanels(dt) {
  [panels.library, panels.settings, panels.quick, panels.app, panels.worldHud].forEach((p) => {
    const target = p.open ? 1 : 0;
    p.anim = lerp(p.anim, target, Math.min(1, dt * 12));
    if (Math.abs(target - p.anim) < 0.002) p.anim = target;
    p.mesh.visible = p.anim > 0.004;
    p.mesh.scale.setScalar(0.95 + 0.05 * p.anim);
    p.mesh.material.opacity = p.anim;
  });
}

/* ---------------- pointer events ---------------- */

let downRegion = null;

function setMouseFromEvent(e) {
  if (typeof e.clientX === 'number' && typeof e.clientY === 'number') {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }
}

function onPointerDown(e) {
  if (!state.started) return;
  if (e.button !== undefined && e.button !== 0) return;
  setMouseFromEvent(e);
  scene.updateMatrixWorld(true);
  updateAim();
  state.targetPinch = 1;
  initAudio();
  playClick(900);

  if (aim.region && aim.region.slider) {
    state.dragging = { panel: aim.panel, region: aim.region };
    updateSliderDrag();
    return;
  }
  downRegion = aim.region;
}

function onPointerUp(e) {
  state.targetPinch = 0;
  if (state.dragging) {
    state.dragging = null;
    downRegion = null;
    return;
  }
  setMouseFromEvent(e);
  scene.updateMatrixWorld(true);
  updateAim();
  if (downRegion && aim.region && downRegion.id === aim.region.id && aim.region.action) {
    aim.region.action();
  }
  downRegion = null;
}

function updateSliderDrag() {
  if (!state.dragging) return;
  const drag = state.dragging;
  raycaster.setFromCamera(mouse, camera);
  const hit = raycaster.intersectObject(drag.panel.mesh, false)[0];
  if (!hit || !hit.uv) return;
  const px = hit.uv.x * drag.panel.pxW;
  const r = drag.region;
  const v = clamp((px - r.trackX) / r.trackW, 0, 1);
  if (r.slider === 'brightness') {
    state.brightness = v;
    renderer.toneMappingExposure = 0.35 + v * 1.1;
  } else if (r.slider === 'volume') {
    state.volume = v;
  }
  drawQuick();
}

function onPointerMove(e) {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
}

/* ---------------- keyboard ---------------- */

function appendChar(ch) {
  if (state.query.length >= 24) return;
  state.query += ch;
  drawLibrary();
}

function onKeyDown(e) {
  if (!state.started) {
    if (e.key === 'Enter') start();
    return;
  }

  if (e.key === 'Escape') {
    if (state.dragging) { state.dragging = null; return; }
    if (state.searchFocus) {
      state.searchFocus = false;
      if (panels.library.open) drawLibrary();
      return;
    }
    if (panels.app.open) { closeApp(); return; }
    if (panels.library.open) { closeLibrary(); return; }
    if (panels.settings.open) { closeSettings(); return; }
    if (panels.quick.open) { closeQuickSettings(); return; }
    if (state.worldActive >= 0) { exitWorldToApp(); return; }
    return;
  }

  if (state.searchFocus && panels.library.open) {
    if (e.key === 'Backspace') {
      state.query = state.query.slice(0, -1);
      drawLibrary();
      e.preventDefault();
      return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      appendChar(e.key);
      e.preventDefault();
      return;
    }
  }

  if (e.key === 'h' || e.key === 'H') { toggleHelp(); return; }
  if (e.key === 'l' || e.key === 'L') { toggleLibrary(); return; }
  if (e.key === 'q' || e.key === 'Q') { toggleQuickSettings(); return; }

  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    keys[e.key] = true;
    e.preventDefault();
  }
}

function onKeyUp(e) {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    keys[e.key] = false;
  }
}

function toggleHelp() {
  document.getElementById('help').classList.toggle('hidden');
}

/* ---------------- start ---------------- */

function start() {
  if (state.started) return;
  state.started = true;
  initAudio();
  playTone(520, 0.07, 0.014, 'sine');
  document.getElementById('intro').classList.add('hidden');
  setTimeout(() => {
    if (!panels.library.open && !panels.quick.open && !panels.app.open) openLibrary();
    toast('Наведите руку на элемент и щёлкните — это щипок', 3200);
  }, 900);
}

/* ---------------- boot ---------------- */

renderer.domElement.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('pointermove', onPointerMove, { passive: true });
window.addEventListener('keydown', onKeyDown);
window.addEventListener('keyup', onKeyUp);
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

document.getElementById('startBtn').addEventListener('click', start);
document.getElementById('intro').addEventListener('pointerdown', (e) => {
  if (e.target.id === 'intro') start();
});
document.getElementById('hint').addEventListener('click', () => toggleHelp());

renderer.toneMappingExposure = 0.35 + state.brightness * 1.1;

const clock = new THREE.Clock();
const dust = scene.getObjectByName('dust');
let lastMinute = fmtTime();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  updateCamera(dt);
  updateScare(t, dt, camera.rotation.y);
  updateWorld3D(t, dt);
  animatePanels(dt);
  scene.updateMatrixWorld(true);

  updateAim();
  updateHand(t, dt);
  updateCursor(t);
  updateSliderDrag();

  const minute = fmtTime();
  if (minute !== lastMinute) {
    lastMinute = minute;
    drawDock();
    if (panels.quick.open) drawQuick();
  }

  if (dust) dust.rotation.y = t * 0.008;

  const targetOp = tooltipTarget;
  tooltipMesh.material.opacity = lerp(tooltipMesh.material.opacity, targetOp, Math.min(1, dt * 14));
  tooltipMesh.visible = tooltipMesh.material.opacity > 0.02;
  if (tooltipMesh.visible) {
    tooltipMesh.quaternion.copy(camera.quaternion);
  }

  renderer.render(scene, camera);
}

animate();

setTimeout(() => {
  document.getElementById('loader').classList.add('hidden');
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'none';
  }, 650);
}, 550);
