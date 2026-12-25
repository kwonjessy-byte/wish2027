// =================================================
// core3d.js (v2)
// - 정밀 2048x1024 3D 지구본 + 제씨 10벌 의상(롱패딩/풍성한 헤어) 유지
// - 18명 연말 군중 7가지 개성 모션 (산책/수다/셀카/환호/벤치/음료/감상)
// - 도시별 고유 수종 자연물 다양화(createDiverseTree)
// - 고유 미션 콜백(onMission) + 컨페티 대포 + AI 날씨 제어(setSpotWeather)
// =================================================
function at(o, x, y, z) { o.position.set(x, y, z); return o; }

window.PLACE_BUILDERS = {};
window.PLACE_HEIGHT = {};
window.PLACE_BOUNDS = {};
window.PLACE_SWIM = {};
window.PLACE_ANIMS = [];
window.PLACE_CROWD_CFG = {};
window.PLACE_MAP_BOUNDS = {};

let scene, camera, renderer, globeGroup, earthMesh, worldGroup, playerGroup;
let leftLeg, rightLeg, leftArm, rightArm, nameplates = [], interactables = [], nearTarget = null;
let fwParticles = [], confettiParticles = [], snowPoints = null, ceremonyObjs = {}, crowdAgents = [];
let inGlobe = true, globeYaw = 0, globePitch = 0.25, globeTargetYaw = -2.25, globeTargetPitch = 0.42, globeHoldTimer = 0;

const keys = {}, joyVec = { x: 0, y: 0 };
let camYaw = 0, camDist = 6.8, playerPos = new THREE.Vector3(), playerYaw = Math.PI;
let isSprinting = false, velY = 0, isGrounded = true, walkCycle = 0;

function createSkyDome(stops) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 512;
  const ctx = c.getContext('2d'), g = ctx.createLinearGradient(0, 0, 0, 512);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 512);
  return new THREE.Mesh(new THREE.SphereGeometry(175, 24, 16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.BackSide, fog: false }));
}
function makeSignTex(t1, t2, bg, fg, w = 512, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = fg; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = fg; ctx.font = `bold ${Math.round(h * 0.22)}px sans-serif`; ctx.fillText(t1, w / 2, t2 ? h * 0.36 : h * 0.5);
  if (t2) { ctx.fillStyle = '#ffffff'; ctx.font = `bold ${Math.round(h * 0.145)}px sans-serif`; ctx.fillText(t2, w / 2, h * 0.68); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function makeTex(c1, c2, c3, rx, ry, mode = 'tile') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d'); ctx.fillStyle = c1; ctx.fillRect(0, 0, 256, 256);
  if (mode === 'tile') {
    for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) { ctx.fillStyle = ((x + y) / 32) % 2 ? c1 : c2; ctx.fillRect(x + 1, y + 1, 30, 30); }
  } else if (mode === 'wood') {
    ctx.strokeStyle = c3; ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 24) { ctx.fillStyle = y % 48 ? c1 : c2; ctx.fillRect(0, y, 256, 22); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  } else if (mode === 'cobble') {
    for (let y = 0; y < 256; y += 22) for (let x = 0; x < 256; x += 28) {
      ctx.fillStyle = ((x + y) % 3 === 0) ? c1 : ((x + y) % 2 === 0 ? c2 : c3);
      ctx.fillRect(x + (y % 44 ? 10 : 0), y + 1, 25, 19);
    }
  } else if (mode === 'snow' || mode === 'sand' || mode === 'grass') {
    for (let i = 0; i < 1400; i++) { ctx.fillStyle = i % 2 ? c2 : c3; ctx.fillRect(Math.random() * 256, Math.random() * 256, mode === 'grass' ? 3 : 4, mode === 'grass' ? 7 : 3); }
  } else if (mode === 'brick') {
    ctx.strokeStyle = c3; ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 20) { ctx.fillStyle = y % 40 ? c1 : c2; ctx.fillRect(0, y, 256, 18); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}

// =================================================
// 👗 10개국 제씨 의상 (완료본 유지: 폭신 퀼팅 까만 롱패딩 + 풍성한 헤어 고정!)
// =================================================
const OUTFIT_MAP = {
  kr: { top:'#1f2228', bot:'#1f2228', longPuffer:true, scarf:'#d62828', hat:'none', pat:'puffer' },
  us: { top:'#1b5e3a', bot:'#2c4a75', scarf:'#d62828', hat:'ribbon', hatCol:'#e63946', pat:'ugly_xmas' },
  pe: { top:'#c93b2b', bot:'#2b2623', poncho:true, hat:'chullo', hatCol:'#e76f51', pat:'andes' },
  tw: { top:'#e6d5b8', bot:'#3a3430', scarf:'#c93b2b', hat:'bucket', hatCol:'#f5efe2', pat:'plain' },
  ch: { top:'#1d3557', bot:'#262930', scarf:'#f1faee', hat:'knitcap', hatCol:'#d62828', pat:'nordic' },
  fr: { top:'#b88652', bot:'#1f1d1d', longCoat:true, scarf:'#8f2424', hat:'beret', hatCol:'#7a1c28', pat:'plain' },
  gr: { top:'#faf8f2', bot:'#faf8f2', dress:true, hat:'straw', hatCol:'#e9c46a', pat:'plain' },
  tr: { top:'#c25934', bot:'#3d2b24', poncho:true, hat:'none', pat:'boho' },
  jp: { top:'#1e2d4f', bot:'#c93b4b', longCoat:true, scarf:'#e63946', hat:'flower', hatCol:'#f472b6', pat:'floral' },
  id: { top:'#f27457', bot:'#2a9d8f', dress:true, hat:'flower', hatCol:'#ffe066', pat:'batik' }
};

function makeOutfitTex(base, pat) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d'); ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
  if (pat === 'puffer') {
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 3;
    for (let y = 26; y < 256; y += 34) {
      const g = ctx.createLinearGradient(0, y - 24, 0, y + 6);
      g.addColorStop(0, '#191b20'); g.addColorStop(0.5, '#2b2f38'); g.addColorStop(1, '#14161a');
      ctx.fillStyle = g; ctx.fillRect(0, y - 24, 256, 32);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }
    ctx.fillStyle = '#9ca3af'; ctx.fillRect(126, 0, 4, 256);
  } else if (pat === 'ugly_xmas') {
    ctx.fillStyle = '#c92a2a'; ctx.fillRect(0, 0, 256, 36); ctx.fillRect(0, 210, 256, 46);
    ctx.fillStyle = '#ffe066'; for (let x = 16; x < 256; x += 32) { ctx.beginPath(); ctx.arc(x, 18, 6, 0, 7); ctx.fill(); ctx.fillRect(x - 6, 224, 12, 12); }
    ctx.fillStyle = '#8c5a3c'; ctx.beginPath(); ctx.arc(128, 125, 34, 0, 7); ctx.fill();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(128, 134, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(115, 114, 5, 0, 7); ctx.arc(141, 114, 5, 0, 7); ctx.fill();
  } else if (pat === 'andes') {
    ['#e76f51','#f4a261','#e9c46a','#2a9d8f','#264653'].forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(0, i * 52, 256, 26); });
  } else if (pat === 'nordic') {
    ctx.fillStyle = '#e63946'; ctx.fillRect(0, 52, 256, 44);
    ctx.fillStyle = '#fff'; for (let x = 16; x < 256; x += 32) { ctx.fillRect(x - 2, 60, 4, 28); ctx.fillRect(x - 12, 72, 24, 4); }
  } else if (pat === 'floral' || pat === 'batik') {
    ctx.fillStyle = '#ffd166'; for (let i = 0; i < 24; i++) { ctx.beginPath(); ctx.arc((i*47)%240+8, (i*73)%240+8, 9, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ff6b6b'; for (let i = 0; i < 24; i++) { ctx.beginPath(); ctx.arc((i*47)%240+8, (i*73)%240+8, 4, 0, 7); ctx.fill(); }
  } else if (pat === 'boho') {
    ctx.fillStyle = '#e9c46a'; for (let y = 20; y < 256; y += 44) ctx.fillRect(0, y, 256, 10);
  }
  return new THREE.CanvasTexture(c);
}

function buildFullHair(colorHex = 0x261c18, style = 'bob') {
  const hg = new THREE.Group(), hm = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.78 });
  hg.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.258, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), hm), 0, 1.88, -0.02));
  [-0.1, 0, 0.1].forEach((bx, i) => {
    const bang = at(new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), hm), bx, 1.98 - Math.abs(i - 1) * 0.02, 0.18);
    bang.scale.set(1.15, 0.72, 0.75); hg.add(bang);
  });
  if (style === 'bob') {
    hg.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.285, 0.44, 18, 1, false, Math.PI * 0.38, Math.PI * 1.24), hm), 0, 1.72, -0.03));
    [-0.21, 0.21].forEach(hx => hg.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.36, 10), hm), hx, 1.74, 0.07)));
  } else if (style === 'ponytail') {
    hg.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), hm), 0, 1.82, -0.28));
  }
  return hg;
}

function buildJessyForSpot(spotId) {
  const o = OUTFIT_MAP[spotId] || OUTFIT_MAP.kr, g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xf7cca9, roughness: 0.65 });
  const topMat = new THREE.MeshStandardMaterial({ map: makeOutfitTex(o.top, o.pat), roughness: o.longPuffer ? 0.42 : 0.8, metalness: o.longPuffer ? 0.08 : 0 });
  const botMat = new THREE.MeshStandardMaterial({ color: o.bot, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: (o.longPuffer || o.longCoat) ? 0x241f1e : 0xf5f1e6, roughness: 0.55 });

  function makeLeg(x) {
    const p = new THREE.Group(); p.position.set(x, 0.92, 0);
    const l = at(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.062, 0.78, 14), o.dress ? skin : botMat), 0, -0.46, 0); l.castShadow = true; p.add(l);
    const sh = at(new THREE.Mesh(new THREE.SphereGeometry(0.098, 12, 10), shoeMat), 0, -0.84, 0.04); sh.scale.set(0.88, 0.68, 1.48); p.add(sh);
    return p;
  }
  rightLeg = makeLeg(-0.13); g.add(rightLeg); leftLeg = makeLeg(0.13); g.add(leftLeg);

  if (o.longPuffer) {
    const pfMat = new THREE.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.4, metalness: 0.12 });
    const seamMat = new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.5 });
    [0.54, 0.76, 0.98, 1.2, 1.42].forEach((y, idx) => {
      const r = 0.30 - idx * 0.015;
      const puff = at(new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.012, 0.22, 22), pfMat), 0, y, 0);
      puff.scale.set(1.06, 1, 0.88); puff.castShadow = true; g.add(puff);
      if (idx < 4) {
        const line = at(new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 6, 20), seamMat), 0, y + 0.11, 0);
        line.rotation.x = Math.PI / 2; line.scale.set(1.06, 0.88, 1); g.add(line);
      }
    });
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.05, 0.03), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7 })), 0, 0.98, 0.255));
    const hood = at(new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), pfMat), 0, 1.56, -0.18); hood.scale.set(1.15, 0.85, 0.85); g.add(hood);
  } else if (o.longCoat) {
    const coat = at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.33, 1.12, 20), topMat), 0, 1.02, 0); coat.castShadow = true; g.add(coat);
  } else if (o.poncho) {
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 0.72, 20), topMat), 0, 1.24, 0));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.34, 16), botMat), 0, 0.86, 0));
  } else if (o.dress) {
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 0.92, 20), topMat), 0, 1.06, 0));
  } else {
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.56, 18), topMat), 0, 1.32, 0));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.32, 16), botMat), 0, 0.94, 0));
  }

  function makeArm(s) {
    const p = new THREE.Group(); p.position.set(s * (o.longPuffer ? 0.31 : 0.27), 1.5, 0);
    const armCol = o.longPuffer ? new THREE.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.4, metalness: 0.12 }) : (o.dress ? skin : topMat);
    const a = at(new THREE.Mesh(new THREE.CylinderGeometry(o.longPuffer ? 0.095 : 0.065, o.longPuffer ? 0.08 : 0.054, 0.52, 14), armCol), s * 0.02, -0.26, 0); a.rotation.z = s * -0.14; a.castShadow = true; p.add(a);
    if (o.longPuffer) {
      [-0.18, -0.34].forEach(ry => { const tr = at(new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.015, 6, 14), new THREE.MeshStandardMaterial({ color: 0x101216 })), s * 0.02, ry, 0); tr.rotation.x = Math.PI / 2; p.add(tr); });
    }
    const handMat = o.longPuffer ? new THREE.MeshStandardMaterial({ color: 0xd62828 }) : skin;
    p.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), handMat), s * 0.05, -0.52, 0));
    return p;
  }
  rightArm = makeArm(-1); g.add(rightArm); leftArm = makeArm(1); g.add(leftArm);

  if (o.scarf) {
    const sc = at(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.056, 10, 20), new THREE.MeshStandardMaterial({ color: o.scarf })), 0, 1.59, 0); sc.rotation.x = Math.PI / 2; g.add(sc);
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.05), new THREE.MeshStandardMaterial({ color: o.scarf })), 0.1, 1.42, 0.24));
  }

  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 10), skin), 0, 1.64, 0));
  const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.245, 24, 24), skin), 0, 1.86, 0); head.castShadow = true; g.add(head);
  [-0.085, 0.085].forEach(ex => {
    const e = at(new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshBasicMaterial({ color: 0x1a120e })), ex, 1.86, 0.23); e.scale.set(0.9, 1.15, 0.6); g.add(e);
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })), ex + 0.01, 1.875, 0.248));
    const bl = at(new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf2948d })), ex * 1.45, 1.805, 0.215); bl.scale.set(1.2, 0.65, 0.3); g.add(bl);
  });
  const sm = at(new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 8, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0xb84c4c })), 0, 1.79, 0.234); sm.rotation.z = Math.PI; g.add(sm);
  g.add(buildFullHair(0x261c18, 'bob'));

  const hm = new THREE.MeshStandardMaterial({ color: o.hatCol || 0xd62828, roughness: 0.8 });
  if (o.hat === 'ribbon') {
    const r = at(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.08), hm), 0.16, 2.08, 0.08); r.rotation.z = -0.35; g.add(r);
  } else if (o.hat === 'knitcap' || o.hat === 'chullo') {
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.245, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), hm), 0, 2.02, -0.02));
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffffff })), 0, 2.28, -0.02));
  } else if (o.hat === 'beret') {
    const ber = at(new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), hm), 0.05, 2.13, -0.02); ber.scale.set(1.15, 0.46, 1.1); ber.rotation.z = -0.2; g.add(ber);
  } else if (o.hat === 'bucket' || o.hat === 'straw') {
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.15, 20), hm), 0, 2.08, 0));
    const br = at(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.37, 0.08, 24, 1, true), hm), 0, 1.99, 0); br.material.side = THREE.DoubleSide; g.add(br);
  } else if (o.hat === 'flower') {
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), hm), 0.23, 2.02, 0.08));
  }
  return g;
}

// =================================================
// 👥 NPC & 북적이는 18명 연말 군중 (7가지 개성 모션! 일렬 걷기·단체 춤 완전 삭제!)
// =================================================
function createDetailedPerson(look) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: look.skin || 0xebb991, roughness: 0.72 });
  const sm = new THREE.MeshStandardMaterial({ color: look.shirt, roughness: 0.75 });
  const pm = new THREE.MeshStandardMaterial({ color: look.pants, roughness: 0.85 });
  const shoeM = new THREE.MeshStandardMaterial({ color: 0x221f1e, roughness: 0.65 });

  const lLeg = new THREE.Group(); lLeg.position.set(-0.12, 0.88, 0);
  lLeg.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.76, 12), pm), 0, -0.42, 0));
  lLeg.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.24), shoeM), 0, -0.82, 0.04)); g.add(lLeg);
  const rLeg = new THREE.Group(); rLeg.position.set(0.12, 0.88, 0);
  rLeg.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.76, 12), pm), 0, -0.42, 0));
  rLeg.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.24), shoeM), 0, -0.82, 0.04)); g.add(rLeg);

  const body = at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, look.coat ? 0.28 : 0.24, look.coat ? 0.96 : 0.78, 16), sm), 0, look.coat ? 1.12 : 1.2, 0); body.castShadow = true; g.add(body);
  if (look.scarf) { const sc = at(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.05, 8, 18), new THREE.MeshStandardMaterial({ color: look.scarf })), 0, 1.56, 0); sc.rotation.x = Math.PI / 2; g.add(sc); }

  const lArm = new THREE.Group(); lArm.position.set(-0.27, 1.48, 0);
  const laMesh = at(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.52, 12), sm), -0.03, -0.24, 0); laMesh.rotation.z = 0.14; laMesh.castShadow = true; lArm.add(laMesh);
  lArm.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), skin), -0.06, -0.5, 0)); g.add(lArm);

  const rArm = new THREE.Group(); rArm.position.set(0.27, 1.48, 0);
  const raMesh = at(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.52, 12), sm), 0.03, -0.24, 0); raMesh.rotation.z = -0.14; raMesh.castShadow = true; rArm.add(raMesh);
  rArm.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), skin), 0.06, -0.5, 0)); g.add(rArm);

  // 소품: 셀카폰 / 따뜻한 음료 컵
  let flashMesh = null;
  if (look.prop === 'phone') {
    const phone = at(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.15, 0.025), new THREE.MeshStandardMaterial({ color: 0x1e293b })), 0.08, -0.54, 0.08);
    const scr = at(new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.12), new THREE.MeshBasicMaterial({ color: 0x93c5fd })), 0, 0, -0.014);
    phone.add(scr);
    flashMesh = at(new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })), 0, 0.05, 0.04);
    phone.add(flashMesh);
    rArm.add(phone);
  } else if (look.prop === 'cup') {
    const cup = at(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.044, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc })), 0.06, -0.54, 0.06);
    cup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), new THREE.MeshStandardMaterial({ color: 0xd97706 })), 0, 0.07, 0));
    rArm.add(cup);
  }

  const headPivot = new THREE.Group(); headPivot.position.set(0, 1.62, 0);
  headPivot.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 10), skin), 0, 0.02, 0));
  const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 20), skin), 0, 0.22, 0); head.castShadow = true; headPivot.add(head);
  [-0.078, 0.078].forEach(ex => {
    const e = at(new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1a120e })), ex, 0.22, 0.215); e.scale.set(0.9, 1.15, 0.6); headPivot.add(e);
    headPivot.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })), ex + 0.009, 0.232, 0.232));
    const bl = at(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf2948d })), ex * 1.45, 0.17, 0.205); bl.scale.set(1.2, 0.6, 0.3); headPivot.add(bl);
  });
  const smile = at(new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 8, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0x9b3e36 })), 0, 0.15, 0.22); smile.rotation.z = Math.PI; headPivot.add(smile);
  const hair = buildFullHair(look.hair || 0x261c18, look.hairStyle || 'bob');
  hair.position.y = -1.62;
  headPivot.add(hair);
  g.add(headPivot);

  g.userData.limbs = { lLeg, rLeg, lArm, rArm, headPivot, flashMesh };
  return g;
}

function createNPC(look, spot, pos, rot = 0) {
  const fullLook = Object.assign({ coat: true, scarf: 0xf4a261, hairStyle: ['us','fr','tw','jp','gr'].includes(spot.id) ? 'bob' : 'short' }, look);
  const g = createDetailedPerson(fullLook);
  g.position.copy(pos); g.rotation.y = rot; worldGroup.add(g);
  const m = at(createMarker(0xffe066), pos.x, pos.y + 2.55, pos.z); worldGroup.add(m);
  registerNameplate(g, spot.npc.badge, spot.npc.name, false, 2.38);
  interactables.push({ id: 'npc', type: 'npc', btn: `💬 ${spot.npc.name}과(와) 대화 [E]`, pos: pos.clone(), radius: 3.0, marker: m, mesh: g });
  return g;
}

function createBench(x, y, z, rotY = 0, woodCol = 0x7c5338) {
  const b = new THREE.Group(), wm = new THREE.MeshStandardMaterial({ color: woodCol, roughness: 0.8 }), im = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 });
  b.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.62), wm), 0, 0.52, 0));
  b.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.5, 0.1), wm), 0, 0.86, -0.26));
  [-0.85, 0.85].forEach(lx => b.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.55), im), lx, 0.26, 0)));
  b.position.set(x, y, z); b.rotation.y = rotY; worldGroup.add(b);
  return b;
}

const CROWD_PALETTES = {
  kr: [0x1c1e24, 0x2b303a, 0x8f2d21, 0x45505e, 0xe8ddc2, 0x334155],
  us: [0x991b1b, 0x15803d, 0x1d4ed8, 0xd97706, 0x6b21a8, 0x334155],
  pe: [0xc93b2b, 0xe76f51, 0x2a9d8f, 0xe9c46a, 0x6b21a8, 0x1e3a5f],
  tw: [0xd97706, 0x2d6a4f, 0xe6d5b8, 0xb53d28, 0x334155, 0x7c3aed],
  ch: [0x1d3557, 0xd62828, 0xf1faee, 0x457b9d, 0x6d597a, 0x2a9d8f],
  fr: [0xb88652, 0x7a1c28, 0x1f2937, 0x475569, 0xd6c7b2, 0x3b4252],
  gr: [0xfaf8f2, 0x38bdf8, 0xf472b6, 0x1d4ed8, 0xe9c46a, 0x14b8a6],
  tr: [0xc25934, 0x2a9d8f, 0xe9c46a, 0x6d2e46, 0x264653, 0xd97706],
  jp: [0x1e2d4f, 0xc93b4b, 0xf9a8d4, 0x4a5568, 0xd4a359, 0x2d6a4f],
  id: [0xf27457, 0x2a9d8f, 0xfacc15, 0x0ea5e9, 0xec4899, 0x84cc16]
};
const CROWD_LINES = {
  kr: ['🎵 아리랑 선율 들으니 뭉클해!', '떡국 냄새 최고다 🍲', '2027 해 뜬다! 사진 찍자 📸', '새해 복 많이 받으세요!'],
  us: ['🎵 Jingle Bells on Broadway!', '5, 4, 3, 2, 1! Happy 2027! 🎆', 'Selfie by the big LED! 📸', 'Hot cocoa hits the spot ☕'],
  pe: ['🎵 El Cóndor Pasa가 울려 퍼지네!', '¡Feliz Año Nuevo 2027!', '해시계 신비로워 ☀️', '운해랑 셀카 찍자 📸'],
  tw: ['🎵 望春風 오르골 너무 따뜻해!', '산림열차 곧 출발한대요 🚂', '우롱차 한 잔 마시며 힐링 🍵', '新年快樂 2027!'],
  ch: ['🎵 Stille Nacht 종소리 평화로워', '치즈 퐁듀 냄새 대박 🧀', '알펜글로우 진짜 핑크빛이야!', 'Frohes neues Jahr!'],
  fr: ['🎵 Les Anges 캐롤 낭만적이야!', '에펠탑 반짝이는 거 봐 ✨', '따뜻한 카페라떼 최고 ☕', 'Bonne Année 2027!'],
  gr: ['🎵 지중해 기타 선율 시원하다!', '에게해 물 색깔 실화야? 🌊', '파란 돔 배경 셀카 📸', 'Καλή Χρονιά 2027!'],
  tr: ['🎵 위스퀴다르 민요 흥겹다!', '열기구 불꽃 올라간다 🔥', '하늘이 동화 속 같아 🎈', 'Mutlu Yıllar 2027!'],
  jp: ['🎵 사쿠라 고토 음색 청아해!', '오미쿠지 대길 뽑았다 🎋', '후지산에 첫 햇살 비친다!', 'あけましておめでとう!'],
  id: ['🎵 발리 가믈란 소리 평화로워~', '거울 연못에 하늘이 비쳐 🪷', '꽃잎 등불 너무 예쁘다 ✨', 'Selamat Tahun Baru!']
};

function spawnAutoFestiveCrowd(spot) {
  const pal = CROWD_PALETTES[spot.id] || CROWD_PALETTES.kr;
  const lines = CROWD_LINES[spot.id] || CROWD_LINES.kr;
  const isWarm = ['gr', 'id', 'pe'].includes(spot.id);
  const hFn = PLACE_HEIGHT[spot.id] || (() => 0.2);
  const bFn = PLACE_BOUNDS[spot.id] || ((x, z) => Math.abs(x) < 12 && z > -18 && z < 12);
  const swimFn = PLACE_SWIM[spot.id] || (() => false);
  const cfg = PLACE_CROWD_CFG[spot.id] || {};
  const benches = cfg.benches || [];
  const gazeTarget = cfg.gazeTarget || new THREE.Vector3(0, 14, -30);

  const hairCols = [0x1c1714, 0x3b2820, 0x6b4f3a, 0x261c18, 0x8c6239, 0x4a3228];
  const skins = [0xf7cca9, 0xebb991, 0xd8a27a, 0xf2c29d];

  const pickSafePos = (seed) => {
    const spots = cfg.spots || [];
    if (spots.length && seed < spots.length) return spots[seed];
    for (let tries = 0; tries < 28; tries++) {
      const rx = (Math.random() - 0.5) * 24;
      const rz = -16 + Math.random() * 28;
      if (bFn(rx, rz) && !swimFn(rx, rz) && Math.hypot(rx - playerPos.x, rz - playerPos.z) > 2.6) {
        return { x: rx, z: rz };
      }
    }
    return { x: (seed % 5 - 2) * 2.2, z: 6 + (seed % 3) * 1.4 };
  };

  const makeLook = (i, prop = null) => ({
    shirt: pal[i % pal.length],
    pants: isWarm ? [0x334155, 0x475569, 0x78716c][i % 3] : [0x1e2026, 0x292e3a, 0x3b332e][i % 3],
    hair: hairCols[i % hairCols.length],
    skin: skins[i % skins.length],
    hairStyle: ['bob', 'short', 'ponytail'][i % 3],
    coat: !isWarm && i % 3 !== 2,
    scarf: !isWarm && i % 2 === 0 ? pal[(i + 2) % pal.length] : null,
    prop
  });

  const attachBubble = (mesh, text) => {
    const bubble = document.createElement('div');
    bubble.className = 'nameplate';
    bubble.style.fontSize = '9.5px';
    bubble.style.padding = '2px 7px';
    bubble.style.background = 'rgba(255,250,235,0.9)';
    bubble.textContent = text;
    document.getElementById('nameplate-layer').appendChild(bubble);
    nameplates.push({ obj3d: mesh, el: bubble, yOffset: 2.38, isMe: false });
  };

  let idx = 0;
  // 1) 벤치 휴식 (2명)
  benches.slice(0, 2).forEach((bn, bi) => {
    const by = hFn(bn.x, bn.z);
    const pMesh = createDetailedPerson(makeLook(idx++, bi === 0 ? 'cup' : null));
    const offset = (bi % 2 === 0 ? -0.42 : 0.42);
    pMesh.position.set(bn.x + Math.cos(bn.rotY || 0) * offset, by - 0.16, bn.z - Math.sin(bn.rotY || 0) * offset);
    pMesh.rotation.y = bn.rotY || 0;
    worldGroup.add(pMesh);
    crowdAgents.push({ mesh: pMesh, mode: 'sit', baseY: pMesh.position.y, phase: idx * 1.1, speed: 1.0 + bi * 0.3 });
  });

  // 2) 마주 보고 수다 커플 2쌍 (4명)
  for (let pair = 0; pair < 2; pair++) {
    const center = pickSafePos(idx);
    const by = hFn(center.x, center.z);
    const ang = pair * 1.7 + 0.5;
    [-0.52, 0.52].forEach((side, si) => {
      const px = center.x + Math.cos(ang) * side, pz = center.z + Math.sin(ang) * side;
      const pMesh = createDetailedPerson(makeLook(idx++, si === 0 && pair === 1 ? 'cup' : null));
      pMesh.position.set(px, by, pz);
      pMesh.rotation.y = Math.atan2(center.x - px, center.z - pz);
      worldGroup.add(pMesh);
      if (si === 0) attachBubble(pMesh, lines[pair % lines.length]);
      crowdAgents.push({ mesh: pMesh, mode: 'chat', baseY: by, phase: idx * 1.4, speed: 1.3 + si * 0.4 });
    });
  }

  // 3) 나머지 12명: 셀카 / 환호점프 / 음료 / 하늘감상 / 자유 2D 산책 골고루 분배! (총 18명)
  const modes = ['stroll','selfie','cheer','drink','gaze','stroll','selfie','gaze','cheer','stroll','drink','gaze'];
  modes.forEach((mode, mi) => {
    const pt = pickSafePos(idx);
    const by = hFn(pt.x, pt.z);
    const prop = mode === 'selfie' ? 'phone' : (mode === 'drink' ? 'cup' : null);
    const pMesh = createDetailedPerson(makeLook(idx++, prop));
    pMesh.position.set(pt.x, by, pt.z);
    pMesh.rotation.y = Math.atan2(gazeTarget.x - pt.x, gazeTarget.z - pt.z) + (mode === 'selfie' ? Math.PI * 0.85 : (Math.random() - 0.5) * 0.6);
    worldGroup.add(pMesh);

    if (mi === 1 || mi === 4 || mi === 8) attachBubble(pMesh, lines[(mi + 1) % lines.length]);

    // 자유 2D 산책은 각자 다른 타원 반경·속도·방향!
    crowdAgents.push({
      mesh: pMesh, mode, baseX: pt.x, baseZ: pt.z, baseY: by,
      rx: 1.4 + (mi % 3) * 0.9, rz: 1.1 + ((mi + 1) % 3) * 0.85,
      dir: mi % 2 === 0 ? 1 : -1,
      phase: mi * 1.73 + Math.random() * 2,
      speed: 0.35 + (mi % 5) * 0.11,
      bFn, hFn, swimFn
    });
  });
}

// =================================================
// 🌲 11번 자연물 다양화 빌더 (도시별 고유 수종·높이·기울기·색상 변주!)
// =================================================
function createDiverseTree(species = 'korean_pine', seed = 1) {
  const r = (k) => { const s = Math.sin(seed * 91.7 + k * 47.3) * 43758.5453; return s - Math.floor(s); };
  const sc = 0.82 + r(1) * 0.52;
  const leanX = (r(2) - 0.5) * 0.16, leanZ = (r(3) - 0.5) * 0.16;
  const g = new THREE.Group();

  if (species === 'korean_pine') {
    // 굽은 동해 해송(소나무)
    const trM = new THREE.MeshStandardMaterial({ color: 0x6b4228, roughness: 0.95 });
    const tr1 = at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.8, 8), trM), 0, 0.9, 0); tr1.rotation.z = leanX * 1.8; g.add(tr1);
    const tr2 = at(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 1.5, 8), trM), -leanX * 1.2, 2.2, 0); tr2.rotation.z = -leanX * 1.2; g.add(tr2);
    const greens = [0x1f5c3a, 0x266b43, 0x1b4f32];
    [[0,3.2,0,1.45,0.65],[-0.8,2.6,0.3,1.0,0.5],[0.75,2.8,-0.25,1.05,0.52]].forEach(([x,y,z,rad,sy], i) => {
      const pad = at(new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), new THREE.MeshStandardMaterial({ color: greens[(i + Math.floor(seed)) % 3], roughness: 0.9 })), x, y, z);
      pad.scale.set(1.25, sy, 1.15); pad.castShadow = true; g.add(pad);
    });
  } else if (species === 'cypress') {
    // 아리산 거대 삼나무(높고 웅장한 숲)
    const trM = new THREE.MeshStandardMaterial({ color: 0x543422, roughness: 0.95 });
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 2.8, 9), trM), 0, 1.4, 0));
    const cols = [0x1b4332, 0x22543d, 0x2d6a4f];
    [[1.6,2.6,2.8],[1.3,2.5,4.3],[0.95,2.3,5.7],[0.6,1.9,6.9]].forEach(([rad,h,y], i) => {
      const c = at(new THREE.Mesh(new THREE.ConeGeometry(rad, h, 9), new THREE.MeshStandardMaterial({ color: cols[(i + Math.floor(seed)) % 3], roughness: 0.9 })), 0, y, 0);
      c.castShadow = true; g.add(c);
    });
  } else if (species === 'alpine_fir') {
    // 스위스 설산 전나무
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0x4d3222 })), 0, 0.6, 0));
    [[1.45,2.1,1.7],[1.12,1.9,2.9],[0.76,1.6,4.0]].forEach(([rad,h,y], i) => {
      g.add(at(new THREE.Mesh(new THREE.ConeGeometry(rad, h, 8), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x1d4736 : 0x255742, roughness: 0.9 })), 0, y, 0));
      g.add(at(new THREE.Mesh(new THREE.ConeGeometry(rad * 0.78, h * 0.45, 8), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.8 })), 0, y + h * 0.28, 0));
    });
  } else if (species === 'sakura') {
    // 후지산 벚꽃나무 (연분홍·진분홍 변주)
    const pink = [0xf9a8d4, 0xfbcfe8, 0xf472b6][Math.floor(r(4) * 3)];
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 2.3, 8), new THREE.MeshStandardMaterial({ color: 0x4a352e })), 0, 1.15, 0));
    [[0,3.2,0,1.25],[-0.95,2.85,0.35,0.92],[0.95,2.95,-0.25,0.98],[0.15,3.4,0.7,0.82]].forEach(([x,y,z,rad]) => {
      const bl = at(new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), new THREE.MeshStandardMaterial({ color: pink, roughness: 0.85 })), x, y, z);
      bl.castShadow = true; g.add(bl);
    });
  } else if (species === 'autumn_plane') {
    // 파리 몽마르트르 플라타너스 가로수
    const col = [0xc28a3a, 0xa86c2c, 0xd4a34a][Math.floor(r(5) * 3)];
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 2.6, 8), new THREE.MeshStandardMaterial({ color: 0x6b5c4d })), 0, 1.3, 0));
    [[0,3.4,0,1.25],[-0.75,3.0,0.4,0.85],[0.8,3.1,-0.3,0.9]].forEach(([x,y,z,rad]) => g.add(at(new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })), x, y, z)));
  } else if (species === 'bougainvillea') {
    // 산토리니 부겐빌레아
    const col = [0xe63980, 0xd946ef, 0xf43f5e][Math.floor(r(6) * 3)];
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.2, 6), new THREE.MeshStandardMaterial({ color: 0x5c4033 })), 0, 0.6, 0));
    [[0,1.4,0,0.85],[-0.55,1.2,0.3,0.6],[0.55,1.3,-0.2,0.65]].forEach(([x,y,z,rad]) => g.add(at(new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })), x, y, z)));
  } else if (species === 'palm') {
    // 발리 곡선 야자수
    const bend = 0.08 + r(7) * 0.16;
    const tr = at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 4.5, 8), new THREE.MeshStandardMaterial({ color: 0x7c583c })), 0, 2.25, 0); tr.rotation.z = bend; g.add(tr);
    const lm = new THREE.MeshStandardMaterial({ color: r(8) > 0.5 ? 0x2f7d3a : 0x3f9142, side: THREE.DoubleSide });
    for (let i = 0; i < 7; i++) {
      const a = (Math.PI * 2 / 7) * i + r(9);
      const l = at(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 2.15), lm), -bend * 2.2 + Math.sin(a) * 0.9, 4.45, Math.cos(a) * 0.9);
      l.rotation.y = a; l.rotation.x = 0.44; g.add(l);
    }
  } else {
    // 안데스·지중해 올리브/고산 나무
    const col = species === 'olive' ? 0x6b8e6b : 0x3b7a42;
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 2.0, 8), new THREE.MeshStandardMaterial({ color: 0x6b5344 })), 0, 1.0, 0));
    [[0,2.7,0,1.05],[-0.7,2.4,0.25,0.75],[0.7,2.5,-0.2,0.8]].forEach(([x,y,z,rad]) => g.add(at(new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })), x, y, z)));
  }

  g.rotation.set(leanX, r(10) * Math.PI * 2, leanZ);
  g.scale.setScalar(sc);
  return g;
}

// 하위 호환용 래퍼
function createPineTree(snowy = false, sc = 1) { const t = createDiverseTree(snowy ? 'alpine_fir' : 'korean_pine', Math.random() * 99); t.scale.setScalar(sc); return t; }
function createLushTree(col = 0x3b7a42, sc = 1) {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 2.4, 8), new THREE.MeshStandardMaterial({ color: 0x5c3d2e })), 0, 1.2, 0));
  [[0,3.2,0,1.2],[-0.85,2.8,0.3,0.85],[0.85,2.9,-0.3,0.9],[0.2,3.0,0.8,0.8]].forEach(([x,y,z,r]) => { const l = at(new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })), x, y, z); l.castShadow = true; g.add(l); });
  g.scale.setScalar(sc); return g;
}
function createPalmTree() { return createDiverseTree('palm', Math.random() * 99); }

// =================================================
// 공용 프롭 · 파티클 · 날씨 제어 · 세레모니
// =================================================
function createSunriseSun(x, y, z, col = 0xffb74d) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(6.4, 22, 18), new THREE.MeshBasicMaterial({ color: col, fog: false })));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(9.0, 20, 16), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.24, fog: false })));
  at(g, x, y, z); worldGroup.add(g); ceremonyObjs.sun = g; return g;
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
    const nr = at(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0xf97316 })), 0, 1.25, 0.42); nr.rotation.x = Math.PI / 2; g.add(nr);
    const sc = at(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 16), new THREE.MeshStandardMaterial({ color: 0xd62828 })), 0, 0.96, 0); sc.rotation.x = Math.PI / 2; g.add(sc);
  } else if (type === 'seagull') {
    const wm = new THREE.MeshStandardMaterial({ color: 0xf8fafc });
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), wm), 0, 0.22, 0));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.16), wm), 0, 0.26, 0));
    const beak = at(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), new THREE.MeshStandardMaterial({ color: 0xf59e0b })), 0, 0.24, 0.22); beak.rotation.x = Math.PI / 2; g.add(beak);
  } else {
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
  m.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: col })));
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.024, 8, 20), new THREE.MeshBasicMaterial({ color: 0xfff8dc })); r.rotation.x = Math.PI / 2; m.add(r);
  return m;
}
function registerNameplate(obj3d, badge, name, isMe = false, yOffset = 2.45) {
  const el = document.createElement('div'); el.className = 'nameplate' + (isMe ? ' me-plate' : '');
  el.innerHTML = `<span class="np-badge">${badge}</span><span>${name}</span>`;
  document.getElementById('nameplate-layer').appendChild(el);
  nameplates.push({ obj3d, el, yOffset, isMe });
}
function createClimbStairs(x, zStart, zEnd, width, yStart, yEnd, steps, stepCol, railCol) {
  const sm = new THREE.MeshStandardMaterial({ color: stepCol, roughness: 0.85 }), rm = new THREE.MeshStandardMaterial({ color: railCol, roughness: 0.6 });
  const dz = (zEnd - zStart) / steps, dy = (yEnd - yStart) / steps;
  for (let i = 0; i < steps; i++) {
    const z = zStart + dz * (i + 0.5), y = yStart + dy * (i + 1);
    const st = at(new THREE.Mesh(new THREE.BoxGeometry(width, y + 0.6, Math.abs(dz) + 0.14), sm), x, (y - 0.6) / 2, z); st.receiveShadow = true; worldGroup.add(st);
    if (i % 3 === 0) [-width / 2 + 0.12, width / 2 - 0.12].forEach(ox => {
      worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.15, 8), rm), x + ox, y + 0.55, z));
      worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe49e })), x + ox, y + 1.18, z));
    });
  }
}
function addSpotInteractable(cfg) {
  const m = at(createMarker(cfg.markerCol || 0xff8fab), cfg.pos.x, cfg.pos.y + (cfg.markerY || 1.7), cfg.pos.z);
  worldGroup.add(m); interactables.push(Object.assign(cfg, { marker: m }));
}
function createParticles(col, count = 200) {
  if (snowPoints) { worldGroup.remove(snowPoints); snowPoints = null; }
  const geo = new THREE.BufferGeometry(), p = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { p[i*3] = (Math.random()-0.5)*46; p[i*3+1] = Math.random()*24; p[i*3+2] = (Math.random()-0.5)*52; }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  snowPoints = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size: 0.18, transparent: true, opacity: 0.88 }));
  worldGroup.add(snowPoints);
}
function setSpotWeather(mode) {
  if (mode === 'snow') {
    createParticles(0xffffff, 260);
    showToast('❄️ 하늘에서 포근한 새해 눈송이가 내리기 시작했어요!');
  } else if (mode === 'clear') {
    if (snowPoints) { worldGroup.remove(snowPoints); snowPoints = null; }
    showToast('🌤️ 구름과 눈이 걷히며 하늘이 맑게 개었어요!');
  } else if (mode === 'fireworks') {
    spawnSkyFireworks(playerPos.x, playerPos.y + 12, playerPos.z - 16);
  }
}
function spawnConfettiBurst(ox = 0, oy = 2.4, oz = 0, count = 55) {
  const cols = [0xffe066, 0xff595e, 0x1982c4, 0x8ac926, 0xc084fc, 0xff924c];
  for (let i = 0; i < count; i++) {
    const m = at(new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.14), new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide })), ox, oy, oz);
    worldGroup.add(m);
    const a = Math.random() * Math.PI * 2, sp = 0.06 + Math.random() * 0.16;
    confettiParticles.push({ m, vx: Math.cos(a) * sp, vy: 0.14 + Math.random() * 0.22, vz: Math.sin(a) * sp, rv: (Math.random() - 0.5) * 0.3, life: 2.8 });
  }
}
function spawnSkyFireworks(ox = 0, oy = 15, oz = -24) {
  const cols = [0xffe066, 0xff6b6b, 0x56cfe1, 0xc084fc, 0x86efac, 0xf4a261];
  for (let b = 0; b < 3; b++) {
    const col = cols[Math.floor(Math.random() * cols.length)];
    const cx = ox + (Math.random() - 0.5) * 14, cy = oy + Math.random() * 6, cz = oz + (Math.random() - 0.5) * 6;
    for (let i = 0; i < 24; i++) {
      const m = at(new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), new THREE.MeshBasicMaterial({ color: col })), cx, cy, cz);
      const a = Math.random() * Math.PI * 2, el = (Math.random() - 0.5) * Math.PI, sp = 0.12 + Math.random() * 0.2;
      worldGroup.add(m); fwParticles.push({ m, vx: Math.cos(a) * Math.cos(el) * sp, vy: Math.sin(el) * sp + 0.08, vz: Math.sin(a) * Math.cos(el) * sp, life: 1.0 });
    }
  }
}
function triggerSpotCeremony3D(spotId) {
  spawnSkyFireworks(playerPos.x, playerPos.y + 8, playerPos.z - 14);
  spawnConfettiBurst(playerPos.x, playerPos.y + 2.5, playerPos.z - 1.5, 40);
  if (ceremonyObjs.sun) ceremonyObjs.sunRising = true;
  if (ceremonyObjs.skyLantern) ceremonyObjs.lanternRising = true;
  if (ceremonyObjs.candles) ceremonyObjs.candles.forEach(c => { c.visible = true; });
  if (ceremonyObjs.bell) ceremonyObjs.bellSwing = 3.5;
  if (typeof ceremonyObjs.onCeremony === 'function') ceremonyObjs.onCeremony();
  triggerFlash();
}

// =================================================
// 🌍 고디테일 3D 세계 대륙 지구본 (2048x1024 완료본 유지!)
// =================================================
function latLonToVec3(lat, lon, r) {
  const phi = (90 - lat) * Math.PI / 180, theta = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}
function drawPolyLL(ctx, pts, fill, stroke) {
  ctx.beginPath();
  pts.forEach(([lat, lon], i) => {
    const x = ((lon + 180) / 360) * 2048, y = ((90 - lat) / 180) * 1024;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

function buildGlobe3D() {
  globeGroup = new THREE.Group(); scene.add(globeGroup);
  const sg = new THREE.BufferGeometry(), sp = new Float32Array(550 * 3);
  for (let i = 0; i < 550; i++) { sp[i*3]=(Math.random()-0.5)*95; sp[i*3+1]=(Math.random()-0.5)*65; sp[i*3+2]=-10 - Math.random()*55; }
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  globeGroup.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xfff3c4, size: 0.14 })));

  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
  const ctx = c.getContext('2d');
  const ocean = ctx.createLinearGradient(0, 0, 0, 1024);
  ocean.addColorStop(0, '#0a223d'); ocean.addColorStop(0.5, '#124670'); ocean.addColorStop(1, '#0a223d');
  ctx.fillStyle = ocean; ctx.fillRect(0, 0, 2048, 1024);
  ctx.strokeStyle = 'rgba(255,224,130,0.14)'; ctx.lineWidth = 1.5;
  for (let x = 0; x < 2048; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke(); }
  for (let y = 0; y < 1024; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(2048, y); ctx.stroke(); }

  const edge = 'rgba(255,236,179,0.45)';
  drawPolyLL(ctx, [[70,-165],[72,-140],[69,-95],[62,-78],[55,-60],[44,-66],[38,-74],[25,-81],[30,-94],[18,-96],[10,-83],[14,-88],[20,-105],[32,-117],[49,-124],[58,-136],[60,-162]], '#3a7d58', edge);
  drawPolyLL(ctx, [[82,-35],[76,-18],[64,-38],[60,-46],[72,-56],[80,-62]], '#dde8f0', edge);
  drawPolyLL(ctx, [[12,-72],[10,-62],[2,-50],[-10,-36],[-23,-43],[-35,-54],[-54,-68],[-44,-75],[-18,-71],[-4,-81]], '#438956', edge);
  drawPolyLL(ctx, [[71,28],[62,32],[52,24],[45,28],[40,26],[37,22],[41,14],[43,6],[37,-9],[43,-9],[49,-4],[53,5],[58,10],[68,14]], '#4d8a60', edge);
  drawPolyLL(ctx, [[58,-5],[58,0],[50,1],[51,-5]], '#4d8a60', edge);
  drawPolyLL(ctx, [[37,-6],[36,10],[32,32],[12,44],[0,42],[-16,40],[-34,26],[-34,18],[-18,12],[4,9],[6,-8],[15,-17],[28,-12]], '#6d8a4b', edge);
  drawPolyLL(ctx, [[-12,49],[-25,47],[-25,44],[-15,46]], '#528046', edge);
  drawPolyLL(ctx, [[68,32],[74,80],[72,135],[66,174],[58,158],[52,140],[42,131],[39,122],[31,122],[22,114],[10,106],[1,103],[12,98],[22,88],[8,77],[22,68],[25,58],[14,48],[26,35],[36,36],[41,28],[52,36]], '#3f7c58', edge);
  drawPolyLL(ctx, [[41,125],[40,129],[35,129],[35,126],[38,125]], '#58a368', edge);
  drawPolyLL(ctx, [[44,142],[40,141],[35,140],[33,130],[36,136]], '#58a368', edge);
  drawPolyLL(ctx, [[25.3,121.6],[22.0,120.8],[23.5,120.1]], '#ffd166', edge);
  drawPolyLL(ctx, [[-6,106],[-8,116],[-8,120],[-5,112]], '#58a368', edge);
  drawPolyLL(ctx, [[18,120],[14,122],[8,126],[10,122]], '#58a368', edge);
  drawPolyLL(ctx, [[-12,132],[-16,146],[-28,153],[-38,145],[-34,116],[-22,114]], '#8c7e4f', edge);
  drawPolyLL(ctx, [[-36,174],[-45,168],[-43,172]], '#4d8a60', edge);
  drawPolyLL(ctx, [[-72,-180],[-72,180],[-90,180],[-90,-180]], '#e8f1f8', null);

  ctx.fillStyle = 'rgba(255,224,130,0.85)';
  [[37.5,127],[40.7,-74],[48.8,2.3],[35.6,139.7],[25,121.5],[51.5,-0.1],[41,-74],[34,-118],[-34,-58],[1.3,103.8],[-33.8,151.2],[30,31],[28,77]].forEach(([lat, lon]) => {
    const x = ((lon + 180) / 360) * 2048, y = ((90 - lat) / 180) * 1024;
    ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill();
  });

  earthMesh = new THREE.Mesh(new THREE.SphereGeometry(3.25, 42, 36), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), roughness: 0.55, metalness: 0.1 }));
  globeGroup.add(earthMesh);
  globeGroup.add(new THREE.Mesh(new THREE.SphereGeometry(3.48, 28, 24), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.15, side: THREE.BackSide })));

  WORLD_SPOTS.forEach(s => {
    const pos = latLonToVec3(s.lat, s.lon, 3.33);
    earthMesh.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffe066 })), pos.x, pos.y, pos.z));
    earthMesh.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff6b6b, transparent: true, opacity: 0.35 })), pos.x, pos.y, pos.z));
  });
  focusGlobeOn(WORLD_SPOTS[0]);
}

function focusGlobeOn(spot) {
  const theta = (spot.lon + 180) * Math.PI / 180;
  globeTargetYaw = Math.PI / 2 - theta;
  globeTargetPitch = Math.max(-0.6, Math.min(0.6, spot.lat * Math.PI / 180 * 0.72));
  globeHoldTimer = 4.5;
}

// =================================================
// 코어 실행 · 진입 · 입력 · 미니맵 · 애니메이션
// =================================================
function initCore3D() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 260);
  renderer = new THREE.WebGLRenderer({ antialias: true });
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
  scene.fog = null; document.getElementById('nameplate-layer').innerHTML = ''; camera.clearViewOffset();
}

function enterSpot3D(spot) {
  inGlobe = false; globeGroup.visible = false; worldGroup.visible = true;
  while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
  if (playerGroup) scene.remove(playerGroup);
  document.getElementById('nameplate-layer').innerHTML = '';
  nameplates = []; interactables = []; fwParticles = []; confettiParticles = [];
  snowPoints = null; ceremonyObjs = {}; crowdAgents = []; window.PLACE_ANIMS = []; nearTarget = null;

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
  if (nearTarget.type === 'npc') openChatWithLocal();
  else if (nearTarget.type === 'wish') openWishModal();
  else if (nearTarget.type === 'mission') {
    const p = State.spots[currentSpot.id], isNew = !p.mission; p.mission = true;
    playSfx('good'); triggerFlash();
    let customMsg = null;
    if (typeof nearTarget.onMission === 'function') customMsg = nearTarget.onMission();
    if (isNew) addScore(100, `${currentSpot.name} 미션 완료!`);
    showToast(`🎉 ${customMsg || nearTarget.doneMsg || currentSpot.missionLabel + ' 완료!'}`);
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
    if (inGlobe) { globeHoldTimer = 3.0; globeTargetYaw += (e.clientX - lx) * 0.008; globeTargetPitch = Math.max(-0.8, Math.min(0.8, globeTargetPitch + (e.clientY - ly) * 0.006)); }
    else camYaw -= (e.clientX - lx) * 0.007;
    lx = e.clientX; ly = e.clientY;
  });
  dom.addEventListener('wheel', e => { if (!inGlobe && !inChat) camDist = Math.max(3.6, Math.min(13, camDist + e.deltaY * 0.004)); }, { passive: true });

  let cTid = null, ltx = 0;
  dom.addEventListener('touchstart', e => { if (inChat) return; for (const t of e.changedTouches) if (cTid === null) { cTid = t.identifier; ltx = t.clientX; } }, { passive: true });
  dom.addEventListener('touchmove', e => { if (inChat) return; for (const t of e.changedTouches) if (t.identifier === cTid) { if (inGlobe) { globeHoldTimer = 3.0; globeTargetYaw += (t.clientX - ltx) * 0.01; } else camYaw -= (t.clientX - ltx) * 0.009; ltx = t.clientX; } }, { passive: true });
  dom.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === cTid) cTid = null; });

  const jz = document.getElementById('joy-zone'), jk = document.getElementById('joy-knob');
  let jTid = null, jM = false, maxR = 36;
  const upd = (cx, cy) => { const r = jz.getBoundingClientRect(); let dx = cx - (r.left + r.width/2), dy = cy - (r.top + r.height/2), d = Math.hypot(dx, dy); if (d > maxR) { dx = dx/d*maxR; dy = dy/d*maxR; } jk.style.transform = `translate(${dx}px,${dy}px)`; joyVec.x = dx/maxR; joyVec.y = dy/maxR; };
  const rst = () => { jk.style.transform = 'translate(0,0)'; joyVec.x = 0; joyVec.y = 0; };
  jz.addEventListener('touchstart', e => { e.stopPropagation(); jTid = e.changedTouches[0].identifier; upd(e.changedTouches[0].clientX, e.changedTouches[0].clientY); }, { passive: true });
  jz.addEventListener('touchmove', e => { e.stopPropagation(); for (const t of e.changedTouches) if (t.identifier === jTid) upd(t.clientX, t.clientY); }, { passive: true });
  jz.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === jTid) { jTid = null; rst(); } });
  jz.addEventListener('mousedown', e => { e.stopPropagation(); jM =
