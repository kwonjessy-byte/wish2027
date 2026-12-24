// =================================================
// core3d.js · 3D 회전 지구본 + 10벌 의상 제씨 + 고디테일 프롭/불꽃놀이/수영 + 조작
// =================================================
function at(o, x, y, z) { o.position.set(x, y, z); return o; }

window.PLACE_BUILDERS = {};
window.PLACE_HEIGHT = {};
window.PLACE_BOUNDS = {};
window.PLACE_SWIM = {};
window.PLACE_ANIMS = [];

let scene, camera, renderer, globeGroup, earthMesh, worldGroup, playerGroup;
let leftLeg, rightLeg, leftArm, rightArm, nameplates = [], interactables = [], nearTarget = null;
let fwParticles = [], snowPoints = null, ceremonyObjs = {};
let inGlobe = true, globeYaw = 0, globeTargetYaw = -2.25, globeTargetPitch = 0.45, globePitch = 0.3;

const keys = {}, joyVec = { x: 0, y: 0 };
let camYaw = 0, camDist = 6.6, playerPos = new THREE.Vector3(), playerYaw = Math.PI;
let isSprinting = false, velY = 0, isGrounded = true, walkCycle = 0;

// --- 텍스처 & 하늘 빌더 ---
function createSkyDome(stops) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 512;
  const ctx = c.getContext('2d'), g = ctx.createLinearGradient(0, 0, 0, 512);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 512);
  return new THREE.Mesh(new THREE.SphereGeometry(165, 24, 16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.BackSide, fog: false }));
}
function makeSignTex(t1, t2, bg, fg, w = 512, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = fg; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = fg; ctx.font = `bold ${Math.round(h * 0.24)}px sans-serif`; ctx.fillText(t1, w / 2, t2 ? h * 0.36 : h * 0.5);
  if (t2) { ctx.fillStyle = '#ffffff'; ctx.font = `bold ${Math.round(h * 0.16)}px sans-serif`; ctx.fillText(t2, w / 2, h * 0.68); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function makeTex(c1, c2, c3, rx, ry, mode = 'tile') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d'); ctx.fillStyle = c1; ctx.fillRect(0, 0, 256, 256);
  if (mode === 'tile') {
    for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) { ctx.fillStyle = ((x + y) / 32) % 2 ? c1 : c2; ctx.fillRect(x + 1, y + 1, 30, 30); }
  } else if (mode === 'snow' || mode === 'sand' || mode === 'grass') {
    for (let i = 0; i < 1400; i++) { ctx.fillStyle = i % 2 ? c2 : c3; ctx.fillRect(Math.random() * 256, Math.random() * 256, mode === 'grass' ? 3 : 4, mode === 'grass' ? 7 : 3); }
  } else if (mode === 'brick') {
    ctx.strokeStyle = c3; ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 20) { ctx.fillStyle = y % 40 ? c1 : c2; ctx.fillRect(0, y, 256, 18); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}

// =================================================
// 👗 10개국 의상 변신 제씨 캐릭터
// =================================================
const OUTFIT_MAP = {
  kr: { top:'#18191c', bot:'#18191c', longCoat:true, scarf:'#d62828', hat:'beanie', hatCol:'#f8fafc', pat:'padded' },
  us: { top:'#1b5e3a', bot:'#2c4a75', hat:'earmuff', hatCol:'#f8fafc', pat:'ugly_xmas' },
  pe: { top:'#c93b2b', bot:'#2b2623', poncho:true, hat:'beanie', hatCol:'#e76f51', pat:'andes' },
  tw: { top:'#e6d5b8', bot:'#3a3430', scarf:'#c93b2b', hat:'bucket', hatCol:'#faf6ee', pat:'plain' },
  ch: { top:'#1d3557', bot:'#262930', scarf:'#f1faee', hat:'beanie', hatCol:'#e63946', pat:'nordic' },
  fr: { top:'#b88652', bot:'#1f1d1d', longCoat:true, scarf:'#8f2424', hat:'beret', hatCol:'#7a1c28', pat:'plain' },
  gr: { top:'#faf8f2', bot:'#faf8f2', dress:true, hat:'straw', hatCol:'#e9c46a', pat:'plain' },
  tr: { top:'#c25934', bot:'#3d2b24', poncho:true, hat:'none', pat:'boho' },
  jp: { top:'#1e2d4f', bot:'#c93b4b', longCoat:true, scarf:'#e63946', hat:'none', pat:'floral' },
  id: { top:'#f27457', bot:'#2a9d8f', dress:true, hat:'flower', hatCol:'#ffe066', pat:'batik' }
};

function makeOutfitTex(base, pat) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d'); ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
  if (pat === 'ugly_xmas') {
    ctx.fillStyle = '#c92a2a'; ctx.fillRect(0, 0, 256, 36); ctx.fillRect(0, 210, 256, 46);
    ctx.fillStyle = '#ffe066'; for (let x = 16; x < 256; x += 32) { ctx.beginPath(); ctx.arc(x, 18, 6, 0, 7); ctx.fill(); ctx.fillRect(x - 6, 224, 12, 12); }
    ctx.fillStyle = '#8c5a3c'; ctx.beginPath(); ctx.arc(128, 125, 34, 0, 7); ctx.fill();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(128, 134, 11, 0, 7); ctx.fill();
  } else if (pat === 'andes') {
    ['#e76f51','#f4a261','#e9c46a','#2a9d8f','#264653'].forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(0, i * 52, 256, 26); });
  } else if (pat === 'nordic') {
    ctx.fillStyle = '#e63946'; ctx.fillRect(0, 52, 256, 44);
    ctx.fillStyle = '#fff'; for (let x = 16; x < 256; x += 32) { ctx.fillRect(x - 2, 60, 4, 28); ctx.fillRect(x - 12, 72, 24, 4); }
  } else if (pat === 'padded') {
    ctx.strokeStyle = '#2d3138'; ctx.lineWidth = 4; for (let y = 32; y < 256; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  } else if (pat === 'floral' || pat === 'batik') {
    ctx.fillStyle = '#ffd166'; for (let i = 0; i < 24; i++) { ctx.beginPath(); ctx.arc((i*47)%240+8, (i*73)%240+8, 9, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ff6b6b'; for (let i = 0; i < 24; i++) { ctx.beginPath(); ctx.arc((i*47)%240+8, (i*73)%240+8, 4, 0, 7); ctx.fill(); }
  } else if (pat === 'boho') {
    ctx.fillStyle = '#e9c46a'; for (let y = 20; y < 256; y += 44) ctx.fillRect(0, y, 256, 10);
  }
  return new THREE.CanvasTexture(c);
}

function buildJessyForSpot(spotId) {
  const o = OUTFIT_MAP[spotId] || OUTFIT_MAP.kr, g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xf7cca9, roughness: 0.65 });
  const hair = new THREE.MeshStandardMaterial({ color: 0x261c18, roughness: 0.78 });
  const topMat = new THREE.MeshStandardMaterial({ map: makeOutfitTex(o.top, o.pat), roughness: 0.8 });
  const botMat = new THREE.MeshStandardMaterial({ color: o.bot, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: o.longCoat ? 0x241f1e : 0xf5f1e6, roughness: 0.6 });

  function makeLeg(x) {
    const p = new THREE.Group(); p.position.set(x, 0.92, 0);
    const l = at(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.062, 0.78, 14), o.dress ? skin : botMat), 0, -0.46, 0); l.castShadow = true; p.add(l);
    const sh = at(new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), shoeMat), 0, -0.84, 0.04); sh.scale.set(0.85, 0.65, 1.45); p.add(sh);
    return p;
  }
  rightLeg = makeLeg(-0.13); g.add(rightLeg); leftLeg = makeLeg(0.13); g.add(leftLeg);

  if (o.longCoat) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 1.15, 20), topMat), 0, 1.0, 0));
  else if (o.poncho) { g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 0.72, 20), topMat), 0, 1.24, 0)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.34, 16), botMat), 0, 0.86, 0)); }
  else if (o.dress) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 0.92, 20), topMat), 0, 1.06, 0));
  else { g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.56, 18), topMat), 0, 1.32, 0)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.32, 16), botMat), 0, 0.94, 0)); }

  function makeArm(s) {
    const p = new THREE.Group(); p.position.set(s * 0.27, 1.5, 0);
    const a = at(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.054, 0.52, 12), o.dress ? skin : topMat), s * 0.03, -0.26, 0); a.rotation.z = s * -0.14; p.add(a);
    p.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), skin), s * 0.06, -0.52, 0));
    return p;
  }
  rightArm = makeArm(-1); g.add(rightArm); leftArm = makeArm(1); g.add(leftArm);
  if (o.scarf) { const sc = at(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.056, 10, 20), new THREE.MeshStandardMaterial({ color: o.scarf })), 0, 1.59, 0); sc.rotation.x = Math.PI / 2; g.add(sc); }

  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 10), skin), 0, 1.64, 0));
  const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 24), skin), 0, 1.86, 0); head.castShadow = true; g.add(head);
  [-0.085, 0.085].forEach(ex => {
    const e = at(new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshBasicMaterial({ color: 0x1a120e })), ex, 1.86, 0.235); e.scale.set(0.9, 1.15, 0.6); g.add(e);
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })), ex + 0.01, 1.875, 0.254));
    const bl = at(new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf2948d })), ex * 1.45, 1.805, 0.22); bl.scale.set(1.2, 0.65, 0.3); g.add(bl);
  });
  const sm = at(new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 8, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0xb84c4c })), 0, 1.79, 0.238); sm.rotation.z = Math.PI; g.add(sm);
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.28, 0.45, 18, 1, false, Math.PI * 0.42, Math.PI * 1.16), hair), 0, 1.75, -0.02));
  [-0.2, 0.2].forEach(hx => g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.35, 10), hair), hx, 1.76, 0.08)));

  const hm = new THREE.MeshStandardMaterial({ color: o.hatCol || '#fff', roughness: 0.85 });
  if (o.hat === 'beanie') { g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hm), 0, 1.92, 0)); g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffffff })), 0, 2.22, 0)); }
  else if (o.hat === 'earmuff') { g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.02, 8, 20, Math.PI), hm), 0, 1.88, 0)); [-0.26, 0.26].forEach(ex => g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), hm), ex, 1.86, 0))); }
  else if (o.hat === 'beret') { const ber = at(new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), hm), 0.05, 2.08, -0.02); ber.scale.set(1.15, 0.48, 1.1); ber.rotation.z = -0.2; g.add(ber); }
  else if (o.hat === 'bucket' || o.hat === 'straw') { g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.16, 20), hm), 0, 2.04, 0)); const br = at(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.38, 0.09, 24, 1, true), hm), 0, 1.95, 0); br.material.side = THREE.DoubleSide; g.add(br); }
  else if (o.hat === 'flower') g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), hm), 0.22, 2.0, 0.08));
  return g;
}

// =================================================
// 🌲 공용 고디테일 3D 프롭 빌더 (일출태양·나무·계단·동물·NPC·불꽃놀이)
// =================================================
function createSunriseSun(x, y, z, col = 0xffb74d) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(6.2, 22, 18), new THREE.MeshBasicMaterial({ color: col, fog: false })));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(8.5, 20, 16), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.22, fog: false })));
  at(g, x, y, z); worldGroup.add(g); ceremonyObjs.sun = g; return g;
}
function createPineTree(snowy = false, sc = 1) {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0x5c3a21 })), 0, 0.6, 0));
  [[1.4, 2.0, 1.7], [1.1, 1.8, 2.9], [0.75, 1.5, 4.0]].forEach(([r, h, y]) => {
    const c = at(new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), new THREE.MeshStandardMaterial({ color: snowy ? 0x26543d : 0x2d6a4f, roughness: 0.9 })), 0, y, 0); c.castShadow = true; g.add(c);
    if (snowy) g.add(at(new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, h * 0.42, 10), new THREE.MeshStandardMaterial({ color: 0xf1f5f9 })), 0, y + h * 0.3, 0));
  });
  g.scale.setScalar(sc); return g;
}
function createLushTree(col = 0x3b7a42, sc = 1) {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0x5c3d2e })), 0, 1.2, 0));
  [[0,3.2,0,1.2],[-0.85,2.8,0.3,0.85],[0.85,2.9,-0.3,0.9],[0.2,3.0,0.8,0.8]].forEach(([x,y,z,r]) => { const l = at(new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })), x, y, z); l.castShadow = true; g.add(l); });
  g.scale.setScalar(sc); return g;
}
function createPalmTree() {
  const g = new THREE.Group(), tr = at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 4.4, 8), new THREE.MeshStandardMaterial({ color: 0x7c583c })), 0, 2.2, 0); tr.rotation.z = 0.08; g.add(tr);
  const lm = new THREE.MeshStandardMaterial({ color: 0x3b8744, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const a = (Math.PI * 2 / 7) * i, l = at(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.0), lm), 0.16 + Math.sin(a) * 0.88, 4.4, Math.cos(a) * 0.88); l.rotation.y = a; l.rotation.x = 0.42; g.add(l); }
  return g;
}
function createAnimal(type) {
  const g = new THREE.Group();
  if (type === 'alpaca') {
    const w = new THREE.MeshStandardMaterial({ color: 0xf5ebd6, roughness: 0.95 });
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), w), 0, 0.72, 0));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.78, 10), w), 0, 1.18, 0.28));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), w), 0, 1.56, 0.34));
    [[-0.18,-0.2],[0.18,-0.2],[-0.18,0.2],[0.18,0.2]].forEach(([x,z]) => g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.6, 8), w), x, 0.3, z)));
  } else if (type === 'snowman') {
    const sm = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 14), sm), 0, 0.55, 0));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), sm), 0, 1.25, 0));
    const nose = at(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0xf97316 })), 0, 1.25, 0.42); nose.rotation.x = Math.PI / 2; g.add(nose);
    g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 16), new THREE.MeshStandardMaterial({ color: 0xd62828 })), 0, 0.96, 0)).rotation.x = Math.PI / 2;
  } else if (type === 'seagull') {
    const wm = new THREE.MeshStandardMaterial({ color: 0xf8fafc });
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), wm), 0, 0.22, 0));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.16), wm), 0, 0.26, 0));
    g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), new THREE.MeshStandardMaterial({ color: 0xf59e0b })), 0, 0.24, 0.22)).rotation.x = Math.PI / 2;
  } else { // dog / shiba / cat
    const col = type === 'shiba' ? 0xd98a36 : type === 'dog' ? 0xc28f5c : 0xf4a261;
    const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 });
    const b = at(new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), m), 0, 0.26, 0); b.scale.set(0.85, 0.8, 1.35); g.add(b);
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), m), 0, 0.44, 0.28));
    [-0.1, 0.1].forEach(ex => g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.13, 4), m), ex, 0.62, 0.26)));
  }
  return g;
}

function createMarker(col = 0xffe066) {
  const m = new THREE.Group();
  m.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), new THREE.MeshBasicMaterial({ color: col })));
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 8, 20), new THREE.MeshBasicMaterial({ color: 0xfff8dc })); r.rotation.x = Math.PI / 2; m.add(r);
  return m;
}
function registerNameplate(obj3d, badge, name, isMe = false, yOffset = 2.45) {
  const el = document.createElement('div'); el.className = 'nameplate' + (isMe ? ' me-plate' : '');
  el.innerHTML = `<span class="np-badge">${badge}</span><span>${name}</span>`;
  document.getElementById('nameplate-layer').appendChild(el);
  nameplates.push({ obj3d, el, yOffset, isMe });
}

function createNPC(look, spot, pos, rot = 0) {
  const g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ color: 0xebb991 });
  const sm = new THREE.MeshStandardMaterial({ color: look.shirt }), pm = new THREE.MeshStandardMaterial({ color: look.pants });
  [-0.13, 0.13].forEach(x => g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.78, 12), pm), x, 0.42, 0)));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.85, 16), sm), 0, 1.15, 0));
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 18), skin), 0, 1.8, 0));
  [-0.075, 0.075].forEach(ex => g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1a120e })), ex, 1.82, 0.21)));
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: look.hair })), 0, 1.86, -0.02));
  g.position.copy(pos); g.rotation.y = rot; worldGroup.add(g);
  const m = at(createMarker(0xffe066), pos.x, pos.y + 2.55, pos.z); worldGroup.add(m);
  registerNameplate(g, spot.npc.badge, spot.npc.name, false, 2.38);
  interactables.push({ id: 'npc', type: 'npc', btn: `💬 ${spot.npc.name}과(와) 대화 [E]`, pos: pos.clone(), radius: 2.9, marker: m, mesh: g });
  return g;
}

// 10m 높이로 걸어 올라가는 전망 계단 빌더! (zStart -> zEnd, 높이 0.2 -> 10.0m!)
function createClimbStairs(x, zStart, zEnd, width, yStart, yEnd, steps, stepCol, railCol) {
  const sm = new THREE.MeshStandardMaterial({ color: stepCol, roughness: 0.85 }), rm = new THREE.MeshStandardMaterial({ color: railCol, roughness: 0.6 });
  const dz = (zEnd - zStart) / steps, dy = (yEnd - yStart) / steps;
  for (let i = 0; i < steps; i++) {
    const z = zStart + dz * (i + 0.5), y = yStart + dy * (i + 1);
    const st = at(new THREE.Mesh(new THREE.BoxGeometry(width, y + 0.6, Math.abs(dz) + 0.14), sm), x, (y - 0.6) / 2, z); st.receiveShadow = true; worldGroup.add(st);
    if (i % 3 === 0) {
      [-width / 2 + 0.12, width / 2 - 0.12].forEach(ox => {
        worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.15, 8), rm), x + ox, y + 0.55, z));
        worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe49e })), x + ox, y + 1.18, z));
      });
    }
  }
}

function addSpotInteractable(cfg) {
  const m = at(createMarker(cfg.markerCol || 0xff8fab), cfg.pos.x, cfg.pos.y + (cfg.markerY || 1.7), cfg.pos.z);
  worldGroup.add(m);
  interactables.push(Object.assign(cfg, { marker: m }));
}

function createParticles(col, count = 160) {
  const geo = new THREE.BufferGeometry(), p = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { p[i*3] = (Math.random()-0.5)*36; p[i*3+1] = Math.random()*22; p[i*3+2] = (Math.random()-0.5)*46; }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  snowPoints = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size: 0.17, transparent: true, opacity: 0.85 }));
  worldGroup.add(snowPoints);
}

// 🎆 3D 하늘 불꽃놀이 폭발!
function spawnSkyFireworks(ox = 0, oy = 15, oz = -24) {
  const cols = [0xffe066, 0xff6b6b, 0x56cfe1, 0xc084fc, 0x86efac, 0xf4a261];
  for (let b = 0; b < 3; b++) {
    const col = cols[Math.floor(Math.random() * cols.length)];
    const cx = ox + (Math.random() - 0.5) * 14, cy = oy + Math.random() * 6, cz = oz + (Math.random() - 0.5) * 6;
    for (let i = 0; i < 24; i++) {
      const m = at(new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), new THREE.MeshBasicMaterial({ color: col })), cx, cy, cz);
      const a = Math.random() * Math.PI * 2, el = (Math.random() - 0.5) * Math.PI, sp = 0.12 + Math.random() * 0.2;
      worldGroup.add(m);
      fwParticles.push({ m, vx: Math.cos(a) * Math.cos(el) * sp, vy: Math.sin(el) * sp + 0.08, vz: Math.sin(a) * Math.cos(el) * sp, life: 1.0 });
    }
  }
}

function triggerSpotCeremony3D(spotId) {
  spawnSkyFireworks(playerPos.x, playerPos.y + 8, playerPos.z - 14);
  if (ceremonyObjs.sun) ceremonyObjs.sunRising = true;
  if (ceremonyObjs.skyLantern) ceremonyObjs.lanternRising = true;
  if (ceremonyObjs.candles) ceremonyObjs.candles.forEach(c => { c.visible = true; });
  if (ceremonyObjs.bell) ceremonyObjs.bellSwing = 3.5;
  triggerFlash();
}

// =================================================
// 🌍 3D 회전 지구본 생성 (실제 위도/경도 10개 황금 핀!)
// =================================================
function latLonToVec3(lat, lon, r) {
  const phi = (90 - lat) * Math.PI / 180, theta = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}
function buildGlobe3D() {
  globeGroup = new THREE.Group(); scene.add(globeGroup);
  // 우주 별빛
  const sg = new THREE.BufferGeometry(), sp = new Float32Array(450 * 3);
  for (let i = 0; i < 450; i++) { sp[i*3]=(Math.random()-0.5)*90; sp[i*3+1]=(Math.random()-0.5)*60; sp[i*3+2]=-10 - Math.random()*50; }
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  globeGroup.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xfff3c4, size: 0.15 })));

  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 0, 512); bg.addColorStop(0, '#0c2340'); bg.addColorStop(0.5, '#133b63'); bg.addColorStop(1, '#0c2340');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 512);
  // 위도/경도 금빛 격자 + 대륙
  ctx.strokeStyle = 'rgba(255,224,130,0.12)'; ctx.lineWidth = 1;
  for (let x = 0; x < 1024; x += 64) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,512); ctx.stroke(); }
  for (let y = 0; y < 512; y += 64) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(1024,y); ctx.stroke(); }
  ctx.fillStyle = '#387654';
  [[210,165,115,82],[285,330,68,95],[510,145,95,62],[530,285,82,92],[740,170,165,98],[845,355,75,48]].forEach(([x,y,rx,ry]) => { ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0.15,0,7); ctx.fill(); });

  earthMesh = new THREE.Mesh(new THREE.SphereGeometry(3.25, 36, 32), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), roughness: 0.58, metalness: 0.12 }));
  globeGroup.add(earthMesh);
  globeGroup.add(new THREE.Mesh(new THREE.SphereGeometry(3.48, 28, 24), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.14, side: THREE.BackSide })));

  WORLD_SPOTS.forEach(s => {
    const pos = latLonToVec3(s.lat, s.lon, 3.32);
    const pin = at(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffe066 })), pos.x, pos.y, pos.z);
    earthMesh.add(pin);
  });
  focusGlobeOn(WORLD_SPOTS[0]);
}
function focusGlobeOn(spot) {
  const theta = (spot.lon + 180) * Math.PI / 180;
  globeTargetYaw = Math.PI / 2 - theta;
  globeTargetPitch = Math.max(-0.6, Math.min(0.6, spot.lat * Math.PI / 180 * 0.7));
}

// =================================================
// 코어 실행 · 도시 진입 · 조작 · 미니맵
// =================================================
function initCore3D() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 240);
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.14;
  document.getElementById('stage').appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e1b2e, 0.75));
  const glLight = at(new THREE.DirectionalLight(0xffe6ba, 1.3), 12, 16, 16); scene.add(glLight);

  worldGroup = new THREE.Group(); worldGroup.visible = false; scene.add(worldGroup);
  buildGlobe3D();
  setupInput(renderer.domElement);
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (inChat) setMobileChatCam(true);
  });
  animate();
}

function showGlobe3D() {
  inGlobe = true; globeGroup.visible = true; worldGroup.visible = false;
  if (playerGroup) playerGroup.visible = false;
  scene.fog = null; document.getElementById('nameplate-layer').innerHTML = '';
  camera.clearViewOffset();
}

function enterSpot3D(spot) {
  inGlobe = false; globeGroup.visible = false; worldGroup.visible = true;
  while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
  if (playerGroup) scene.remove(playerGroup);
  document.getElementById('nameplate-layer').innerHTML = '';
  nameplates = []; interactables = []; fwParticles = []; snowPoints = null; ceremonyObjs = {};
  window.PLACE_ANIMS = []; nearTarget = null;

  if (PLACE_BUILDERS[spot.id]) PLACE_BUILDERS[spot.id](spot);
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
function triggerJump() { if (inGlobe || inChat || !isGrounded) return; velY = 6.4; isGrounded = false; playSfx('jump'); }

function triggerInteract() {
  if (!nearTarget || inChat || inGlobe) return;
  if (nearTarget.type === 'npc') openChatWithLocal();
  else if (nearTarget.type === 'wish') openWishModal();
  else if (nearTarget.type === 'mission') {
    const p = State.spots[currentSpot.id];
    const isNew = !p.mission; p.mission = true;
    playSfx('good'); triggerFlash();
    if (isNew) addScore(100, `${currentSpot.name} 미션 완료!`);
    showToast(`🎉 ${nearTarget.doneMsg || currentSpot.missionLabel + ' 완료!'}`);
    updateHud();
  }
}

function setupInput(dom) {
  window.addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') return;
    keys[e.code] = true;
    if (e.code === 'KeyE' && !inGlobe && !inChat && nearTarget) triggerInteract();
    if (e.code === 'Space' && !inGlobe && !inChat) { e.preventDefault(); triggerJump(); }
    if (e.code === 'Escape') { closeChat(); closeWishModal(); closeCapsuleModal(); closeAiModal(); }
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  let drag = false, lx = 0, ly = 0;
  dom.addEventListener('mousedown', e => { drag = true; lx = e.clientX; ly = e.clientY; });
  window.addEventListener('mouseup', () => { drag = false; });
  window.addEventListener('mousemove', e => {
    if (!drag || inChat) return;
    if (inGlobe) { globeTargetYaw += (e.clientX - lx) * 0.008; globeTargetPitch = Math.max(-0.8, Math.min(0.8, globeTargetPitch + (e.clientY - ly) * 0.006)); }
    else camYaw -= (e.clientX - lx) * 0.007;
    lx = e.clientX; ly = e.clientY;
  });
  dom.addEventListener('wheel', e => { if (!inGlobe && !inChat) camDist = Math.max(3.6, Math.min(12, camDist + e.deltaY * 0.004)); }, { passive: true });

  let cTid = null, ltx = 0;
  dom.addEventListener('touchstart', e => { if (inChat) return; for (const t of e.changedTouches) if (cTid === null) { cTid = t.identifier; ltx = t.clientX; } }, { passive: true });
  dom.addEventListener('touchmove', e => { if (inChat) return; for (const t of e.changedTouches) if (t.identifier === cTid) { if (inGlobe) globeTargetYaw += (t.clientX - ltx) * 0.01; else camYaw -= (t.clientX - ltx) * 0.009; ltx = t.clientX; } }, { passive: true });
  dom.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === cTid) cTid = null; });

  const jz = document.getElementById('joy-zone'), jk = document.getElementById('joy-knob');
  let jTid = null, jM = false, maxR = 36;
  const upd = (cx, cy) => { const r = jz.getBoundingClientRect(); let dx = cx - (r.left + r.width/2), dy = cy - (r.top + r.height/2), d = Math.hypot(dx, dy); if (d > maxR) { dx = dx/d*maxR; dy = dy/d*maxR; } jk.style.transform = `translate(${dx}px,${dy}px)`; joyVec.x = dx/maxR; joyVec.y = dy/maxR; };
  const rst = () => { jk.style.transform = 'translate(0,0)'; joyVec.x = 0; joyVec.y = 0; };
  jz.addEventListener('touchstart', e => { e.stopPropagation(); jTid = e.changedTouches[0].identifier; upd(e.changedTouches[0].clientX, e.changedTouches[0].clientY); }, { passive: true });
  jz.addEventListener('touchmove', e => { e.stopPropagation(); for (const t of e.changedTouches) if (t.identifier === jTid) upd(t.clientX, t.clientY); }, { passive: true });
  jz.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === jTid) { jTid = null; rst(); } });
  jz.addEventListener('mousedown', e => { e.stopPropagation(); jM = true; upd(e.clientX, e.clientY); });
  window.addEventListener('mousemove', e => { if (jM) upd(e.clientX, e.clientY); });
  window.addEventListener('mouseup', () => { if (jM) { jM = false; rst(); } });
}

function getNextGoalObj() {
  if (!currentSpot) return null;
  const p = State.spots[currentSpot.id];
  if (!p.talked) return interactables.find(x => x.type === 'npc');
  if (!p.mission) return interactables.find(x => x.type === 'mission');
  if (!p.wished) return interactables.find(x => x.type === 'wish');
  return null;
}

function drawMinimapAndCompass() {
  const goal = getNextGoalObj(), arrow = document.getElementById('compass-arrow'), distEl = document.getElementById('goal-dist');
  if (goal) {
    const dx = goal.pos.x - playerPos.x, dz = goal.pos.z - playerPos.z;
    arrow.style.transform = `rotate(${((Math.atan2(dx, -dz) + camYaw) * 180 / Math.PI).toFixed(1)}deg)`;
    distEl.textContent = `목표까지 약 ${Math.round(Math.hypot(dx, dz))}m · 화살표 방향!`;
  } else { arrow.style.transform = 'rotate(0deg)'; distEl.textContent = '이 명소 완료! 지구본으로 다른 나라 떠나기!'; }

  const cv = document.getElementById('minimap'); if (!cv) return;
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  ctx.fillStyle = '#0f1628'; ctx.fillRect(0, 0, W, H);
  const tx = x => ((x + 16) / 32) * W, ty = z => ((z + 24) / 38) * H;
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(tx(-12), ty(-20), tx(12) - tx(-12), ty(12) - ty(-20));
  interactables.forEach(it => {
    ctx.fillStyle = it.type === 'wish' ? '#ffe066' : it.type === 'mission' ? '#ff8fab' : '#38bdf8';
    ctx.beginPath(); ctx.arc(tx(it.pos.x), ty(it.pos.z), 4.5, 0, 7); ctx.fill();
  });
  ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(tx(playerPos.x), ty(playerPos.z), 4.5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.getElapsedTime();

  if (inGlobe) {
    globeTargetYaw += dt * 0.08;
    globeYaw += (globeTargetYaw - globeYaw) * 0.07;
    globePitch += (globeTargetPitch - globePitch) * 0.07;
    earthMesh.rotation.y = globeYaw; earthMesh.rotation.x = globePitch;
    camera.position.lerp(new THREE.Vector3(0, 0.3, 8.8), 0.08);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera); return;
  }

  // 세레모니 & 도시 전용 애니메이션
  PLACE_ANIMS.forEach(fn => fn(dt, t));
  if (ceremonyObjs.sunRising && ceremonyObjs.sun && ceremonyObjs.sun.position.y < 16) ceremonyObjs.sun.position.y += dt * 2.2;
  if (ceremonyObjs.lanternRising && ceremonyObjs.skyLantern) { ceremonyObjs.skyLantern.position.y += dt * 2.5; ceremonyObjs.skyLantern.rotation.y += dt; }
  if (ceremonyObjs.bell && ceremonyObjs.bellSwing > 0) { ceremonyObjs.bellSwing -= dt; ceremonyObjs.bell.rotation.z = Math.sin(t * 10) * 0.35 * ceremonyObjs.bellSwing; }

  if (snowPoints) {
    const sp = snowPoints.geometry.attributes.position;
    for (let i = 0; i < sp.count; i++) { let y = sp.getY(i) - dt * 2.4; if (y < 0) y = 21; sp.setY(i, y); }
    sp.needsUpdate = true;
  }
  for (let i = fwParticles.length - 1; i >= 0; i--) {
    const f = fwParticles[i]; f.m.position.x += f.vx; f.m.position.y += f.vy; f.m.position.z += f.vz; f.vy -= 0.005; f.life -= dt * 0.65;
    f.m.scale.setScalar(Math.max(0.01, f.life));
    if (f.life <= 0) { worldGroup.remove(f.m); fwParticles.splice(i, 1); }
  }

  // 마커 회전
  interactables.forEach((it, i) => {
    if (it.marker) {
      const p = State.spots[currentSpot.id];
      it.marker.visible = (it.type === 'npc' && !p.talked) || (it.type === 'mission' && !p.mission) || (it.type === 'wish' && !p.wished);
      it.marker.rotation.y = t * 2 + i;
      it.marker.position.y = it.pos.y + (it.markerY || (it.type === 'npc' ? 2.55 : 1.7)) + Math.sin(t * 3 + i) * 0.1;
    }
  });

  // 플레이어 이동 · 10m 등반 · 수영 · 점프
  let moving = false;
  if (!inChat && playerGroup) {
    let ix = joyVec.x, iz = joyVec.y;
    if (keys['KeyW'] || keys['ArrowUp']) iz -= 1; if (keys['KeyS'] || keys['ArrowDown']) iz += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1; if (keys['KeyD'] || keys['ArrowRight']) ix += 1;
    const sprinting = isSprinting || keys['ShiftLeft'] || keys['ShiftRight'], sp = sprinting ? 9.2 : 5.6;
    const len = Math.hypot(ix, iz);
    if (len > 0.08) {
      moving = true; ix /= Math.max(1, len); iz /= Math.max(1, len);
      const sY = Math.sin(camYaw), cY = Math.cos(camYaw);
      const mx = (ix * cY + iz * sY) * sp * dt, mz = (-ix * sY + iz * cY) * sp * dt;
      const wb = PLACE_BOUNDS[currentSpot.id] || ((x, z) => Math.abs(x) < 13 && z > -22 && z < 13);
      if (wb(playerPos.x + mx, playerPos.z)) playerPos.x += mx;
      if (wb(playerPos.x, playerPos.z + mz)) playerPos.z += mz;
      let diff = Math.atan2(mx, mz) - playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
      playerYaw += diff * 0.2; walkCycle += dt * (sprinting ? 17 : 11);
    }

    const hFn = PLACE_HEIGHT[currentSpot.id] || (() => 0.2);
    const swimFn = PLACE_SWIM[currentSpot.id];
    const swimming = swimFn ? swimFn(playerPos.x, playerPos.z) : false;
    const gy = hFn(playerPos.x, playerPos.z);

    if (swimming) {
      playerPos.y += (gy - 0.55 + Math.sin(t * 4) * 0.08 - playerPos.y) * 0.2;
      isGrounded = true; velY = 0;
    } else if (!isGrounded || playerPos.y > gy + 0.05) {
      velY -= 17.5 * dt; playerPos.y += velY * dt;
      if (playerPos.y <= gy) { playerPos.y = gy; velY = 0; isGrounded = true; }
    } else playerPos.y += (gy - playerPos.y) * 0.32;

    playerGroup.position.copy(playerPos); playerGroup.rotation.y = playerYaw;
    if (moving || swimming) {
      const sw = Math.sin(walkCycle + (swimming ? t * 4 : 0)) * (sprinting ? 0.8 : 0.55);
      leftLeg.rotation.x = sw; rightLeg.rotation.x = -sw;
      leftArm.rotation.x = swimming ? -1.4 + sw * 0.5 : -sw * 0.65; rightArm.rotation.x = swimming ? -1.4 - sw * 0.5 : sw * 0.65;
    } else { leftLeg.rotation.x *= 0.82; rightLeg.rotation.x *= 0.82; leftArm.rotation.x *= 0.82; rightArm.rotation.x *= 0.82; }

    drawMinimapAndCompass();
    let best = null, bd = Infinity;
    interactables.forEach(it => { const d = Math.hypot(playerPos.x - it.pos.x, playerPos.z - it.pos.z); if (d < (it.radius || 2.8) && d < bd) { best = it; bd = d; } });
    nearTarget = best;
    const ab = document.getElementById('action-btn');
    if (nearTarget) { ab.textContent = nearTarget.btn; ab.classList.add('visible'); } else ab.classList.remove('visible');
  }

  if (inChat) {
    const npc = interactables.find(x => x.type === 'npc');
    if (npc) {
      const dx = npc.pos.x - playerPos.x, dz = npc.pos.z - playerPos.z;
      playerGroup.rotation.y = Math.atan2(dx, dz);
      if (npc.mesh) { let nd = Math.atan2(-dx, -dz) - npc.mesh.rotation.y; while (nd > Math.PI) nd -= Math.PI * 2; while (nd < -Math.PI) nd += Math.PI * 2; npc.mesh.rotation.y += nd * 0.15; }
      const mx = (playerPos.x + npc.pos.x) * 0.5, mz = (playerPos.z + npc.pos.z) * 0.5, sa = Math.atan2(dz, dx) + 1.15;
      camera.position.lerp(new THREE.Vector3(mx + Math.cos(sa) * 4.2, playerPos.y + 2.0, mz + Math.sin(sa) * 4.2), 0.08);
      camera.lookAt(mx, playerPos.y + 1.45, mz);
    }
  } else {
    camera.position.lerp(new THREE.Vector3(playerPos.x + Math.sin(camYaw) * camDist, playerPos.y + 2.8 + (camDist - 5) * 0.25, playerPos.z + Math.cos(camYaw) * camDist), 0.12);
    camera.lookAt(playerPos.x, playerPos.y + 1.5, playerPos.z);
  }

  // 이름표 투영
  const v = new THREE.Vector3();
  nameplates.forEach(np => {
    if (inChat && !np.isMe) { np.el.style.display = 'none'; return; }
    np.obj3d.getWorldPosition(v);
    if (v.distanceTo(camera.position) > 24) { np.el.style.display = 'none'; return; }
    v.y += np.yOffset; v.project(camera);
    if (v.z > 1) { np.el.style.display = 'none'; return; }
    np.el.style.display = 'flex';
    np.el.style.left = `${(v.x * 0.5 + 0.5) * window.innerWidth}px`;
    np.el.style.top = `${(-v.y * 0.5 + 0.5) * window.innerHeight}px`;
  });

  renderer.render(scene, camera);
}

window.addEventListener('DOMContentLoaded', initCore3D);