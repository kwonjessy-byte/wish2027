// =================================================
// core3d.js (v3.1)
// - _clamp / createClimbStairs / createPineTree / dog 모델 완비
// - 나라 전환 GPU 메모리 자동 정리(disposeObject3D)
// - 미완료 NPC/미션/소원 빠른 카메라 안내 & 2회 클릭 이동(guideToNextTarget)
// - 비/파문/눈/안개/밤 네온바닥반사/그림자 · 3-NPC · 상인
// =================================================
function at(o, x, y, z) { o.position.set(x, y, z); return o; }
const _clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

window.PLACE_BUILDERS = {};
window.PLACE_HEIGHT = {};
window.PLACE_BOUNDS = {};
window.PLACE_SWIM = {};
window.PLACE_ANIMS = [];
window.PLACE_CROWD_CFG = {};

let scene, camera, renderer, globeGroup, earthMesh, worldGroup, playerGroup;
let leftLeg, rightLeg, leftArm, rightArm, nameplates = [], interactables = [], nearTarget = null;
let fwParticles = [], confettiParticles = [], snowPoints = null, rainPoints = null, rippleRings = [], mistLayers = [];
let ceremonyObjs = {}, crowdAgents = [], shopkeepers = [];
let inGlobe = true, globeYaw = 0, globePitch = 0.25, globeTargetYaw = -2.25, globeTargetPitch = 0.42, globeHoldTimer = 0;

const keys = {}, joyVec = { x: 0, y: 0 };
let camYaw = 0, camYawTarget = null, camDist = 6.8, playerPos = new THREE.Vector3(), playerYaw = Math.PI;
let isSprinting = false, velY = 0, isGrounded = true, walkCycle = 0;
let guideTargetId = null, guidePulseTimer = 0, lastGuideKey = '', lastGuideAt = 0;

// 0. GPU 메모리 안전 해제 유틸 (공유 텍스처·머티리얼 이중 해제 방지)
let _shadowTex = null;
function disposeObject3D(root) {
  if (!root) return;
  const geoSet = new Set(), matSet = new Set(), texSet = new Set();
  const texKeys = ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap'];
  root.traverse(obj => {
    if (obj.geometry) geoSet.add(obj.geometry);
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach(m => {
        if (!m) return;
        matSet.add(m);
        texKeys.forEach(k => {
          if (m[k] && m[k] !== _shadowTex) texSet.add(m[k]);
        });
      });
    }
  });
  texSet.forEach(t => { try { t.dispose(); } catch (e) {} });
  matSet.forEach(m => { try { m.dispose(); } catch (e) {} });
  geoSet.forEach(g => { try { g.dispose(); } catch (e) {} });
}

function clearRippleRings() {
  rippleRings.forEach(r => {
    if (r.mesh) {
      worldGroup.remove(r.mesh);
      disposeObject3D(r.mesh);
    }
  });
  rippleRings = [];
}

function clearMistLayers() {
  const matSet = new Set(), geoSet = new Set();
  mistLayers.forEach(m => {
    if (m.mesh) {
      worldGroup.remove(m.mesh);
      if (m.mesh.geometry) geoSet.add(m.mesh.geometry);
      if (m.mesh.material) matSet.add(m.mesh.material);
    }
  });
  matSet.forEach(mat => { if (mat.map && mat.map !== _shadowTex) mat.map.dispose(); mat.dispose(); });
  geoSet.forEach(geo => geo.dispose());
  mistLayers = [];
}

// 1. 하늘 돔 · 자동맞춤 간판(삐져나옴 0%) · 512px 벽돌/거친 바닥 범프맵 머티리얼
function createSkyDome(stops) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 512;
  const ctx = c.getContext('2d'), g = ctx.createLinearGradient(0, 0, 0, 512);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 512);
  return new THREE.Mesh(new THREE.SphereGeometry(175, 24, 16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.BackSide, fog: false }));
}

function makeSignTex(t1, t2, bg, fg, w = 512, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = fg; ctx.lineWidth = Math.max(8, Math.round(h * 0.04));
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

  const fitText = (txt, maxSize, yPos, color) => {
    let sz = maxSize;
    ctx.fillStyle = color;
    while (sz > 14) {
      ctx.font = `bold ${sz}px sans-serif`;
      if (ctx.measureText(txt).width <= w - 58) break;
      sz -= 2;
    }
    ctx.fillText(txt, w / 2, yPos);
  };
  fitText(t1, Math.round(h * 0.24), t2 ? h * 0.37 : h * 0.5, fg);
  if (t2) fitText(t2, Math.round(h * 0.145), h * 0.7, '#ffffff');
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}

function makeTex(c1, c2, c3, rx, ry, mode = 'tile') {
  const S = 512, c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d'); ctx.fillStyle = c1; ctx.fillRect(0, 0, S, S);
  if (mode === 'brick') {
    ctx.fillStyle = c3; ctx.fillRect(0, 0, S, S);
    const bh = 36, bw = 86, gap = 5;
    for (let row = 0; row * bh < S; row++) {
      const off = (row % 2) * (bw / 2);
      for (let x = -bw; x < S + bw; x += bw) {
        const shade = ((row * 7 + Math.round(x / bw) * 13) % 3 === 0) ? c1 : c2;
        ctx.fillStyle = shade;
        ctx.fillRect(x + off + gap / 2, row * bh + gap / 2, bw - gap, bh - gap);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(x + off + gap / 2, row * bh + gap / 2, bw - gap, 4);
      }
    }
  } else if (mode === 'cobble') {
    ctx.fillStyle = c3; ctx.fillRect(0, 0, S, S);
    const rh = 32, rw = 44, g = 4;
    for (let row = 0; row * rh < S; row++) {
      const off = (row % 2) * 20;
      for (let x = -rw; x < S + rw; x += rw) {
        ctx.fillStyle = ((row + Math.floor(x / rw)) % 2 === 0) ? c1 : c2;
        ctx.fillRect(x + off + g / 2, row * rh + g / 2, rw - g, rh - g);
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(x + off + g / 2, (row + 1) * rh - g - 3, rw - g, 3);
      }
    }
  } else if (mode === 'tile') {
    ctx.fillStyle = c3; ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 64) for (let x = 0; x < S; x += 64) {
      ctx.fillStyle = ((x + y) / 64) % 2 ? c1 : c2; ctx.fillRect(x + 3, y + 3, 58, 58);
    }
  } else if (mode === 'wood') {
    ctx.fillStyle = c3; ctx.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 42) {
      ctx.fillStyle = (y / 42) % 2 ? c1 : c2; ctx.fillRect(0, y + 2, S, 38);
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      for (let k = 0; k < 6; k++) ctx.fillRect((k * 97 + y * 3) % S, y + 8 + (k % 3) * 8, 54, 2);
    }
  } else {
    for (let i = 0; i < 4200; i++) {
      ctx.fillStyle = i % 3 === 0 ? c2 : (i % 3 === 1 ? c3 : 'rgba(0,0,0,0.09)');
      const px = Math.random() * S, py = Math.random() * S;
      ctx.fillRect(px, py, mode === 'sand' ? 9 : 4, mode === 'grass' ? 9 : 4);
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}

function makeBumpTex(rx, ry, mode = 'cobble') {
  const S = 256, c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#222'; ctx.fillRect(0, 0, S, S);
  if (mode === 'brick') {
    const bh = 18, bw = 43, gap = 3;
    ctx.fillStyle = '#ddd';
    for (let r = 0; r * bh < S; r++) {
      const off = (r % 2) * (bw / 2);
      for (let x = -bw; x < S + bw; x += bw) ctx.fillRect(x + off + gap / 2, r * bh + gap / 2, bw - gap, bh - gap);
    }
  } else if (mode === 'cobble' || mode === 'tile') {
    const step = mode === 'tile' ? 32 : 22;
    ctx.fillStyle = '#ccc';
    for (let y = 0; y < S; y += step) for (let x = 0; x < S; x += step) ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
  } else if (mode === 'wood') {
    for (let y = 0; y < S; y += 21) { ctx.fillStyle = '#bbb'; ctx.fillRect(0, y + 2, S, 18); }
  } else {
    ctx.fillStyle = '#888'; ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 2400; i++) { ctx.fillStyle = i % 2 ? '#bbb' : '#555'; ctx.fillRect(Math.random() * S, Math.random() * S, 4, 3); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}

function makeSurfaceMat(c1, c2, c3, rx, ry, mode = 'cobble', opts = {}) {
  const wet = !!opts.wet;
  return new THREE.MeshStandardMaterial(Object.assign({
    map: makeTex(c1, c2, c3, rx, ry, mode),
    bumpMap: makeBumpTex(rx, ry, mode),
    bumpScale: mode === 'brick' ? 0.16 : (mode === 'cobble' ? 0.12 : 0.08),
    roughness: wet ? 0.22 : (mode === 'snow' ? 0.88 : 0.92),
    metalness: wet ? 0.34 : 0.04
  }, opts));
}

// 등반 계단 공용 빌더 (places_1.js kr/us/pe 호환)
function createClimbStairs(cx, z0, z1, width = 4.4, y0 = 0.2, y1 = 10.0, steps = 24, stepCol = 0x7a563c, railCol = 0xc93524) {
  const g = new THREE.Group();
  const sMat = new THREE.MeshStandardMaterial({ color: stepCol, roughness: 0.85 });
  const rMat = new THREE.MeshStandardMaterial({ color: railCol, roughness: 0.55 });
  const dz = (z1 - z0) / steps;
  const dy = (y1 - y0) / steps;
  for (let i = 0; i < steps; i++) {
    const z = z0 + dz * (i + 0.5);
    const y = y0 + dy * (i + 1);
    const step = at(new THREE.Mesh(new THREE.BoxGeometry(width, Math.max(0.32, dy * 1.15), Math.abs(dz) * 1.12), sMat), cx, y - dy * 0.5, z);
    step.receiveShadow = true; step.castShadow = true; g.add(step);
    if (i % 4 === 0 || i === steps - 1) {
      [-width / 2, width / 2].forEach(ox => {
        g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.15, 8), rMat), cx + ox, y + 0.55, z));
      });
    }
  }
  const slopeLen = Math.hypot(z1 - z0, y1 - y0);
  const slopeAng = Math.atan2(y1 - y0, z0 - z1);
  [-width / 2, width / 2].forEach(ox => {
    const rail = at(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, slopeLen), rMat), cx + ox, (y0 + y1) / 2 + 1.05, (z0 + z1) / 2);
    rail.rotation.x = slopeAng;
    g.add(rail);
  });
  worldGroup.add(g);
  return g;
}

// 2. 날씨(비+바닥파문 / 눈+눈더미 / 뿌연 안개) & 야경 간판 바닥 반사 & 바닥 그림자
function createContactShadow(radius = 0.55, opacity = 0.38) {
  if (!_shadowTex) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const ctx = c.getContext('2d'), g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); _shadowTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: _shadowTex, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.03; return m;
}

function createNeonFloorGlow(x, y, z, hexCol, w = 5.5, d = 5.5, opacity = 0.42) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d'), col = new THREE.Color(hexCol);
  const rgb = `${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)}`;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, `rgba(${rgb},0.92)`); g.addColorStop(0.5, `rgba(${rgb},0.35)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const m = at(new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })), x, y + 0.04, z);
  m.rotation.x = -Math.PI / 2; worldGroup.add(m); return m;
}

function createSnowMound(x, y, z, rx = 1.6, ry = 0.55, rz = 1.2) {
  const m = at(new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 })), x, y - 0.04, z);
  m.scale.set(rx, ry, rz); m.receiveShadow = true; worldGroup.add(m); return m;
}

function createLowMist(col = 0xdbeafe, count = 16, baseY = 1.1, spreadX = 24, spreadZ = 28) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d'), g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,0.42)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: col, transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < count; i++) {
    const mx = (Math.random() - 0.5) * spreadX, mz = -14 + Math.random() * spreadZ;
    const hFn = currentSpot && PLACE_HEIGHT[currentSpot.id] ? PLACE_HEIGHT[currentSpot.id] : () => 0.2;
    const pl = at(new THREE.Mesh(new THREE.PlaneGeometry(7 + Math.random() * 5, 3.2 + Math.random() * 2), mat), mx, hFn(mx, mz) + baseY + Math.random() * 1.4, mz);
    pl.rotation.y = (Math.random() - 0.5) * 0.6;
    worldGroup.add(pl);
    mistLayers.push({ mesh: pl, bx: mx, ph: i * 1.3, spd: 0.25 + Math.random() * 0.2 });
  }
}

function createRainWeather(count = 360, hFnOverride = null) {
  if (rainPoints) { worldGroup.remove(rainPoints); disposeObject3D(rainPoints); rainPoints = null; }
  clearRippleRings();

  const pos = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * 38, y = Math.random() * 22, z = (Math.random() - 0.5) * 42;
    pos[i * 6] = x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = z;
    pos[i * 6 + 3] = x - 0.14; pos[i * 6 + 4] = y - 0.72; pos[i * 6 + 5] = z;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  rainPoints = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xcbe8ff, transparent: true, opacity: 0.55 }));
  worldGroup.add(rainPoints);

  const hFn = hFnOverride || (currentSpot && PLACE_HEIGHT[currentSpot.id]) || (() => 0.2);
  for (let i = 0; i < 14; i++) {
    const rx = (Math.random() - 0.5) * 18, rz = -12 + Math.random() * 22;
    const ring = at(new THREE.Mesh(new THREE.RingGeometry(0.18, 0.25, 16), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })), rx, hFn(rx, rz) + 0.05, rz);
    ring.rotation.x = -Math.PI / 2; worldGroup.add(ring);
    rippleRings.push({ mesh: ring, phase: Math.random(), hFn });
  }
}

function createParticles(col, count = 220) {
  if (snowPoints) { worldGroup.remove(snowPoints); disposeObject3D(snowPoints); snowPoints = null; }
  const geo = new THREE.BufferGeometry(), p = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { p[i * 3] = (Math.random() - 0.5) * 46; p[i * 3 + 1] = Math.random() * 24; p[i * 3 + 2] = (Math.random() - 0.5) * 52; }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  snowPoints = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size: 0.18, transparent: true, opacity: 0.88 }));
  worldGroup.add(snowPoints);
}

function setSpotWeather(mode) {
  if (mode === 'snow') { createParticles(0xffffff, 260); showToast('❄️ 포근한 눈송이가 내리기 시작했어요!'); }
  else if (mode === 'rain') { createRainWeather(340); showToast('🌧️ 촉촉한 빗줄기와 물웅덩이 파문이 생겼어요!'); }
  else if (mode === 'fog') { createLowMist(0xdbeafe, 16, 1.2, 24, 28); showToast('🌫️ 신비로운 뿌연 안개가 골목에 깔렸어요!'); }
  else if (mode === 'clear') {
    if (snowPoints) { worldGroup.remove(snowPoints); disposeObject3D(snowPoints); snowPoints = null; }
    if (rainPoints) { worldGroup.remove(rainPoints); disposeObject3D(rainPoints); rainPoints = null; }
    clearRippleRings();
    clearMistLayers();
    showToast('🌤️ 하늘이 맑게 개었어요!');
  } else if (mode === 'fireworks') spawnSkyFireworks(playerPos.x, playerPos.y + 12, playerPos.z - 16);
}

// 3. 제씨 10벌 의상 (까만 롱패딩 + 풍성한 헤어 고정)
const OUTFIT_MAP = {
  kr:{top:'#1f2228',bot:'#1f2228',longPuffer:true,scarf:'#d62828',hat:'none',pat:'puffer'},
  us:{top:'#1b5e3a',bot:'#2c4a75',scarf:'#d62828',hat:'ribbon',hatCol:'#e63946',pat:'ugly_xmas'},
  pe:{top:'#c93b2b',bot:'#2b2623',poncho:true,hat:'chullo',hatCol:'#e76f51',pat:'andes'},
  tw:{top:'#e6d5b8',bot:'#3a3430',scarf:'#c93b2b',hat:'bucket',hatCol:'#f5efe2',pat:'plain'},
  ch:{top:'#1d3557',bot:'#262930',scarf:'#f1faee',hat:'knitcap',hatCol:'#d62828',pat:'nordic'},
  fr:{top:'#b88652',bot:'#1f1d1d',longCoat:true,scarf:'#8f2424',hat:'beret',hatCol:'#7a1c28',pat:'plain'},
  gr:{top:'#faf8f2',bot:'#faf8f2',dress:true,hat:'straw',hatCol:'#e9c46a',pat:'plain'},
  tr:{top:'#c25934',bot:'#3d2b24',poncho:true,hat:'none',pat:'boho'},
  jp:{top:'#1e2d4f',bot:'#c93b4b',longCoat:true,scarf:'#e63946',hat:'flower',hatCol:'#f472b6',pat:'floral'},
  id:{top:'#f27457',bot:'#2a9d8f',dress:true,hat:'flower',hatCol:'#ffe066',pat:'batik'}
};
function makeOutfitTex(base, pat) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d'); ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
  if (pat === 'ugly_xmas') {
    ctx.fillStyle = '#c92a2a'; ctx.fillRect(0, 0, 256, 36); ctx.fillRect(0, 210, 256, 46);
    ctx.fillStyle = '#ffe066'; for (let x = 16; x < 256; x += 32) { ctx.beginPath(); ctx.arc(x, 18, 6, 0, 7); ctx.fill(); ctx.fillRect(x - 6, 224, 12, 12); }
    ctx.fillStyle = '#8c5a3c'; ctx.beginPath(); ctx.arc(128, 125, 34, 0, 7); ctx.fill();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(128, 134, 11, 0, 7); ctx.fill();
  } else if (pat === 'andes') ['#e76f51','#f4a261','#e9c46a','#2a9d8f','#264653'].forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(0, i * 52, 256, 26); });
  else if (pat === 'nordic') { ctx.fillStyle = '#e63946'; ctx.fillRect(0, 52, 256, 44); ctx.fillStyle = '#fff'; for (let x = 16; x < 256; x += 32) { ctx.fillRect(x - 2, 60, 4, 28); ctx.fillRect(x - 12, 72, 24, 4); } }
  else if (pat === 'floral' || pat === 'batik') { ctx.fillStyle = '#ffd166'; for (let i = 0; i < 24; i++) { ctx.beginPath(); ctx.arc((i * 47) % 240 + 8, (i * 73) % 240 + 8, 9, 0, 7); ctx.fill(); } }
  else if (pat === 'boho') { ctx.fillStyle = '#e9c46a'; for (let y = 20; y < 256; y += 44) ctx.fillRect(0, y, 256, 10); }
  return new THREE.CanvasTexture(c);
}
function buildFullHair(colorHex = 0x261c18, style = 'bob') {
  const hg = new THREE.Group(), hm = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.78 });
  hg.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.258, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), hm), 0, 1.88, -0.02));
  [-0.09, 0, 0.09].forEach((bx, i) => { const bang = at(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), hm), bx, 2.0 - Math.abs(i - 1) * 0.015, 0.17); bang.scale.set(1.15, 0.65, 0.7); hg.add(bang); });
  if (style === 'bob') {
    hg.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.285, 0.44, 18, 1, false, Math.PI * 0.38, Math.PI * 1.24), hm), 0, 1.72, -0.03));
    [-0.21, 0.21].forEach(hx => hg.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.36, 10), hm), hx, 1.74, 0.07)));
  } else if (style === 'ponytail') hg.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), hm), 0, 1.82, -0.28));
  return hg;
}
function buildJessyForSpot(spotId) {
  const o = OUTFIT_MAP[spotId] || OUTFIT_MAP.kr, g = new THREE.Group();
  g.add(createContactShadow(0.55, 0.42));
  const skin = new THREE.MeshStandardMaterial({ color: 0xf7cca9, roughness: 0.65 });
  const topMat = new THREE.MeshStandardMaterial({ map: makeOutfitTex(o.top, o.pat), roughness: o.longPuffer ? 0.42 : 0.8 });
  const botMat = new THREE.MeshStandardMaterial({ color: o.bot, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: (o.longPuffer || o.longCoat) ? 0x241f1e : 0xf5f1e6, roughness: 0.55 });
  function makeLeg(x) { const p = new THREE.Group(); p.position.set(x, 0.92, 0); const l = at(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.062, 0.78, 14), o.dress ? skin : botMat), 0, -0.46, 0); l.castShadow = true; p.add(l); const sh = at(new THREE.Mesh(new THREE.SphereGeometry(0.098, 12, 10), shoeMat), 0, -0.84, 0.04); sh.scale.set(0.88, 0.68, 1.48); p.add(sh); return p; }
  rightLeg = makeLeg(-0.13); g.add(rightLeg); leftLeg = makeLeg(0.13); g.add(leftLeg);

  if (o.longPuffer) {
    const pfMat = new THREE.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.4, metalness: 0.12 }), seamMat = new THREE.MeshStandardMaterial({ color: 0x101216 });
    [0.54, 0.76, 0.98, 1.2, 1.42].forEach((y, idx) => { const r = 0.30 - idx * 0.015, pf = at(new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.012, 0.22, 22), pfMat), 0, y, 0); pf.scale.set(1.06, 1, 0.88); pf.castShadow = true; g.add(pf); if (idx < 4) { const ln = at(new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 6, 20), seamMat), 0, y + 0.11, 0); ln.rotation.x = Math.PI / 2; ln.scale.set(1.06, 0.88, 1); g.add(ln); } });
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.05, 0.03), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7 })), 0, 0.98, 0.255));
    const hd = at(new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), pfMat), 0, 1.56, -0.18); hd.scale.set(1.15, 0.85, 0.85); g.add(hd);
  } else if (o.longCoat) { const ct = at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.33, 1.12, 20), topMat), 0, 1.02, 0); ct.castShadow = true; g.add(ct); }
  else if (o.poncho) { g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 0.72, 20), topMat), 0, 1.24, 0)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.34, 16), botMat), 0, 0.86, 0)); }
  else if (o.dress) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 0.92, 20), topMat), 0, 1.06, 0));
  else { g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.56, 18), topMat), 0, 1.32, 0)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.32, 16), botMat), 0, 0.94, 0)); }

  function makeArm(s) { const p = new THREE.Group(); p.position.set(s * (o.longPuffer ? 0.31 : 0.27), 1.5, 0); const armCol = o.longPuffer ? new THREE.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.4 }) : (o.dress ? skin : topMat); const a = at(new THREE.Mesh(new THREE.CylinderGeometry(o.longPuffer ? 0.095 : 0.065, o.longPuffer ? 0.08 : 0.054, 0.52, 14), armCol), s * 0.02, -0.26, 0); a.rotation.z = s * -0.14; a.castShadow = true; p.add(a); p.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), o.longPuffer ? new THREE.MeshStandardMaterial({ color: 0xd62828 }) : skin), s * 0.05, -0.52, 0)); return p; }
  rightArm = makeArm(-1); g.add(rightArm); leftArm = makeArm(1); g.add(leftArm);
  if (o.scarf) { const sc = at(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.056, 10, 20), new THREE.MeshStandardMaterial({ color: o.scarf })), 0, 1.59, 0); sc.rotation.x = Math.PI / 2; g.add(sc); g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.05), new THREE.MeshStandardMaterial({ color: o.scarf })), 0.1, 1.42, 0.24)); }
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 10), skin), 0, 1.64, 0));
  const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.245, 24, 24), skin), 0, 1.86, 0); head.castShadow = true; g.add(head);
  [-0.085, 0.085].forEach(ex => { const e = at(new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshBasicMaterial({ color: 0x1a120e })), ex, 1.86, 0.23); e.scale.set(0.9, 1.15, 0.6); g.add(e); g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })), ex + 0.01, 1.875, 0.248)); const bl = at(new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf2948d })), ex * 1.45, 1.805, 0.215); bl.scale.set(1.2, 0.65, 0.3); g.add(bl); });
  const sm = at(new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 8, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0xb84c4c })), 0, 1.79, 0.234); sm.rotation.z = Math.PI; g.add(sm);
  g.add(buildFullHair(0x261c18, 'bob'));

  const hm = new THREE.MeshStandardMaterial({ color: o.hatCol || 0xd62828, roughness: 0.8 });
  if (o.hat === 'ribbon') { const r = at(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.08), hm), 0.16, 2.08, 0.08); r.rotation.z = -0.35; g.add(r); }
  else if (o.hat === 'knitcap' || o.hat === 'chullo') { g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.245, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), hm), 0, 2.02, -0.02)); g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffffff })), 0, 2.28, -0.02)); }
  else if (o.hat === 'beret') { const ber = at(new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), hm), 0.05, 2.13, -0.02); ber.scale.set(1.15, 0.46, 1.1); ber.rotation.z = -0.2; g.add(ber); }
  else if (o.hat === 'bucket' || o.hat === 'straw') { g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.15, 20), hm), 0, 2.08, 0)); const br = at(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.37, 0.08, 24, 1, true), hm), 0, 1.99, 0); br.material.side = THREE.DoubleSide; g.add(br); }
  else if (o.hat === 'flower') g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), hm), 0.23, 2.02, 0.08));
  return g;
}

// 4. NPC(3명 지원) · 상인 NPC · 목표 빛 기둥 · 18명 7모션 군중
function createDetailedPerson(look) {
  const g = new THREE.Group();
  g.add(createContactShadow(0.48, 0.36));
  const skin = new THREE.MeshStandardMaterial({ color: look.skin || 0xebb991, roughness: 0.72 });
  const sm = new THREE.MeshStandardMaterial({ color: look.shirt, roughness: 0.75 });
  const pm = new THREE.MeshStandardMaterial({ color: look.pants, roughness: 0.85 });
  const shoeM = new THREE.MeshStandardMaterial({ color: 0x221f1e, roughness: 0.65 });

  const lLeg = new THREE.Group(); lLeg.position.set(-0.12, 0.88, 0); lLeg.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.76, 12), pm), 0, -0.42, 0)); lLeg.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.24), shoeM), 0, -0.82, 0.04)); g.add(lLeg);
  const rLeg = new THREE.Group(); rLeg.position.set(0.12, 0.88, 0); rLeg.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.76, 12), pm), 0, -0.42, 0)); rLeg.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.24), shoeM), 0, -0.82, 0.04)); g.add(rLeg);
  const body = at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, look.coat ? 0.28 : 0.24, look.coat ? 0.96 : 0.78, 16), sm), 0, look.coat ? 1.12 : 1.2, 0); body.castShadow = true; g.add(body);
  if (look.apron) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.68, 0.06), new THREE.MeshStandardMaterial({ color: look.apron })), 0, 1.04, 0.24));
  if (look.scarf) { const sc = at(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.05, 8, 18), new THREE.MeshStandardMaterial({ color: look.scarf })), 0, 1.56, 0); sc.rotation.x = Math.PI / 2; g.add(sc); }

  const lArm = new THREE.Group(); lArm.position.set(-0.27, 1.48, 0); const laM = at(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.52, 12), sm), -0.03, -0.24, 0); laM.rotation.z = 0.14; lArm.add(laM); lArm.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), skin), -0.06, -0.5, 0)); g.add(lArm);
  const rArm = new THREE.Group(); rArm.position.set(0.27, 1.48, 0); const raM = at(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.52, 12), sm), 0.03, -0.24, 0); raM.rotation.z = -0.14; rArm.add(raM); rArm.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), skin), 0.06, -0.5, 0)); g.add(rArm);

  let flashMesh = null;
  if (look.prop === 'phone') {
    const ph = at(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.15, 0.025), new THREE.MeshStandardMaterial({ color: 0x1e293b })), 0.08, -0.54, 0.08);
    ph.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.12), new THREE.MeshBasicMaterial({ color: 0x93c5fd })), 0, 0, -0.014));
    flashMesh = at(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })), 0, 0.05, 0.04); ph.add(flashMesh); rArm.add(ph);
  } else if (look.prop === 'cup') {
    const cup = at(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.044, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc })), 0.06, -0.54, 0.06);
    cup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), new THREE.MeshStandardMaterial({ color: 0xd97706 })), 0, 0.07, 0)); rArm.add(cup);
  }

  const headPivot = new THREE.Group(); headPivot.position.set(0, 1.62, 0);
  headPivot.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 10), skin), 0, 0.02, 0));
  const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 20), skin), 0, 0.22, 0); head.castShadow = true; headPivot.add(head);
  [-0.078, 0.078].forEach(ex => { const e = at(new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1a120e })), ex, 0.22, 0.215); e.scale.set(0.9, 1.15, 0.6); headPivot.add(e); headPivot.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })), ex + 0.009, 0.232, 0.232)); const bl = at(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf2948d })), ex * 1.45, 0.17, 0.205); bl.scale.set(1.2, 0.6, 0.3); headPivot.add(bl); });
  const smile = at(new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 8, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0x9b3e36 })), 0, 0.15, 0.22); smile.rotation.z = Math.PI; headPivot.add(smile);
  const hair = buildFullHair(look.hair || 0x261c18, look.hairStyle || 'bob'); hair.position.y = -1.62; headPivot.add(hair);
  if (look.chefHat) headPivot.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.26, 12), new THREE.MeshStandardMaterial({ color: 0xfafaf9 })), 0, 0.48, 0));
  g.add(headPivot);

  g.userData.limbs = { lLeg, rLeg, lArm, rArm, headPivot, flashMesh };
  return g;
}

function createTargetBeacon(x, y, z, col = 0xffe066) {
  const b = at(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.36, 7.5, 12, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })), x, y + 3.8, z);
  worldGroup.add(b); return b;
}

function createNPC(look, spot, pos, rot = 0, npcIdx = 0) {
  const npcData = (spot.npcs && spot.npcs[npcIdx]) || spot.npcs[0];
  const fullLook = Object.assign({ coat: true, scarf: 0xf4a261, hairStyle: npcIdx % 2 === 0 ? 'bob' : 'short' }, look);
  const g = createDetailedPerson(fullLook);
  g.position.copy(pos); g.rotation.y = rot; worldGroup.add(g);
  const m = at(createMarker(0x38bdf8), pos.x, pos.y + 2.55, pos.z); worldGroup.add(m);
  const beacon = createTargetBeacon(pos.x, pos.y, pos.z, 0x38bdf8);
  registerNameplate(g, npcData.badge, npcData.name, false, 2.38);
  interactables.push({ id: `npc_${npcIdx}`, type: 'npc', npcIdx, label: npcData.name, btn: `💬 ${npcData.name} (${npcData.topic}) [E]`, pos: pos.clone(), radius: 3.1, marker: m, beacon, mesh: g });
  return g;
}

function createShopkeeper(look, x, y, z, rotY = 0) {
  const sk = createDetailedPerson(Object.assign({ shirt: 0x334155, pants: 0x1e293b, apron: 0xfef3c7, chefHat: true, coat: false, hair: 0x261c18, hairStyle: 'short' }, look));
  sk.position.set(x, y, z); sk.rotation.y = rotY; worldGroup.add(sk);
  shopkeepers.push({ mesh: sk, ph: shopkeepers.length * 1.4 });
  return sk;
}

function createBench(x, y, z, rotY = 0, woodCol = 0x7c5338) {
  const b = new THREE.Group(), wm = new THREE.MeshStandardMaterial({ color: woodCol, roughness: 0.8 }), im = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 });
  b.add(createContactShadow(1.1, 0.32));
  b.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.62), wm), 0, 0.52, 0));
  b.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.5, 0.1), wm), 0, 0.86, -0.26));
  [-0.85, 0.85].forEach(lx => b.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.55), im), lx, 0.26, 0)));
  b.position.set(x, y, z); b.rotation.y = rotY; worldGroup.add(b); return b;
}

// 🎯 미완료 NPC/미션/소원 빠른 카메라 안내 & 2회 클릭 이동
function guideToNextTarget(type = 'npc') {
  if (inGlobe || inChat || !currentSpot || !playerGroup) return;
  const p = State.spots[currentSpot.id];
  const isPending = (it) => {
    if (it.type !== type) return false;
    if (type === 'npc') return !p.talkedNpcs.includes(it.npcIdx);
    if (type === 'mission') return !p.mission;
    if (type === 'wish') return !p.wished;
    return false;
  };
  const candidates = interactables.filter(isPending);
  if (!candidates.length) {
    const doneMsg = type === 'npc' ? '🎉 이 도시의 현지인 3명을 모두 만났어요!' : (type === 'mission' ? '🎉 이 도시 미션을 이미 완료했어요!' : '✨ 이 도시의 소원을 이미 빌었어요!');
    showToast(doneMsg);
    playSfx('good');
    return;
  }

  candidates.sort((a, b) => Math.hypot(a.pos.x - playerPos.x, a.pos.z - playerPos.z) - Math.hypot(b.pos.x - playerPos.x, b.pos.z - playerPos.z));
  const target = candidates[0];
  const dist = Math.hypot(target.pos.x - playerPos.x, target.pos.z - playerPos.z);
  const now = Date.now();
  const key = `${currentSpot.id}_${target.id}`;
  const isSecondTap = (lastGuideKey === key && now - lastGuideAt < 4500 && dist > 3.6);

  if (isSecondTap) {
    const hFn = PLACE_HEIGHT[currentSpot.id] || (() => 0.2);
    const bFn = PLACE_BOUNDS[currentSpot.id] || (() => true);
    const ang = Math.atan2(playerPos.x - target.pos.x, playerPos.z - target.pos.z);
    let nx = target.pos.x + Math.sin(ang) * 2.2;
    let nz = target.pos.z + Math.cos(ang) * 2.2;
    if (!bFn(nx, nz)) { nx = target.pos.x; nz = target.pos.z + 1.8; }
    if (!bFn(nx, nz)) { nx = target.pos.x; nz = target.pos.z; }
    playerPos.set(nx, hFn(nx, nz), nz);
    velY = 0; isGrounded = true;
    playerYaw = Math.atan2(target.pos.x - nx, target.pos.z - nz);
    camYawTarget = Math.atan2(-(target.pos.x - nx), -(target.pos.z - nz));
    playSfx('good');
    showToast(`✨ ${target.label || (type === 'mission' ? '미션 위치' : '소원 장소')} 근처로 안내했어요!`);
    lastGuideKey = ''; lastGuideAt = 0;
  } else {
    const dx = target.pos.x - playerPos.x, dz = target.pos.z - playerPos.z;
    camYawTarget = Math.atan2(-dx, -dz);
    playerYaw = Math.atan2(dx, dz);
    guideTargetId = target.id;
    guidePulseTimer = 4.5;
    lastGuideKey = key; lastGuideAt = now;
    playSfx('select');
    const name = target.label || (type === 'mission' ? currentSpot.missionLabel : '2027 소원 장소');
    const hint = dist > 3.6 ? ' · 한 번 더 누르면 근처로 이동!' : '';
    showToast(`🧭 ${name} 방향 (${Math.round(dist)}m)${hint}`);
  }
}

const CROWD_PALETTES = {
  kr:[0x1c1e24,0x2b303a,0x8f2d21,0x45505e,0xe8ddc2,0x334155], us:[0x991b1b,0x15803d,0x1d4ed8,0xd97706,0x6b21a8,0x334155],
  pe:[0xc93b2b,0xe76f51,0x2a9d8f,0xe9c46a,0x6b21a8,0x1e3a5f], tw:[0xd97706,0x2d6a4f,0xe6d5b8,0xb53d28,0x334155,0x7c3aed],
  ch:[0x1d3557,0xd62828,0xf1faee,0x457b9d,0x6d597a,0x2a9d8f], fr:[0xb88652,0x7a1c28,0x1f2937,0x475569,0xd6c7b2,0x3b4252],
  gr:[0xfaf8f2,0x38bdf8,0xf472b6,0x1d4ed8,0xe9c46a,0x14b8a6], tr:[0xc25934,0x2a9d8f,0xe9c46a,0x6d2e46,0x264653,0xd97706],
  jp:[0x1e2d4f,0xc93b4b,0xf9a8d4,0x4a5568,0xd4a359,0x2d6a4f], id:[0xf27457,0x2a9d8f,0xfacc15,0x0ea5e9,0xec4899,0x84cc16]
};
const CROWD_LINES = {
  kr:['붕어빵 냄새 최고다 🐟','🎵 아리랑 뭉클해!','2027 해 뜬다! 📸','새해 복 많이 받으세요!'],
  us:['Neon on snow! ✨','5, 4, 3, 2, 1! 🎆','Broadway selfie 📸','Hot cocoa warms me up ☕'],
  pe:['안개 낀 마추픽추 신비로워 🌫️','¡Feliz Año 2027!','해시계 멋져 ☀️','운해 배경 셀카 📸'],
  tw:['숲 안개 몽환적이야 🌫️','산림열차 곧 출발한대 🚂','우롱차 향기 좋다 🍵','新年快樂 2027!'],
  ch:['함박눈 펑펑 온다 ❄️','치즈 퐁듀 냄새 대박 🧀','알펜글로우 핑크빛!','Frohes neues Jahr!'],
  fr:['비 오는 밤 파리 낭만적이야 🌧️','에펠탑 반짝인다 ✨','따뜻한 크루아상 ☕','Bonne Année 2027!'],
  gr:['하얀 벽돌과 파란 돔 💙','에게해 물 색깔 실화야? 🌊','파란 돔 셀카 📸','Καλή Χρονιά 2027!'],
  tr:['열기구 버너 점화 🔥','🎵 위스퀴다르 흥겹다!','하늘이 동화 같아 🎈','Mutlu Yıllar 2027!'],
  jp:['여우비 내리는 신사 운치있어 🌧️','오미쿠지 대길 뽑았다 🎋','후지산 멋져!','あけましておめでとう!'],
  id:['열대 소나기 시원해 🌦️','거울 연못에 하늘이 비쳐 🪷','꽃잎 등불 예쁘다 ✨','Selamat Tahun Baru!']
};

function spawnAutoFestiveCrowd(spot) {
  const pal = CROWD_PALETTES[spot.id] || CROWD_PALETTES.kr, lines = CROWD_LINES[spot.id] || CROWD_LINES.kr;
  const isWarm = ['gr', 'id', 'pe'].includes(spot.id);
  const hFn = PLACE_HEIGHT[spot.id] || (() => 0.2), bFn = PLACE_BOUNDS[spot.id] || (() => true), swimFn = PLACE_SWIM[spot.id] || (() => false);
  const cfg = PLACE_CROWD_CFG[spot.id] || {}, benches = cfg.benches || [], gazeTarget = cfg.gazeTarget || new THREE.Vector3(0, 14, -30);
  const hairCols = [0x1c1714, 0x3b2820, 0x6b4f3a, 0x261c18, 0x8c6239, 0x4a3228], skins = [0xf7cca9, 0xebb991, 0xd8a27a, 0xf2c29d];

  const pickPos = (seed) => {
    const sp = cfg.spots || []; if (sp.length && seed < sp.length) return sp[seed];
    for (let t = 0; t < 24; t++) { const rx = (Math.random() - 0.5) * 22, rz = -14 + Math.random() * 24; if (bFn(rx, rz) && !swimFn(rx, rz) && Math.hypot(rx - playerPos.x, rz - playerPos.z) > 2.6) return { x: rx, z: rz }; }
    return { x: (seed % 5 - 2) * 2.1, z: 5 + (seed % 3) * 1.6 };
  };
  const makeLook = (i, prop = null) => ({
    shirt: pal[i % pal.length], pants: isWarm ? [0x334155, 0x475569, 0x78716c][i % 3] : [0x1e2026, 0x292e3a, 0x3b332e][i % 3],
    hair: hairCols[i % hairCols.length], skin: skins[i % skins.length], hairStyle: ['bob', 'short', 'ponytail'][i % 3],
    coat: !isWarm && i % 3 !== 2, scarf: !isWarm && i % 2 === 0 ? pal[(i + 2) % pal.length] : null, prop
  });
  const attachBubble = (mesh, text) => {
    const b = document.createElement('div'); b.className = 'nameplate';
    b.style.cssText = 'font-size:9.5px;padding:2px 7px;background:rgba(255,250,235,0.9);';
    b.textContent = text; document.getElementById('nameplate-layer').appendChild(b);
    nameplates.push({ obj3d: mesh, el: b, yOffset: 2.38, isMe: false });
  };

  let idx = 0;
  benches.slice(0, 2).forEach((bn, bi) => {
    const by = hFn(bn.x, bn.z), pM = createDetailedPerson(makeLook(idx++, bi === 0 ? 'cup' : null)), off = bi % 2 === 0 ? -0.42 : 0.42;
    pM.position.set(bn.x + Math.cos(bn.rotY || 0) * off, by - 0.16, bn.z - Math.sin(bn.rotY || 0) * off); pM.rotation.y = bn.rotY || 0; worldGroup.add(pM);
    crowdAgents.push({ mesh: pM, mode: 'sit', baseY: pM.position.y, phase: idx * 1.1, speed: 1.0 + bi * 0.3 });
  });
  for (let pair = 0; pair < 2; pair++) {
    const c = pickPos(idx), by = hFn(c.x, c.z), ang = pair * 1.7 + 0.5;
    [-0.52, 0.52].forEach((side, si) => {
      const px = c.x + Math.cos(ang) * side, pz = c.z + Math.sin(ang) * side, pM = createDetailedPerson(makeLook(idx++, si === 0 && pair === 1 ? 'cup' : null));
      pM.position.set(px, by, pz); pM.rotation.y = Math.atan2(c.x - px, c.z - pz); worldGroup.add(pM);
      if (si === 0) attachBubble(pM, lines[pair % lines.length]);
      crowdAgents.push({ mesh: pM, mode: 'chat', baseY: by, phase: idx * 1.4, speed: 1.3 + si * 0.4 });
    });
  }
  ['stroll','selfie','cheer','drink','gaze','stroll','selfie','gaze','cheer','stroll','drink','gaze'].forEach((mode, mi) => {
    const pt = pickPos(idx), by = hFn(pt.x, pt.z), pM = createDetailedPerson(makeLook(idx++, mode === 'selfie' ? 'phone' : (mode === 'drink' ? 'cup' : null)));
    pM.position.set(pt.x, by, pt.z);
    pM.rotation.y = Math.atan2(gazeTarget.x - pt.x, gazeTarget.z - pt.z) + (mode === 'selfie' ? Math.PI * 0.85 : (Math.random() - 0.5) * 0.6);
    worldGroup.add(pM); if (mi === 1 || mi === 4 || mi === 8) attachBubble(pM, lines[(mi + 1) % lines.length]);
    crowdAgents.push({ mesh: pM, mode, baseX: pt.x, baseZ: pt.z, baseY: by, rx: 1.3 + (mi % 3) * 0.8, rz: 1.1 + ((mi + 1) % 3) * 0.75, dir: mi % 2 === 0 ? 1 : -1, phase: mi * 1.73 + Math.random() * 2, speed: 0.35 + (mi % 5) * 0.11, bFn, hFn, swimFn });
  });
}

// 5. 고유 수종 나무 · 프롭 · 파티클 · 3D 지구본
function createDiverseTree(species = 'korean_pine', seed = 1) {
  const r = (k) => { const s = Math.sin(seed * 91.7 + k * 47.3) * 43758.5453; return s - Math.floor(s); };
  const sc = 0.82 + r(1) * 0.52, leanX = (r(2) - 0.5) * 0.16, leanZ = (r(3) - 0.5) * 0.16, g = new THREE.Group();
  g.add(createContactShadow(1.1, 0.28));
  if (species === 'korean_pine') {
    const trM = new THREE.MeshStandardMaterial({ color: 0x6b4228, roughness: 0.95 });
    const tr1 = at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.8, 8), trM), 0, 0.9, 0); tr1.rotation.z = leanX * 1.8; g.add(tr1);
    const tr2 = at(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 1.5, 8), trM), -leanX * 1.2, 2.2, 0); tr2.rotation.z = -leanX * 1.2; g.add(tr2);
    const gr = [0x1f5c3a, 0x266b43, 0x1b4f32];
    [[0,3.2,0,1.45,0.65],[-0.8,2.6,0.3,1.0,0.5],[0.75,2.8,-0.25,1.05,0.52]].forEach(([x,y,z,rad,sy], i) => { const p = at(new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), new THREE.MeshStandardMaterial({ color: gr[(i + Math.floor(seed)) % 3], roughness: 0.9 })), x, y, z); p.scale.set(1.25, sy, 1.15); p.castShadow = true; g.add(p); });
  } else if (species === 'cypress') {
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 2.8, 9), new THREE.MeshStandardMaterial({ color: 0x543422 })), 0, 1.4, 0));
    const cols = [0x1b4332, 0x22543d, 0x2d6a4f];
    [[1.6,2.6,2.8],[1.3,2.5,4.3],[0.95,2.3,5.7],[0.6,1.9,6.9]].forEach(([rad,h,y], i) => { const c = at(new THREE.Mesh(new THREE.ConeGeometry(rad, h, 9), new THREE.MeshStandardMaterial({ color: cols[(i + Math.floor(seed)) % 3] })), 0, y, 0); c.castShadow = true; g.add(c); });
  } else if (species === 'alpine_fir') {
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0x4d3222 })), 0, 0.6, 0));
    [[1.45,2.1,1.7],[1.12,1.9,2.9],[0.76,1.6,4.0]].forEach(([rad,h,y], i) => { g.add(at(new THREE.Mesh(new THREE.ConeGeometry(rad, h, 8), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x1d4736 : 0x255742 })), 0, y, 0)); g.add(at(new THREE.Mesh(new THREE.ConeGeometry(rad * 0.78, h * 0.45, 8), new THREE.MeshStandardMaterial({ color: 0xf1f5f9 })), 0, y + h * 0.28, 0)); });
  } else if (species === 'sakura') {
    const pink = [0xf9a8d4, 0xfbcfe8, 0xf472b6][Math.floor(r(4) * 3)];
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 2.3, 8), new THREE.MeshStandardMaterial({ color: 0x4a352e })), 0, 1.15, 0));
    [[0,3.2,0,1.25],[-0.95,2.85,0.35,0.92],[0.95,2.95,-0.25,0.98],[0.15,3.4,0.7,0.82]].forEach(([x,y,z,rad]) => { const b = at(new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), new THREE.MeshStandardMaterial({ color: pink })), x, y, z); b.castShadow = true; g.add(b); });
  } else if (species === 'autumn_plane') {
    const col = [0xc28a3a, 0xa86c2c, 0xd4a34a][Math.floor(r(5) * 3)];
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 2.6, 8), new THREE.MeshStandardMaterial({ color: 0x6b5c4d })), 0, 1.3, 0));
    [[0,3.4,0,1.25],[-0.75,3.0,0.4,0.85],[0.8,3.1,-0.3,0.9]].forEach(([x,y,z,rad]) => g.add(at(new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), new THREE.MeshStandardMaterial({ color: col })), x, y, z)));
  } else if (species === 'bougainvillea') {
    const col = [0xe63980, 0xd946ef, 0xf43f5e][Math.floor(r(6) * 3)];
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.2, 6), new THREE.MeshStandardMaterial({ color: 0x5c4033 })), 0, 0.6, 0));
    [[0,1.4,0,0.85],[-0.55,1.2,0.3,0.6],[0.55,1.3,-0.2,0.65]].forEach(([x,y,z,rad]) => g.add(at(new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), new THREE.MeshStandardMaterial({ color: col })), x, y, z)));
  } else if (species === 'palm') {
    const bend = 0.08 + r(7) * 0.16, tr = at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 4.5, 8), new THREE.MeshStandardMaterial({ color: 0x7c583c })), 0, 2.25, 0); tr.rotation.z = bend; g.add(tr);
    const lm = new THREE.MeshStandardMaterial({ color: r(8) > 0.5 ? 0x2f7d3a : 0x3f9142, side: THREE.DoubleSide });
    for (let i = 0; i < 7; i++) { const a = (Math.PI * 2 / 7) * i + r(9), l = at(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 2.15), lm), -bend * 2.2 + Math.sin(a) * 0.9, 4.45, Math.cos(a) * 0.9); l.rotation.y = a; l.rotation.x = 0.44; g.add(l); }
  } else {
    const col = species === 'olive' ? 0x6b8e6b : 0x3b7a42;
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 2.0, 8), new THREE.MeshStandardMaterial({ color: 0x6b5344 })), 0, 1.0, 0));
    [[0,2.7,0,1.05],[-0.7,2.4,0.25,0.75],[0.7,2.5,-0.2,0.8]].forEach(([x,y,z,rad]) => g.add(at(new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), new THREE.MeshStandardMaterial({ color: col })), x, y, z)));
  }
  g.rotation.set(leanX, r(10) * Math.PI * 2, leanZ); g.scale.setScalar(sc); return g;
}

// 구버전 createPineTree 호환 래퍼
function createPineTree(snow = false, sc = 1) {
  const t = createDiverseTree(snow ? 'alpine_fir' : 'korean_pine', Math.round(sc * 17) + 3);
  t.scale.multiplyScalar(sc);
  return t;
}

function createSunriseSun(x, y, z, col = 0xffb74d) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(6.4, 22, 18), new THREE.MeshBasicMaterial({ color: col, fog: false })));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(9.0, 20, 16), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.24, fog: false })));
  at(g, x, y, z); worldGroup.add(g); ceremonyObjs.sun = g; return g;
}

function createAnimal(type) {
  const g = new THREE.Group(); g.add(createContactShadow(0.35, 0.3));
  if (type === 'alpaca') {
    const w = new THREE.MeshStandardMaterial({ color: 0xf5ebd6 });
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), w), 0, 0.72, 0));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.78, 10), w), 0, 1.18, 0.28));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), w), 0, 1.56, 0.34));
    [[-0.18,-0.2],[0.18,-0.2],[-0.18,0.2],[0.18,0.2]].forEach(([x,z]) => g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.6, 8), w), x, 0.3, z)));
  } else if (type === 'snowman') {
    const sm = new THREE.MeshStandardMaterial({ color: 0xf8fafc });
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 14), sm), 0, 0.55, 0));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), sm), 0, 1.25, 0));
    const nr = at(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0xf97316 })), 0, 1.25, 0.42); nr.rotation.x = Math.PI / 2; g.add(nr);
    const sc = at(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 16), new THREE.MeshStandardMaterial({ color: 0xd62828 })), 0, 0.96, 0); sc.rotation.x = Math.PI / 2; g.add(sc);
  } else if (type === 'seagull') {
    const wm = new THREE.MeshStandardMaterial({ color: 0xf8fafc });
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), wm), 0, 0.22, 0));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.16), wm), 0, 0.26, 0));
    const bk = at(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), new THREE.MeshStandardMaterial({ color: 0xf59e0b })), 0, 0.24, 0.22); bk.rotation.x = Math.PI / 2; g.add(bk);
  } else if (type === 'dog') {
    const fur = new THREE.MeshStandardMaterial({ color: 0xb87c4b, roughness: 0.8 });
    const white = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 });
    const b = at(new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), fur), 0, 0.28, 0); b.scale.set(0.85, 0.8, 1.38); g.add(b);
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), fur), 0, 0.48, 0.28));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), white), 0, 0.42, 0.44));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1a120e })), 0, 0.45, 0.51));
    [-0.17, 0.17].forEach(ex => {
      const ear = at(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.1), new THREE.MeshStandardMaterial({ color: 0x7c4d2b })), ex, 0.48, 0.26);
      ear.rotation.z = ex < 0 ? 0.35 : -0.35; g.add(ear);
    });
    const tail = at(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.28, 8), fur), 0, 0.4, -0.36); tail.rotation.x = -0.7; g.add(tail);
  } else {
    const m = new THREE.MeshStandardMaterial({ color: type === 'shiba' ? 0xd98a36 : 0xf4a261 });
    const b = at(new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), m), 0, 0.26, 0); b.scale.set(0.85, 0.8, 1.35); g.add(b);
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), m), 0, 0.44, 0.28));
    [-0.1, 0.1].forEach(ex => g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.13, 4), m), ex, 0.62, 0.26)));
  }
  return g;
}

function createMarker(col = 0xffe066) {
  const m = new THREE.Group(); m.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: col })));
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.024, 8, 20), new THREE.MeshBasicMaterial({ color: 0xfff8dc })); r.rotation.x = Math.PI / 2; m.add(r); return m;
}
function registerNameplate(obj3d, badge, name, isMe = false, yOffset = 2.45) {
  const el = document.createElement('div'); el.className = 'nameplate' + (isMe ? ' me-plate' : '');
  el.innerHTML = `<span class="np-badge">${badge}</span><span>${name}</span>`;
  document.getElementById('nameplate-layer').appendChild(el);
  nameplates.push({ obj3d, el, yOffset, isMe });
}
function addSpotInteractable(cfg) {
  const col = cfg.markerCol || (cfg.type === 'wish' ? 0xffe066 : 0xff8fab);
  const m = at(createMarker(col), cfg.pos.x, cfg.pos.y + (cfg.markerY || 1.7), cfg.pos.z); worldGroup.add(m);
  const beacon = createTargetBeacon(cfg.pos.x, cfg.pos.y, cfg.pos.z, col);
  interactables.push(Object.assign(cfg, { marker: m, beacon }));
}
function spawnConfettiBurst(ox = 0, oy = 2.4, oz = 0, count = 60) {
  const cols = [0xffe066, 0xff595e, 0x1982c4, 0x8ac926, 0xc084fc, 0xff924c];
  for (let i = 0; i < count; i++) {
    const m = at(new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.14), new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide })), ox, oy, oz);
    worldGroup.add(m); const a = Math.random() * Math.PI * 2, sp = 0.06 + Math.random() * 0.17;
    confettiParticles.push({ m, vx: Math.cos(a) * sp, vy: 0.15 + Math.random() * 0.22, vz: Math.sin(a) * sp, rv: (Math.random() - 0.5) * 0.3, life: 2.8 });
  }
}
function spawnSkyFireworks(ox = 0, oy = 15, oz = -24) {
  const cols = [0xffe066, 0xff6b6b, 0x56cfe1, 0xc084fc, 0x86efac, 0xf4a261];
  for (let b = 0; b < 3; b++) {
    const col = cols[Math.floor(Math.random() * cols.length)], cx = ox + (Math.random() - 0.5) * 14, cy = oy + Math.random() * 6, cz = oz + (Math.random() - 0.5) * 6;
    for (let i = 0; i < 24; i++) {
      const m = at(new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), new THREE.MeshBasicMaterial({ color: col })), cx, cy, cz);
      const a = Math.random() * Math.PI * 2, el = (Math.random() - 0.5) * Math.PI, sp = 0.12 + Math.random() * 0.2;
      worldGroup.add(m); fwParticles.push({ m, vx: Math.cos(a) * Math.cos(el) * sp, vy: Math.sin(el) * sp + 0.08, vz: Math.sin(a) * Math.cos(el) * sp, life: 1.0 });
    }
  }
}
function triggerSpotCeremony3D() {
  spawnSkyFireworks(playerPos.x, playerPos.y + 8, playerPos.z - 14);
  spawnConfettiBurst(playerPos.x, playerPos.y + 2.5, playerPos.z - 1.5, 45);
  if (ceremonyObjs.sun) ceremonyObjs.sunRising = true;
  if (ceremonyObjs.skyLantern) ceremonyObjs.lanternRising = true;
  if (ceremonyObjs.candles) ceremonyObjs.candles.forEach(c => { c.visible = true; });
  if (ceremonyObjs.bell) ceremonyObjs.bellSwing = 3.5;
  triggerFlash();
}

// 2048x1024 정밀 3D 지구본
function latLonToVec3(lat, lon, r) { const phi = (90 - lat) * Math.PI / 180, theta = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)); }
function drawPolyLL(ctx, pts, fill, stroke) { ctx.beginPath(); pts.forEach(([lat, lon], i) => { const x = ((lon + 180) / 360) * 2048, y = ((90 - lat) / 180) * 1024; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); } }
function buildGlobe3D() {
  globeGroup = new THREE.Group(); scene.add(globeGroup);
  const sg = new THREE.BufferGeometry(), sp = new Float32Array(550 * 3);
  for (let i = 0; i < 550; i++) { sp[i * 3] = (Math.random() - 0.5) * 95; sp[i * 3 + 1] = (Math.random() - 0.5) * 65; sp[i * 3 + 2] = -10 - Math.random() * 55; }
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  globeGroup.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xfff3c4, size: 0.14 })));
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const ctx = c.getContext('2d');
  const ocean = ctx.createLinearGradient(0, 0, 0, 1024); ocean.addColorStop(0, '#0a223d'); ocean.addColorStop(0.5, '#124670'); ocean.addColorStop(1, '#0a223d');
  ctx.fillStyle = ocean; ctx.fillRect(0, 0, 2048, 1024);
  ctx.strokeStyle = 'rgba(255,224,130,0.14)'; ctx.lineWidth = 1.5;
  for (let x = 0; x < 2048; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke(); }
  for (let y = 0; y < 1024; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(2048, y); ctx.stroke(); }
  const edge = 'rgba(255,236,179,0.45)';
  drawPolyLL(ctx, [[70,-165],[72,-140],[69,-95],[62,-78],[55,-60],[44,-66],[38,-74],[25,-81],[30,-94],[18,-96],[10,-83],[14,-88],[20,-105],[32,-117],[49,-124],[58,-136],[60,-162]], '#3a7d58', edge);
  drawPolyLL(ctx, [[82,-35],[76,-18],[64,-38],[60,-46],[72,-56],[80,-62]], '#dde8f0', edge);
  drawPolyLL(ctx, [[12,-72],[10,-62],[2,-50],[-10,-36],[-23,-43],[-35,-54],[-54,-68],[-44,-75],[-18,-71],[-4,-81]], '#438956', edge);
  drawPolyLL(ctx, [[71,28],[62,32],[52,24],[45,28],[40,26],[37,22],[41,14],[43,6],[37,-9],[43,-9],[49,-4],[53,5],[58,10],[68,14]], '#4d8a60', edge);
  drawPolyLL(ctx, [[37,-6],[36,10],[32,32],[12,44],[0,42],[-16,40],[-34,26],[-34,18],[-18,12],[4,9],[6,-8],[15,-17],[28,-12]], '#6d8a4b', edge);
  drawPolyLL(ctx, [[68,32],[74,80],[72,135],[66,174],[58,158],[52,140],[42,131],[39,122],[31,122],[22,114],[10,106],[1,103],[12,98],[22,88],[8,77],[22,68],[25,58],[14,48],[26,35],[36,36],[41,28],[52,36]], '#3f7c58', edge);
  drawPolyLL(ctx, [[41,125],[40,129],[35,129],[35,126],[38,125]], '#58a368', edge);
  drawPolyLL(ctx, [[44,142],[40,141],[35,140],[33,130],[36,136]], '#58a368', edge);
  drawPolyLL(ctx, [[25.3,121.6],[22.0,120.8],[23.5,120.1]], '#ffd166', edge);
  drawPolyLL(ctx, [[-6,106],[-8,116],[-8,120],[-5,112]], '#58a368', edge);
  drawPolyLL(ctx, [[-12,132],[-16,146],[-28,153],[-38,145],[-34,116],[-22,114]], '#8c7e4f', edge);
  drawPolyLL(ctx, [[-72,-180],[-72,180],[-90,180],[-90,-180]], '#e8f1f8', null);
  ctx.fillStyle = 'rgba(255,224,130,0.85)';
  [[37.5,127],[40.7,-74],[48.8,2.3],[35.6,139.7],[25,121.5],[51.5,-0.1],[34,-118],[-34,-58],[1.3,103.8],[-33.8,151.2]].forEach(([lat, lon]) => { ctx.beginPath(); ctx.arc(((lon + 180) / 360) * 2048, ((90 - lat) / 180) * 1024, 4.5, 0, 7); ctx.fill(); });
  earthMesh = new THREE.Mesh(new THREE.SphereGeometry(3.25, 42, 36), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), roughness: 0.55, metalness: 0.1 }));
  globeGroup.add(earthMesh);
  globeGroup.add(new THREE.Mesh(new THREE.SphereGeometry(3.48, 28, 24), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.15, side: THREE.BackSide })));
  WORLD_SPOTS.forEach(s => { const pos = latLonToVec3(s.lat, s.lon, 3.33); earthMesh.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffe066 })), pos.x, pos.y, pos.z)); earthMesh.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff6b6b, transparent: true, opacity: 0.35 })), pos.x, pos.y, pos.z)); });
  focusGlobeOn(WORLD_SPOTS[0]);
}
function focusGlobeOn(spot) { const theta = (spot.lon + 180) * Math.PI / 180; globeTargetYaw = Math.PI / 2 - theta; globeTargetPitch = Math.max(-0.6, Math.min(0.6, spot.lat * Math.PI / 180 * 0.72)); globeHoldTimer = 4.5; }

// 6. 코어 실행 · 진입 · 입력 · 애니메이션
function initCore3D() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 260);
  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(window.innerWidth, window.innerHeight); renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.14;
  document.getElementById('stage').appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e1b2e, 0.78));
  scene.add(at(new THREE.DirectionalLight(0xffe6ba, 1.32), 12, 16, 16));
  worldGroup = new THREE.Group(); worldGroup.visible = false; scene.add(worldGroup);
  buildGlobe3D(); setupInput(renderer.domElement);
  window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); if (inChat) setMobileChatCam(true); });
  animate();
}

function showGlobe3D() {
  inGlobe = true; globeGroup.visible = true; worldGroup.visible = false;
  if (playerGroup) playerGroup.visible = false;
  scene.fog = null;
  document.getElementById('nameplate-layer').innerHTML = '';
  camera.clearViewOffset();
}

function enterSpot3D(spot) {
  inGlobe = false; globeGroup.visible = false; worldGroup.visible = true;

  // 이전 도시 GPU 메모리 안전 해제
  disposeObject3D(worldGroup);
  while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
  if (playerGroup) { disposeObject3D(playerGroup); scene.remove(playerGroup); playerGroup = null; }

  document.getElementById('nameplate-layer').innerHTML = '';
  nameplates = []; interactables = []; fwParticles = []; confettiParticles = []; rippleRings = []; mistLayers = [];
  snowPoints = null; rainPoints = null; ceremonyObjs = {}; crowdAgents = []; shopkeepers = []; window.PLACE_ANIMS = [];
  nearTarget = null; camYawTarget = null; guideTargetId = null; guidePulseTimer = 0; lastGuideKey = ''; lastGuideAt = 0;
  velY = 0; isGrounded = true;

  if (PLACE_BUILDERS[spot.id]) PLACE_BUILDERS[spot.id](spot);
  spawnAutoFestiveCrowd(spot);

  playerGroup = buildJessyForSpot(spot.id);
  playerGroup.position.copy(playerPos); playerGroup.rotation.y = playerYaw;
  scene.add(playerGroup);
  registerNameplate(playerGroup, '나', State.nick, true, 2.5);
}

function setMobileChatCam(on) {
  if (!camera) return;
  if (on && window.innerWidth <= 760) camera.setViewOffset(window.innerWidth, window.innerHeight, 0, Math.round(window.innerHeight * 0.22), window.innerWidth, window.innerHeight);
  else camera.clearViewOffset();
}
function toggleSprint() { isSprinting = !isSprinting; document.getElementById('sprint-btn').classList.toggle('active', isSprinting); }
function triggerJump() { if (inGlobe || inChat || !isGrounded) return; velY = 6.6; isGrounded = false; playSfx('jump'); }

function triggerInteract() {
  if (!nearTarget || inChat || inGlobe) return;
  if (nearTarget.type === 'npc') openChatWithLocal(nearTarget.npcIdx || 0);
  else if (nearTarget.type === 'wish') openWishModal();
  else if (nearTarget.type === 'mission') {
    const p = State.spots[currentSpot.id], isNew = !p.mission; p.mission = true;
    playSfx('good'); triggerFlash();
    const customMsg = typeof nearTarget.onMission === 'function' ? nearTarget.onMission() : null;
    if (isNew) addScore(100, `${currentSpot.name} 미션 완료!`);
    showToast(`🎉 ${customMsg || nearTarget.doneMsg || currentSpot.missionLabel + ' 완료!'}`);
    updateHud();
  }
}

function setupInput(dom) {
  window.addEventListener('keydown', e => {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    keys[e.code] = true;
    if (e.code === 'KeyE' && !inGlobe && !inChat && nearTarget) triggerInteract();
    if (e.code === 'Space' && !inGlobe && !inChat) { e.preventDefault(); triggerJump(); }
    if (e.code === 'Escape') { closeChat(); closeWishModal(); closeCapsuleModal(); closeAiModal(); closeVocabModal(); closePostcardModal(); }
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  let drag = false, lx = 0, ly = 0;
  dom.addEventListener('mousedown', e => { drag = true; lx = e.clientX; ly = e.clientY; });
  window.addEventListener('mouseup', () => { drag = false; });
  window.addEventListener('mousemove', e => {
    if (!drag || inChat) return;
    if (inGlobe) { globeHoldTimer = 3.0; globeTargetYaw += (e.clientX - lx) * 0.008; globeTargetPitch = Math.max(-0.8, Math.min(0.8, globeTargetPitch + (e.clientY - ly) * 0.006)); }
    else { camYawTarget = null; camYaw -= (e.clientX - lx) * 0.007; }
    lx = e.clientX; ly = e.clientY;
  });
  dom.addEventListener('wheel', e => { if (!inGlobe && !inChat) camDist = Math.max(3.6, Math.min(13, camDist + e.deltaY * 0.004)); }, { passive: true });

  let cTid = null, ltx = 0;
  dom.addEventListener('touchstart', e => { if (inChat) return; for (const t of e.changedTouches) if (cTid === null) { cTid = t.identifier; ltx = t.clientX; } }, { passive: true });
  dom.addEventListener('touchmove', e => { if (inChat) return; for (const t of e.changedTouches) if (t.identifier === cTid) { if (inGlobe) { globeHoldTimer = 3.0; globeTargetYaw += (t.clientX - ltx) * 0.01; } else { camYawTarget = null; camYaw -= (t.clientX - ltx) * 0.009; } ltx = t.clientX; } }, { passive: true });
  dom.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === cTid) cTid = null; });

  const jz = document.getElementById('joy-zone'), jk = document.getElementById('joy-knob');
  let jTid = null, jM = false, maxR = 35;
  const upd = (cx, cy) => { const r = jz.getBoundingClientRect(); let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2), d = Math.hypot(dx, dy); if (d > maxR) { dx = dx / d * maxR; dy = dy / d * maxR; } jk.style.transform = `translate(${dx}px,${dy}px)`; joyVec.x = dx / maxR; joyVec.y = dy / maxR; };
  const rst = () => { jk.style.transform = 'translate(0,0)'; joyVec.x = 0; joyVec.y = 0; };
  jz.addEventListener('touchstart', e => { e.stopPropagation(); jTid = e.changedTouches[0].identifier; upd(e.changedTouches[0].clientX, e.changedTouches[0].clientY); }, { passive: true });
  jz.addEventListener('touchmove', e => { e.stopPropagation(); for (const t of e.changedTouches) if (t.identifier === jTid) upd(t.clientX, t.clientY); }, { passive: true });
  jz.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === jTid) { jTid = null; rst(); } });
  jz.addEventListener('mousedown', e => { e.stopPropagation(); jM = true; upd(e.clientX, e.clientY); });
  window.addEventListener('mousemove', e => { if (jM) upd(e.clientX, e.clientY); });
  window.addEventListener('mouseup', () => { if (jM) { jM = false; rst(); } });
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.getElapsedTime();

  if (inGlobe) {
    if (globeHoldTimer > 0) globeHoldTimer -= dt; else globeTargetYaw += dt * 0.07;
    globeYaw += (globeTargetYaw - globeYaw) * 0.07; globePitch += (globeTargetPitch - globePitch) * 0.07;
    earthMesh.rotation.y = globeYaw; earthMesh.rotation.x = globePitch;
    camera.position.lerp(new THREE.Vector3(0, 0.3, 8.8), 0.08); camera.lookAt(0, 0, 0);
    renderer.render(scene, camera); return;
  }

  PLACE_ANIMS.forEach(fn => fn(dt, t));

  shopkeepers.forEach(sk => {
    const lb = sk.mesh.userData.limbs; if (!lb) return;
    lb.rArm.rotation.x = -0.85 + Math.sin(t * 3.8 + sk.ph) * 0.35;
    lb.lArm.rotation.x = -0.5 + Math.cos(t * 3.2 + sk.ph) * 0.25;
    lb.headPivot.rotation.y = Math.sin(t * 1.4 + sk.ph) * 0.22;
  });

  crowdAgents.forEach(c => {
    const lb = c.mesh.userData.limbs; if (!lb) return;
    if (c.mode === 'stroll') {
      const a = t * c.speed * c.dir + c.phase, nx = c.baseX + Math.cos(a) * c.rx, nz = c.baseZ + Math.sin(a) * c.rz;
      if (c.bFn(nx, nz) && !c.swimFn(nx, nz)) { const dx = nx - c.mesh.position.x, dz = nz - c.mesh.position.z; c.mesh.position.set(nx, c.hFn(nx, nz) + Math.abs(Math.sin(t * 7 + c.phase)) * 0.03, nz); if (Math.hypot(dx, dz) > 0.001) c.mesh.rotation.y = Math.atan2(dx, dz); }
      const sw = Math.sin(t * 6.5 + c.phase) * 0.45; lb.lLeg.rotation.x = sw; lb.rLeg.rotation.x = -sw; lb.lArm.rotation.x = -sw * 0.65; lb.rArm.rotation.x = sw * 0.65;
    } else if (c.mode === 'chat') { lb.headPivot.rotation.x = Math.sin(t * 2.8 * c.speed + c.phase) * 0.14; lb.headPivot.rotation.y = Math.sin(t * 1.4 + c.phase) * 0.18; lb.lArm.rotation.x = -0.55 + Math.sin(t * 3.6 + c.phase) * 0.25; lb.rArm.rotation.x = -0.4 + Math.cos(t * 3.2 + c.phase) * 0.25; }
    else if (c.mode === 'selfie') { lb.rArm.rotation.x = -1.65 + Math.sin(t * 1.2 + c.phase) * 0.12; lb.rArm.rotation.z = -0.25; lb.lArm.rotation.x = -0.9; lb.lArm.rotation.z = 0.55; lb.headPivot.rotation.z = Math.sin(t * 1.5 + c.phase) * 0.14; if (lb.flashMesh) lb.flashMesh.material.opacity = ((t + c.phase) % 4.5 < 0.12) ? 0.95 : 0; }
    else if (c.mode === 'cheer') { const hop = Math.max(0, Math.sin(t * 3.8 + c.phase)); c.mesh.position.y = c.baseY + hop * hop * 0.28; lb.lArm.rotation.x = -2.45 + Math.sin(t * 6 + c.phase) * 0.25; lb.rArm.rotation.x = -2.45 - Math.sin(t * 6 + c.phase) * 0.25; }
    else if (c.mode === 'sit') { lb.lLeg.rotation.x = -1.35; lb.rLeg.rotation.x = -1.35; lb.rArm.rotation.x = -0.75 + Math.sin(t * 1.5 + c.phase) * 0.12; lb.headPivot.rotation.y = Math.sin(t * 0.9 + c.phase) * 0.25; }
    else if (c.mode === 'drink') { const sip = Math.max(0, Math.sin(t * 1.1 + c.phase)); lb.rArm.rotation.x = -0.6 - sip * 0.85; lb.headPivot.rotation.x = -sip * 0.14; }
    else if (c.mode === 'gaze') { lb.headPivot.rotation.x = -0.35 + Math.sin(t * 0.8 + c.phase) * 0.08; lb.headPivot.rotation.y = Math.sin(t * 0.65 + c.phase) * 0.35; }
  });

  if (ceremonyObjs.sunRising && ceremonyObjs.sun && ceremonyObjs.sun.position.y < 16) ceremonyObjs.sun.position.y += dt * 2.2;
  if (ceremonyObjs.lanternRising && ceremonyObjs.skyLantern) { ceremonyObjs.skyLantern.position.y += dt * 2.5; ceremonyObjs.skyLantern.rotation.y += dt; }
  if (ceremonyObjs.bell && ceremonyObjs.bellSwing > 0) { ceremonyObjs.bellSwing -= dt; ceremonyObjs.bell.rotation.z = Math.sin(t * 10) * 0.35 * ceremonyObjs.bellSwing; }

  if (snowPoints) {
    const sp = snowPoints.geometry.attributes.position;
    for (let i = 0; i < sp.count; i++) { let y = sp.getY(i) - dt * 2.3; if (y < 0) y = 22; sp.setY(i, y); sp.setX(i, sp.getX(i) + Math.sin(t + i) * 0.008); }
    sp.needsUpdate = true;
  }
  if (rainPoints) {
    const rp = rainPoints.geometry.attributes.position;
    for (let i = 0; i < rp.count; i += 2) {
      let y1 = rp.getY(i) - dt * 24;
      if (y1 < 0) y1 = 22;
      const x1 = rp.getX(i), z1 = rp.getZ(i);
      rp.setY(i, y1); rp.setXYZ(i + 1, x1 - 0.14, y1 - 0.72, z1);
    }
    rp.needsUpdate = true;
  }
  rippleRings.forEach(r => {
    r.phase = (r.phase + dt * 0.9) % 1;
    const sc = 0.35 + r.phase * 2.4;
    r.mesh.scale.setScalar(sc);
    r.mesh.material.opacity = (1 - r.phase) * 0.55;
  });
  mistLayers.forEach(m => { m.mesh.position.x = m.bx + Math.sin(t * m.spd + m.ph) * 2.2; });

  for (let i = fwParticles.length - 1; i >= 0; i--) { const f = fwParticles[i]; f.m.position.x += f.vx; f.m.position.y += f.vy; f.m.position.z += f.vz; f.vy -= 0.005; f.life -= dt * 0.65; f.m.scale.setScalar(Math.max(0.01, f.life)); if (f.life <= 0) { worldGroup.remove(f.m); disposeObject3D(f.m); fwParticles.splice(i, 1); } }
  for (let i = confettiParticles.length - 1; i >= 0; i--) { const c = confettiParticles[i]; c.m.position.x += c.vx; c.m.position.y += c.vy; c.m.position.z += c.vz; c.vy -= 0.007; c.m.rotation.x += c.rv; c.m.rotation.y += c.rv * 1.3; c.life -= dt; if (c.life <= 0) { worldGroup.remove(c.m); disposeObject3D(c.m); confettiParticles.splice(i, 1); } }

  if (guidePulseTimer > 0) {
    guidePulseTimer -= dt;
    if (guidePulseTimer <= 0) guideTargetId = null;
  }

  interactables.forEach((it, i) => {
    const p = State.spots[currentSpot.id];
    const active = (it.type === 'npc' && !p.talkedNpcs.includes(it.npcIdx)) || (it.type === 'mission' && !p.mission) || (it.type === 'wish' && !p.wished);
    const isGuided = (guideTargetId === it.id && guidePulseTimer > 0 && active);
    if (it.marker) {
      it.marker.visible = active;
      it.marker.rotation.y = t * (isGuided ? 5.0 : 2.0) + i;
      it.marker.position.y = it.pos.y + (it.markerY || (it.type === 'npc' ? 2.55 : 1.7)) + Math.sin(t * (isGuided ? 7 : 3) + i) * 0.14;
      it.marker.scale.setScalar(isGuided ? 1.35 : 1.0);
    }
    if (it.beacon) {
      it.beacon.visible = active;
      if (isGuided) {
        it.beacon.material.opacity = 0.28 + Math.sin(t * 9) * 0.14;
        it.beacon.scale.set(1.8, 1.35, 1.8);
      } else {
        it.beacon.material.opacity = 0.16;
        it.beacon.scale.set(1, 1, 1);
      }
    }
  });

  let moving = false;
  if (!inChat && playerGroup) {
    let ix = joyVec.x, iz = joyVec.y;
    if (keys['KeyW'] || keys['ArrowUp']) iz -= 1; if (keys['KeyS'] || keys['ArrowDown']) iz += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1; if (keys['KeyD'] || keys['ArrowRight']) ix += 1;
    const sprinting = isSprinting || keys['ShiftLeft'] || keys['ShiftRight'], sp = sprinting ? 9.4 : 5.8, len = Math.hypot(ix, iz);
    if (len > 0.08) {
      moving = true; ix /= Math.max(1, len); iz /= Math.max(1, len);
      const sY = Math.sin(camYaw), cY = Math.cos(camYaw), mx = (ix * cY + iz * sY) * sp * dt, mz = (-ix * sY + iz * cY) * sp * dt;
      const wb = PLACE_BOUNDS[currentSpot.id] || ((x, z) => Math.abs(x) < 14 && z > -22 && z < 14);
      if (wb(playerPos.x + mx, playerPos.z)) playerPos.x += mx;
      if (wb(playerPos.x, playerPos.z + mz)) playerPos.z += mz;
      let diff = Math.atan2(mx, mz) - playerYaw; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
      playerYaw += diff * 0.2; walkCycle += dt * (sprinting ? 17 : 11);
    }

    const hFn = PLACE_HEIGHT[currentSpot.id] || (() => 0.2), swimFn = PLACE_SWIM[currentSpot.id];
    const swimming = swimFn ? swimFn(playerPos.x, playerPos.z) : false, gy = hFn(playerPos.x, playerPos.z);
    if (swimming) { playerPos.y += (gy - 0.55 + Math.sin(t * 4) * 0.08 - playerPos.y) * 0.2; isGrounded = true; velY = 0; }
    else if (!isGrounded || playerPos.y > gy + 0.05) { velY -= 17.5 * dt; playerPos.y += velY * dt; if (playerPos.y <= gy) { playerPos.y = gy; velY = 0; isGrounded = true; } }
    else playerPos.y += (gy - playerPos.y) * 0.32;

    playerGroup.position.copy(playerPos); playerGroup.rotation.y = playerYaw;
    if (moving || swimming) { const sw = Math.sin(walkCycle + (swimming ? t * 4 : 0)) * (sprinting ? 0.8 : 0.55); leftLeg.rotation.x = sw; rightLeg.rotation.x = -sw; leftArm.rotation.x = swimming ? -1.4 + sw * 0.5 : -sw * 0.65; rightArm.rotation.x = swimming ? -1.4 - sw * 0.5 : sw * 0.65; }
    else { leftLeg.rotation.x *= 0.82; rightLeg.rotation.x *= 0.82; leftArm.rotation.x *= 0.82; rightArm.rotation.x *= 0.82; }

    let best = null, bd = Infinity;
    interactables.forEach(it => { const d = Math.hypot(playerPos.x - it.pos.x, playerPos.z - it.pos.z); if (d < (it.radius || 3.0) && d < bd) { best = it; bd = d; } });
    nearTarget = best;
    const ab = document.getElementById('action-btn');
    if (nearTarget) { ab.textContent = nearTarget.btn; ab.classList.add('visible'); } else ab.classList.remove('visible');
  }

  if (inChat) {
    camYawTarget = null;
    const npc = interactables.find(x => x.type === 'npc' && x.npcIdx === currentNpcIdx) || interactables.find(x => x.type === 'npc');
    if (npc) {
      const dx = npc.pos.x - playerPos.x, dz = npc.pos.z - playerPos.z;
      playerGroup.rotation.y = Math.atan2(dx, dz);
      if (npc.mesh) { let nd = Math.atan2(-dx, -dz) - npc.mesh.rotation.y; while (nd > Math.PI) nd -= Math.PI * 2; while (nd < -Math.PI) nd += Math.PI * 2; npc.mesh.rotation.y += nd * 0.15; }
      const mx = (playerPos.x + npc.pos.x) * 0.5, mz = (playerPos.z + npc.pos.z) * 0.5, sa = Math.atan2(dz, dx) + 1.15;
      camera.position.lerp(new THREE.Vector3(mx + Math.cos(sa) * 4.2, playerPos.y + 2.0, mz + Math.sin(sa) * 4.2), 0.08);
      camera.lookAt(mx, playerPos.y + 1.45, mz);
    }
  } else {
    if (camYawTarget !== null) {
      let yd = camYawTarget - camYaw;
      while (yd > Math.PI) yd -= Math.PI * 2;
      while (yd < -Math.PI) yd += Math.PI * 2;
      camYaw += yd * 0.12;
      if (Math.abs(yd) < 0.015) camYawTarget = null;
    }
    camera.position.lerp(new THREE.Vector3(playerPos.x + Math.sin(camYaw) * camDist, playerPos.y + 2.8 + (camDist - 5) * 0.25, playerPos.z + Math.cos(camYaw) * camDist), 0.12);
    camera.lookAt(playerPos.x, playerPos.y + 1.5, playerPos.z);
  }

  const v = new THREE.Vector3();
  nameplates.forEach(np => {
    if (inChat && !np.isMe) { np.el.style.display = 'none'; return; }
    np.obj3d.getWorldPosition(v);
    if (v.distanceTo(camera.position) > 28) { np.el.style.display = 'none'; return; }
    v.y += np.yOffset; v.project(camera);
    if (v.z > 1) { np.el.style.display = 'none'; return; }
    np.el.style.display = 'flex';
    np.el.style.left = `${(v.x * 0.5 + 0.5) * window.innerWidth}px`;
    np.el.style.top = `${(-v.y * 0.5 + 0.5) * window.innerHeight}px`;
  });

  renderer.render(scene, camera);
}

window.addEventListener('DOMContentLoaded', initCore3D);
