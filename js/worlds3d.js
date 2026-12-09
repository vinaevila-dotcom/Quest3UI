'use strict';

/* ============================================================
   WORLDS 3D — real environments around the headset.
   Entering a world hides the room and builds the world around
   the camera. Exiting restores the room.
   ============================================================ */

state.worldActive = -1;

const worldRoot = new THREE.Group();
worldRoot.name = 'worldRoot';
worldRoot.visible = false;
scene.add(worldRoot);

const roomBg = scene.background ? scene.background.clone() : new THREE.Color(0x171b22);
const roomFog = scene.fog;

const worldCache = [];
let worldAnimators = [];

/* ---------------- shared texture helpers ---------------- */

const worldParticleTex = (function () {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 31);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.7)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

function makeSkyTexture(opts) {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const c = cv.getContext('2d');

  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, opts.top);
  g.addColorStop(0.5, opts.mid);
  g.addColorStop(1, opts.bottom);
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 512);

  if (opts.sun) {
    const sx = opts.sun.x * 1024, sy = opts.sun.y * 512;
    const halo = c.createRadialGradient(sx, sy, 6, sx, sy, 300);
    halo.addColorStop(0, opts.sun.inner || 'rgba(255,248,224,0.95)');
    halo.addColorStop(0.22, opts.sun.mid || 'rgba(255,220,170,0.44)');
    halo.addColorStop(1, 'rgba(255,210,150,0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, 1024, 512);
    c.beginPath();
    c.arc(sx, sy, opts.sun.r || 38, 0, Math.PI * 2);
    c.fillStyle = opts.sun.core || 'rgba(255,250,232,0.95)';
    c.fill();
  }

  if (opts.clouds) {
    for (let i = 0; i < opts.clouds; i++) {
      const x = Math.random() * 1024;
      const y = 140 + Math.random() * 220;
      const w = 90 + Math.random() * 220;
      const h = 18 + Math.random() * 34;
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,255,255,' + (0.035 + Math.random() * 0.07) + ')';
      c.fill();
    }
  }

  if (opts.stars) {
    for (let i = 0; i < opts.stars; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 300;
      c.beginPath();
      c.arc(x, y, 0.7 + Math.random() * 1.5, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,255,255,' + (0.2 + Math.random() * 0.6) + ')';
      c.fill();
    }
  }

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

function addSky(group, opts) {
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(34, 40, 22),
    new THREE.MeshBasicMaterial({
      map: makeSkyTexture(opts),
      side: THREE.BackSide,
      toneMapped: false,
      fog: false
    })
  );
  group.add(sky);
  return sky;
}

function makeGroundTexture(base, fleck, count) {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const c = cv.getContext('2d');
  c.fillStyle = base;
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < count; i++) {
    c.fillStyle = fleck.replace('ALPHA', (0.02 + Math.random() * 0.1).toFixed(3));
    const s = 1 + Math.random() * 4;
    c.fillRect(Math.random() * 512, Math.random() * 512, s, s);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(8, 8);
  t.anisotropy = maxAniso;
  return t;
}

function addGround(group, color, texture) {
  const mat = texture
    ? new THREE.MeshStandardMaterial({ map: texture, roughness: 0.95, metalness: 0.02 })
    : new THREE.MeshStandardMaterial({ color: color, roughness: 0.95, metalness: 0.02 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(24, 72), mat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);
  return ground;
}

function addSimpleLights(group, hemiSky, hemiGround, direColor, direIntensity, direPos) {
  group.add(new THREE.HemisphereLight(hemiSky, hemiGround, 1.1));
  const d = new THREE.DirectionalLight(direColor, direIntensity);
  d.position.set(direPos[0], direPos[1], direPos[2]);
  group.add(d);
  return d;
}

/* ---------------- World 1: Horizon Home ---------------- */

function buildHomeWorld() {
  const group = new THREE.Group();
  addSky(group, {
    top: '#1d2a4f', mid: '#8a5d7d', bottom: '#e9a466',
    sun: { x: 0.72, y: 0.62, r: 46, inner: 'rgba(255,246,218,0.98)', mid: 'rgba(255,202,140,0.5)', core: 'rgba(255,250,228,0.98)' },
    clouds: 22, stars: 46
  });
  addGround(group, 0x36563b, makeGroundTexture('#33533a', 'rgba(220,235,200,ALPHA)', 1200));
  addSimpleLights(group, 0xffd6ae, 0x2c3d2c, 0xffc884, 1.5, [6, 10, -8]);

  const pathMat = new THREE.MeshStandardMaterial({ color: 0x8b7657, roughness: 1 });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 14), pathMat);
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.012, -3.0);
  group.add(path);

  const cabin = new THREE.Group();
  cabin.position.set(0, 0, -7.4);
  group.add(cabin);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x6d4a35, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x3b2a24, roughness: 0.8 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4e3627, roughness: 0.8 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 3.2), wallMat);
  base.position.y = 1.25;
  base.castShadow = true;
  base.receiveShadow = true;
  cabin.add(base);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.9, 4), roofMat);
  roof.position.y = 3.4;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  cabin.add(roof);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.08), new THREE.MeshStandardMaterial({ color: 0x2f211a, roughness: 0.75 }));
  door.position.set(0, 0.8, 1.64);
  cabin.add(door);

  const winMat = new THREE.MeshStandardMaterial({ color: 0xffc06a, emissive: 0xffa347, emissiveIntensity: 1.8, roughness: 0.4 });
  [-1.25, 1.25].forEach((x) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.72, 0.07), winMat);
    win.position.set(x, 1.55, 1.64);
    cabin.add(win);
  });

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 0.5), new THREE.MeshStandardMaterial({ color: 0x57443c, roughness: 0.95 }));
  chimney.position.set(1.25, 3.4, -0.5);
  cabin.add(chimney);

  const fireLight = new THREE.PointLight(0xffa45e, 14, 10, 2);
  fireLight.position.set(0, 1.8, -3.1);
  group.add(fireLight);

  const rand = mulberry32(2417);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3323, roughness: 0.95 });
  const leafMatA = new THREE.MeshStandardMaterial({ color: 0x27492f, roughness: 0.92 });
  const leafMatB = new THREE.MeshStandardMaterial({ color: 0x315b39, roughness: 0.92 });
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2;
    const r = 5.2 + rand() * 8.2;
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    if (z < -4.5 && Math.abs(x) < 3.5) continue;
    const h = 1.5 + rand() * 1.8;
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, h * 0.55, 7), trunkMat);
    trunk.position.y = h * 0.275;
    trunk.castShadow = true;
    tree.add(trunk);
    for (let l = 0; l < 2; l++) {
      const foliage = new THREE.Mesh(
        new THREE.ConeGeometry(h * (0.38 - l * 0.08), h * 0.7, 7),
        l ? leafMatB : leafMatA
      );
      foliage.position.y = h * (0.55 + l * 0.27);
      foliage.castShadow = true;
      tree.add(foliage);
    }
    group.add(tree);
  }

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x4b5144, roughness: 1, flatShading: true });
  const floaters = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    const r = 4.5 + rand() * 4.5;
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45 + rand() * 0.6, 0), rockMat);
    rock.position.set(Math.sin(a) * r, 2.0 + rand() * 2.2, Math.cos(a) * r);
    rock.userData.baseY = rock.position.y;
    rock.userData.phase = rand() * Math.PI * 2;
    group.add(rock);
    floaters.push(rock);
  }

  const flyCount = 80;
  const flyGeo = new THREE.BufferGeometry();
  const flyPos = new Float32Array(flyCount * 3);
  const flyBase = new Float32Array(flyCount * 3);
  const flyPhase = new Float32Array(flyCount);
  for (let i = 0; i < flyCount; i++) {
    const a = rand() * Math.PI * 2;
    const r = 2 + rand() * 9;
    const x = Math.sin(a) * r;
    const y = 0.4 + rand() * 2.8;
    const z = Math.cos(a) * r;
    flyPos[i * 3] = flyBase[i * 3] = x;
    flyPos[i * 3 + 1] = flyBase[i * 3 + 1] = y;
    flyPos[i * 3 + 2] = flyBase[i * 3 + 2] = z;
    flyPhase[i] = rand() * Math.PI * 2;
  }
  flyGeo.setAttribute('position', new THREE.BufferAttribute(flyPos, 3));
  const flies = new THREE.Points(flyGeo, new THREE.PointsMaterial({
    color: 0xffe58a, size: 0.055, transparent: true, opacity: 0.9,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  }));
  group.add(flies);

  return {
    group,
    update(t) {
      fireLight.intensity = 13 + Math.sin(t * 5.2) * 2.2 + Math.sin(t * 9.1) * 1.2;
      floaters.forEach((r) => {
        r.position.y = r.userData.baseY + Math.sin(t * 0.55 + r.userData.phase) * 0.18;
        r.rotation.y += 0.002;
      });
      const pos = flies.geometry.attributes.position.array;
      for (let i = 0; i < flyCount; i++) {
        pos[i * 3] = flyBase[i * 3] + Math.cos(t * 0.5 + flyPhase[i]) * 0.16;
        pos[i * 3 + 1] = flyBase[i * 3 + 1] + Math.sin(t * 0.8 + flyPhase[i]) * 0.2;
        pos[i * 3 + 2] = flyBase[i * 3 + 2] + Math.sin(t * 0.42 + flyPhase[i]) * 0.16;
      }
      flies.geometry.attributes.position.needsUpdate = true;
    }
  };
}

/* ---------------- World 2: Studio ---------------- */

function buildStudioWorld() {
  const group = new THREE.Group();
  addSky(group, {
    top: '#8fb8d8', mid: '#d9e3e6', bottom: '#f4e1c4',
    sun: { x: 0.68, y: 0.44, r: 34, inner: 'rgba(255,251,238,0.95)', mid: 'rgba(255,236,200,0.4)', core: 'rgba(255,252,242,0.98)' },
    clouds: 14
  });
  addGround(group, 0xad8a64, makeGroundTexture('#a98560', 'rgba(60,40,25,ALPHA)', 900));
  addSimpleLights(group, 0xeaf1ff, 0x8e7254, 0xffe8ca, 2.0, [5, 9, 4]);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe8e1d5, roughness: 0.95, side: THREE.BackSide });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 13.2, 7.2, 64, 1, true), wallMat);
  wall.position.y = 3.6;
  group.add(wall);

  const ceil = new THREE.Mesh(
    new THREE.CircleGeometry(13.2, 64),
    new THREE.MeshStandardMaterial({ color: 0xf2ede4, roughness: 1, emissive: 0x8b7b62, emissiveIntensity: 0.35 })
  );
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = 7.18;
  group.add(ceil);

  const winTex = makeSkyTexture({
    top: '#77a9cf', mid: '#c6dae7', bottom: '#f2ddbc',
    sun: { x: 0.5, y: 0.55, r: 30, inner: 'rgba(255,250,235,0.98)', mid: 'rgba(255,232,190,0.4)', core: 'rgba(255,252,242,1)' },
    clouds: 18
  });
  const windowAngles = [0.3, 2.35, 4.45];
  windowAngles.forEach((a) => {
    const wg = new THREE.Group();
    wg.position.set(Math.sin(a) * 12.7, 3.35, Math.cos(a) * 12.7);
    wg.lookAt(0, 3.35, 0);
    group.add(wg);

    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.4, 3.4),
      new THREE.MeshBasicMaterial({ map: winTex, toneMapped: false })
    );
    wg.add(pane);

    const fMat = new THREE.MeshStandardMaterial({ color: 0x3c3a36, roughness: 0.55, metalness: 0.2 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(5.7, 3.7, 0.12), fMat);
    frame.position.z = -0.08;
    wg.add(frame);
    const pane2 = new THREE.Mesh(new THREE.PlaneGeometry(5.35, 3.35), new THREE.MeshBasicMaterial({ map: winTex, toneMapped: false }));
    pane2.position.z = 0.01;
    wg.add(pane2);
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.35, 0.06), fMat);
    barV.position.z = 0.06;
    wg.add(barV);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.08, 0.06), fMat);
    barH.position.z = 0.06;
    wg.add(barH);
  });

  const rand = mulberry32(7721);
  const easelMat = new THREE.MeshStandardMaterial({ color: 0x6b4a33, roughness: 0.75 });
  const easelAngles = [0.75, 2.7, 4.8];
  easelAngles.forEach((a, idx) => {
    const eg = new THREE.Group();
    eg.position.set(Math.sin(a) * 4.8, 0, Math.cos(a) * 4.8);
    eg.lookAt(0, 0, 0);
    group.add(eg);

    const back = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.7, 0.08), easelMat);
    back.position.set(0, 1.25, 0);
    back.rotation.x = -0.12;
    eg.add(back);

    [-0.6, 0.6].forEach((x) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.2, 8), easelMat);
      leg.position.set(x, 0.9, 0.1);
      leg.rotation.z = x < 0 ? 0.16 : -0.16;
      eg.add(leg);
    });
    const legBack = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.1, 8), easelMat);
    legBack.position.set(0, 0.9, -0.3);
    legBack.rotation.x = -0.18;
    eg.add(legBack);

    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 1.4),
      new THREE.MeshBasicMaterial({ map: makeArtTexture(['#d77a58', '#6c8fa8', '#a8b86b'][idx], ['#3e4f68', '#d7b57e', '#6b4f7d'][idx], idx) })
    );
    art.position.set(0, 1.27, 0.055);
    art.rotation.x = -0.12;
    eg.add(art);
  });

  const lampMat = new THREE.MeshStandardMaterial({ color: 0xf6e3bd, emissive: 0xffc983, emissiveIntensity: 1.2, roughness: 0.7, side: THREE.DoubleSide });
  [1.2, 3.6, 5.4].forEach((a, i) => {
    const lg = new THREE.Group();
    lg.position.set(Math.sin(a) * 5.5, 0, Math.cos(a) * 5.5);
    group.add(lg);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.6, 8), new THREE.MeshStandardMaterial({ color: 0x2e2c29, metalness: 0.6, roughness: 0.4 }));
    pole.position.y = 2.3;
    lg.add(pole);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.5, 18, 1, true), lampMat);
    shade.position.y = 4.5;
    lg.add(shade);
    const light = new THREE.PointLight(0xffd7a2, 10, 10, 2);
    light.position.y = 4.35;
    lg.add(light);
  });

  const motes = 90;
  const mg = new THREE.BufferGeometry();
  const mp = new Float32Array(motes * 3);
  const mbase = new Float32Array(motes * 3);
  const mph = new Float32Array(motes);
  for (let i = 0; i < motes; i++) {
    const a = rand() * Math.PI * 2;
    const r = 1.5 + rand() * 9;
    mp[i * 3] = mbase[i * 3] = Math.sin(a) * r;
    mp[i * 3 + 1] = mbase[i * 3 + 1] = 0.7 + rand() * 5.4;
    mp[i * 3 + 2] = mbase[i * 3 + 2] = Math.cos(a) * r;
    mph[i] = rand() * Math.PI * 2;
  }
  mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const dust = new THREE.Points(mg, new THREE.PointsMaterial({
    color: 0xfff2d8, size: 0.025, transparent: true, opacity: 0.55,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  }));
  group.add(dust);

  return {
    group,
    update(t) {
      const pos = dust.geometry.attributes.position.array;
      for (let i = 0; i < motes; i++) {
        pos[i * 3] = mbase[i * 3] + Math.sin(t * 0.18 + mph[i]) * 0.22;
        pos[i * 3 + 1] = mbase[i * 3 + 1] + Math.sin(t * 0.3 + mph[i]) * 0.18;
        pos[i * 3 + 2] = mbase[i * 3 + 2] + Math.cos(t * 0.16 + mph[i]) * 0.22;
      }
      dust.geometry.attributes.position.needsUpdate = true;
    }
  };
}

/* ---------------- World 3: Blue Cave ---------------- */

function buildCaveWorld() {
  const group = new THREE.Group();
  addSky(group, {
    top: '#03111d', mid: '#082f42', bottom: '#0c4a58',
    stars: 34
  });
  addGround(group, 0x173d46, makeGroundTexture('#12343e', 'rgba(90,220,235,ALPHA)', 800));
  addSimpleLights(group, 0x58d7e6, 0x06121a, 0x5ce3f0, 1.0, [0, 8, -4]);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x0b2834, roughness: 1, side: THREE.BackSide });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 10, 48, 1, true), wallMat);
  wall.position.y = 5;
  group.add(wall);

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x123744, roughness: 0.98, flatShading: true });
  const rand = mulberry32(5129);
  for (let i = 0; i < 34; i++) {
    const a = rand() * Math.PI * 2;
    const r = 9 + rand() * 5;
    const s = 0.8 + rand() * 2.6;
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), rockMat);
    rock.position.set(Math.sin(a) * r, 0.5 + rand() * 5.8, Math.cos(a) * r);
    rock.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  }

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + rand() * 0.3;
    const r = 3.5 + rand() * 7;
    const stal = new THREE.Mesh(new THREE.ConeGeometry(0.35 + rand() * 0.35, 2 + rand() * 2.5, 6), rockMat);
    stal.position.set(Math.sin(a) * r, 6.8, Math.cos(a) * r);
    stal.rotation.x = Math.PI;
    group.add(stal);
  }

  const crystalMats = [
    new THREE.MeshStandardMaterial({ color: 0x55e6e2, emissive: 0x1ba9c4, emissiveIntensity: 2.2, roughness: 0.35 }),
    new THREE.MeshStandardMaterial({ color: 0x9c8dff, emissive: 0x5b3fd6, emissiveIntensity: 1.8, roughness: 0.4 }),
    new THREE.MeshStandardMaterial({ color: 0x7ff0c3, emissive: 0x20b98a, emissiveIntensity: 1.9, roughness: 0.4 })
  ];
  const crystals = [];
  const lights = [];
  for (let i = 0; i < 10; i++) {
    const a = rand() * Math.PI * 2;
    const r = 3.2 + rand() * 7.5;
    const cg = new THREE.Group();
    cg.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
    group.add(cg);
    const mat = crystalMats[i % crystalMats.length];
    const cluster = [];
    for (let j = 0; j < 3; j++) {
      const h = 0.7 + rand() * 1.8;
      const cry = new THREE.Mesh(new THREE.ConeGeometry(0.22 + rand() * 0.2, h, 5), mat);
      cry.position.set((rand() - 0.5) * 0.5, h * 0.5, (rand() - 0.5) * 0.5);
      cry.rotation.z = (rand() - 0.5) * 0.35;
      cg.add(cry);
      cluster.push(cry);
    }
    crystals.push({ mats: cluster, base: mat.emissiveIntensity, phase: rand() * Math.PI * 2 });
    if (i < 4) {
      const pl = new THREE.PointLight(i % 2 ? 0x8f7bff : 0x5ce7e6, 9, 11, 2);
      pl.position.set(cg.position.x, 1.6, cg.position.z);
      group.add(pl);
      lights.push(pl);
    }
  }

  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 48),
    new THREE.MeshStandardMaterial({ color: 0x2ad8e0, emissive: 0x0d8da1, emissiveIntensity: 1.2, roughness: 0.25, transparent: true, opacity: 0.72 })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.025;
  group.add(pool);

  const bubbleCount = 120;
  const bg = new THREE.BufferGeometry();
  const bp = new Float32Array(bubbleCount * 3);
  const bSpeed = new Float32Array(bubbleCount);
  const bR = new Float32Array(bubbleCount);
  for (let i = 0; i < bubbleCount; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.8 + rand() * 8;
    bp[i * 3] = Math.sin(a) * r;
    bp[i * 3 + 1] = rand() * 6.5;
    bp[i * 3 + 2] = Math.cos(a) * r;
    bSpeed[i] = 0.25 + rand() * 0.65;
    bR[i] = r;
  }
  bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const bubbles = new THREE.Points(bg, new THREE.PointsMaterial({
    color: 0xbdf8ff, size: 0.05, transparent: true, opacity: 0.75,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  }));
  group.add(bubbles);

  return {
    group,
    update(t, dt) {
      const pos = bubbles.geometry.attributes.position.array;
      for (let i = 0; i < bubbleCount; i++) {
        pos[i * 3 + 1] += bSpeed[i] * dt;
        if (pos[i * 3 + 1] > 6.8) {
          pos[i * 3 + 1] = 0.1;
          const a = Math.random() * Math.PI * 2;
          pos[i * 3] = Math.sin(a) * bR[i];
          pos[i * 3 + 2] = Math.cos(a) * bR[i];
        }
      }
      bubbles.geometry.attributes.position.needsUpdate = true;
      crystals.forEach((c) => {
        const pulse = 1 + Math.sin(t * 1.5 + c.phase) * 0.25;
        c.mats.forEach((m) => { m.material.emissiveIntensity = c.base * pulse; });
      });
      lights.forEach((l, i) => {
        l.intensity = 8 + Math.sin(t * 1.2 + i) * 1.8;
      });
    }
  };
}

/* ---------------- World 4: Sunset Deck ---------------- */

function buildSunsetWorld() {
  const group = new THREE.Group();
  addSky(group, {
    top: '#2b2455', mid: '#b85d68', bottom: '#f4b060',
    sun: { x: 0.66, y: 0.58, r: 62, inner: 'rgba(255,248,220,0.98)', mid: 'rgba(255,196,130,0.55)', core: 'rgba(255,250,232,1)' },
    clouds: 26, stars: 20
  });
  addSimpleLights(group, 0xffd7b0, 0x3d2e3e, 0xffc07a, 1.7, [7, 9, -8]);

  const deckMat = new THREE.MeshStandardMaterial({ map: makeWoodTexture(), roughness: 0.8, metalness: 0.02 });
  const deck = new THREE.Mesh(new THREE.CircleGeometry(9.6, 64), deckMat);
  deck.rotation.x = -Math.PI / 2;
  deck.receiveShadow = true;
  group.add(deck);

  const railMat = new THREE.MeshStandardMaterial({ color: 0x4a3a33, roughness: 0.55, metalness: 0.35 });
  [0.95, 0.55].forEach((y) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(9.35, 0.035, 8, 96), railMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    group.add(ring);
  });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.95, 8), railMat);
    post.position.set(Math.sin(a) * 9.35, 0.475, Math.cos(a) * 9.35);
    group.add(post);
  }

  const sun = new THREE.Mesh(new THREE.SphereGeometry(2.6, 32, 18), new THREE.MeshBasicMaterial({ color: 0xfff1c7, toneMapped: false, fog: false }));
  sun.position.set(15, 9, -24);
  group.add(sun);

  const loungeMat = new THREE.MeshStandardMaterial({ color: 0xb86f62, roughness: 0.85 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x4b3b31, roughness: 0.6, metalness: 0.2 });
  [-1, 1].forEach((side) => {
    const lg = new THREE.Group();
    lg.position.set(side * 3.2, 0, -3.2);
    lg.rotation.y = side * 0.35;
    group.add(lg);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 2.2), loungeMat);
    seat.position.y = 0.45;
    seat.rotation.x = -0.16;
    lg.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.1, 0.16), loungeMat);
    back.position.set(0, 0.85, 0.92);
    back.rotation.x = -0.22;
    lg.add(back);
    [-0.48, 0.48].forEach((x) => {
      [-0.85, 0.85].forEach((z) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.08), frameMat);
        leg.position.set(x, 0.21, z);
        lg.add(leg);
      });
    });
  });

  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 24), new THREE.MeshStandardMaterial({ color: 0x5ca39a, roughness: 0.55 }));
  tableTop.position.set(0, 0.72, -3.6);
  group.add(tableTop);
  const tableLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.72, 12), railMat);
  tableLeg.position.set(0, 0.36, -3.6);
  group.add(tableLeg);

  const rand = mulberry32(8821);
  const clouds = [];
  for (let i = 0; i < 42; i++) {
    const a = rand() * Math.PI * 2;
    const r = 5 + rand() * 25;
    const cloud = new THREE.Mesh(
      new THREE.SphereGeometry(0.7 + rand() * 1.7, 10, 7),
      new THREE.MeshStandardMaterial({ color: 0xfff0e2, transparent: true, opacity: 0.28 + rand() * 0.22, roughness: 1, depthWrite: false })
    );
    cloud.position.set(Math.sin(a) * r, -1.8 + rand() * 4.8, Math.cos(a) * r);
    cloud.userData.speed = 0.04 + rand() * 0.1;
    cloud.userData.phase = rand() * Math.PI * 2;
    cloud.userData.baseY = cloud.position.y;
    group.add(cloud);
    clouds.push(cloud);
  }

  const fairy = [];
  const fairyMat = new THREE.MeshBasicMaterial({ color: 0xffe7ad, toneMapped: false });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), fairyMat);
    bulb.position.set(Math.sin(a) * 9.25, 0.98, Math.cos(a) * 9.25);
    bulb.userData.phase = rand() * Math.PI * 2;
    group.add(bulb);
    fairy.push(bulb);
  }

  return {
    group,
    update(t) {
      clouds.forEach((cloud) => {
        cloud.position.x += cloud.userData.speed * 0.06;
        if (cloud.position.x > 32) cloud.position.x = -32;
        cloud.position.y = cloud.userData.baseY + Math.sin(t * 0.2 + cloud.userData.phase) * 0.18;
      });
      fairy.forEach((b) => {
        const s = 0.75 + Math.sin(t * 2.1 + b.userData.phase) * 0.25;
        b.scale.setScalar(s);
      });
    }
  };
}

/* ---------------- activation ---------------- */

const WORLD_BUILDERS = [buildHomeWorld, buildStudioWorld, buildCaveWorld, buildSunsetWorld];
const WORLD_FOG = [
  { color: 0x5a4054, density: 0.018 },
  { color: 0xd8c6aa, density: 0.012 },
  { color: 0x082a3a, density: 0.036 },
  { color: 0x8a4f56, density: 0.012 }
];

function getWorld(index) {
  if (!worldCache[index]) {
    const built = WORLD_BUILDERS[index]();
    built.group.visible = false;
    worldRoot.add(built.group);
    worldCache[index] = built;
  }
  return worldCache[index];
}

function activateWorld(index) {
  if (index < 0 || index >= WORLD_BUILDERS.length) return;
  if (state.worldActive === index) return;

  worldRoot.visible = true;
  state.worldActive = index;
  roomGroup.visible = false;

  worldCache.forEach((w, i) => {
    if (w) w.group.visible = i === index;
  });
  const current = getWorld(index);
  current.group.visible = true;

  const fog = WORLD_FOG[index] || WORLD_FOG[0];
  scene.background = new THREE.Color(fog.color);
  scene.fog = new THREE.FogExp2(fog.color, fog.density);

  if (panels.dock) panels.dock.mesh.visible = false;
  if (panels.worldHud) {
    panels.worldHud.open = true;
    drawWorldHud();
  }
}

function exitActiveWorld() {
  if (state.worldActive < 0) return;
  state.worldActive = -1;
  worldRoot.visible = false;
  worldCache.forEach((w) => { if (w) w.group.visible = false; });

  roomGroup.visible = true;
  scene.background = roomBg;
  scene.fog = roomFog;
  if (panels.dock) panels.dock.mesh.visible = true;
  if (panels.worldHud) {
    panels.worldHud.open = false;
    playClose();
  }
}

function switchActiveWorld() {
  if (state.worldActive < 0) return;
  hudSwitchWorld();
}

/* ---------------- in-world HUD ---------------- */

function currentWorld() {
  if (state.worldActive < 0 || typeof WORLDS === 'undefined') return null;
  return WORLDS[state.worldActive] || null;
}

function drawWorldHud() {
  const p = panels.worldHud;
  if (!p) return;
  const c = p.ctx, W = p.pxW, H = p.pxH;
  const regions = [];
  c.clearRect(0, 0, W, H);

  rr(c, 4, 4, W - 8, H - 8, (H - 8) / 2);
  const bg = c.createLinearGradient(0, 4, 0, H - 4);
  bg.addColorStop(0, 'rgba(26,30,40,0.92)');
  bg.addColorStop(1, 'rgba(10,12,18,0.95)');
  c.fillStyle = bg;
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.12)';
  c.lineWidth = 2;
  c.stroke();

  const cg = c.createRadialGradient(62, 88, 2, 62, 88, 15);
  cg.addColorStop(0, 'rgba(114,239,168,0.8)');
  cg.addColorStop(1, 'rgba(114,239,168,0)');
  c.fillStyle = cg;
  c.fillRect(42, 68, 40, 40);
  c.beginPath();
  c.arc(62, 88, 6, 0, Math.PI * 2);
  c.fillStyle = '#72efa8';
  c.fill();

  const w = currentWorld();
  txt(c, w ? w.name : 'Мир', 92, 84, '600 30px ' + FONT, '#ffffff', 'left', 'middle');
  txt(c, 'В мире · демонстрация без сети', 94, 124, '400 18px ' + FONT, 'rgba(255,255,255,0.46)', 'left', 'middle');

  pillButton(c, regions, 'worldHud-fav', 400, 66, 300, 68,
    w && state.worldsFav[w.name] ? '★ В избранном' : '☆ В избранное',
    hudFavorite, w && state.worldsFav[w.name] ? '#c99a2e' : null);
  pillButton(c, regions, 'worldHud-switch', 716, 66, 260, 68, 'Сменить мир', hudSwitchWorld);
  pillButton(c, regions, 'worldHud-exit', 992, 66, 176, 68, 'Выйти', exitWorldToApp, '#4d8dff');

  txt(c, 'Esc — выйти из мира', 1176, 176, '400 16px ' + FONT, 'rgba(255,255,255,0.3)', 'right', 'middle');

  p.regions = regions;
  p.texture.needsUpdate = true;
}

function hudFavorite() {
  const w = currentWorld();
  if (!w) return;
  state.worldsFav[w.name] = !state.worldsFav[w.name];
  playClick(state.worldsFav[w.name] ? 880 : 620);
  toast(state.worldsFav[w.name] ? '«' + w.name + '» в избранном' : 'Удалено из избранного', 1500);
  drawWorldHud();
}

function exitWorldToApp() {
  if (state.worldActive < 0) return;
  const idx = state.worldActive;
  const w = currentWorld();
  exitActiveWorld();
  state.worldVisiting = false;
  state.worldIndex = idx;
  state.appScreen = 'worlds';
  panels.app.open = true;
  panels.library.open = false;
  panels.settings.open = false;
  panels.quick.open = false;
  state.searchFocus = false;
  drawApp();
  playOpen();
  toast('Вы вышли из мира' + (w ? ' «' + w.name + '»' : ''), 1700);
}

function hudSwitchWorld() {
  if (state.worldActive < 0) return;
  exitActiveWorld();
  state.worldVisiting = false;
  state.worldIndex = -1;
  state.appScreen = 'worlds';
  panels.app.open = true;
  panels.library.open = false;
  panels.settings.open = false;
  panels.quick.open = false;
  state.searchFocus = false;
  drawApp();
  playOpen();
}

function updateWorld3D(t, dt) {
  if (state.worldActive < 0) return;
  const current = worldCache[state.worldActive];
  if (current && current.update) current.update(t, dt);
}

drawWorldHud();
