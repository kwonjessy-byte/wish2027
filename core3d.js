// =================================================
// core3d.js · 정밀 세계 대륙 3D 지구본 + 진짜 롱패딩/풍성한 헤어 제씨 + 풀디테일 NPC + 10도시 북적이는 군중!
// =================================================
function at(o, x, y, z) { o.position.set(x, y, z); return o; }

window.PLACE_BUILDERS = {};
window.PLACE_HEIGHT = {};
window.PLACE_BOUNDS = {};
window.PLACE_SWIM = {};
window.PLACE_ANIMS = [];

let scene, camera, renderer, globeGroup, earthMesh, worldGroup, playerGroup;
let leftLeg, rightLeg, leftArm, rightArm, nameplates = [], interactables = [], nearTarget = null;
let fwParticles = [], snowPoints = null, ceremonyObjs = {}, crowdAgents = [];
let inGlobe = true, globeYaw = 0, globePitch = 0.25, globeTargetYaw = -2.25, globeTargetPitch = 0.42, globeHoldTimer = 0;

const keys = {}, joyVec = { x: 0, y: 0 };
let camYaw = 0, camDist = 6.6, playerPos = new THREE.Vector3(), playerYaw = Math.PI;
let isSprinting = false, velY = 0, isGrounded = true, walkCycle = 0;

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
  ctx.fillStyle = fg; ctx.font = `bold ${Math.round(h * 0.23)}px sans-serif`; ctx.fillText(t1, w / 2, t2 ? h * 0.36 : h * 0.5);
  if (t2) { ctx.fillStyle = '#ffffff'; ctx.font = `bold ${Math.round(h * 0.15)}px sans-serif`; ctx.fillText(t2, w / 2, h * 0.68); }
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
// 👗 10개국 제씨 의상 (풍성한 헤어 고정 + 진짜 까만 롱패딩 + 대머리 모자 제거!)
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
    ctx.fillStyle = '#9ca3af'; ctx.fillRect(126, 0, 4, 256); // 지퍼 라인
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

// 풍성한 헤어 빌더 (대머리 방지! 앞머리 + 윗머리 + 뒷단발 + 옆머리!)
function buildFullHair(colorHex = 0x261c18, style = 'bob') {
  const hg = new THREE.Group(), hm = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.78 });
  // 정수리 + 뒤통수 꽉 채운 헤어 돔
  const top = at(new THREE.Mesh(new THREE.SphereGeometry(0.258, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), hm), 0, 1.88, -0.02);
  hg.add(top);
  // 앞머리 (이마를 자연스럽게 감싸서 절대 대머리처럼 안 보임!)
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
    // 🖤 진짜 폭신폭신한 한국 까만 롱패딩! (쿠션 퀼팅 5단 + 은색 지퍼 + 하이넥 칼라!)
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
    // 중앙 은색 지퍼 & 주머니
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.05, 0.03), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7 })), 0, 0.98, 0.255));
    // 뒤에 달린 폭신한 패딩 후드!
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
    // 패딩 팔 퀼팅 디테일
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

  // 얼굴 + 풍성한 헤어 항상 장착!
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 10), skin), 0, 1.64, 0));
  const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.245, 24, 24), skin), 0, 1.86, 0); head.castShadow = true; g.add(head);
  [-0.085, 0.085].forEach(ex => {
    const e = at(new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshBasicMaterial({ color: 0x1a120e })), ex, 1.86, 0.23); e.scale.set(0.9, 1.15, 0.6); g.add(e);
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })), ex + 0.01, 1.875, 0.248));
    const bl = at(new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf2948d })), ex * 1.45, 1.805, 0.215); bl.scale.set(1.2, 0.65, 0.3); g.add(bl);
  });
  const sm = at(new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 8, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0xb84c4c })), 0, 1.79, 0.234); sm.rotation.z = Math.PI; g.add(sm);

  // 풍성한 단발 헤어 (모든 나라 공통 — 절대 대머리 안 됨!)
  g.add(buildFullHair(0x261c18, 'bob'));

  // 헤어 위에 예쁘게 얹는 모자/장식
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
// 👥 양팔·다리·구두·표정·헤어 완벽 구현! NPC & 연말 북적이는 군중 빌더!
// =================================================
function createDetailedPerson(look) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: look.skin || 0xebb991, roughness: 0.72 });
  const sm = new THREE.MeshStandardMaterial({ color: look.shirt, roughness: 0.75 });
  const pm = new THREE.MeshStandardMaterial({ color: look.pants, roughness: 0.85 });
  const shoeM = new THREE.MeshStandardMaterial({ color: 0x221f1e, roughness: 0.65 });

  // 다리 + 신발
  const lLeg = new THREE.Group(); lLeg.position.set(-0.12, 0.88, 0);
  lLeg.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.76, 12), pm), 0, -0.42, 0));
  lLeg.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.24), shoeM), 0, -0.82, 0.04)); g.add(lLeg);
  const rLeg = new THREE.Group(); rLeg.position.set(0.12, 0.88, 0);
  rLeg.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.76, 12), pm), 0, -0.42, 0));
  rLeg.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.24), shoeM), 0, -0.82, 0.04)); g.add(rLeg);

  // 상체 코트/니트 + 칼라/스카프
  const body = at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, look.coat ? 0.28 : 0.24, look.coat ? 0.96 : 0.78, 16), sm), 0, look.coat ? 1.12 : 1.2, 0); body.castShadow = true; g.add(body);
  if (look.scarf) { const sc = at(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.05, 8, 18), new THREE.MeshStandardMaterial({ color: look.scarf })), 0, 1.56, 0); sc.rotation.x = Math.PI / 2; g.add(sc); }

  // 양팔 + 소매 + 손! (절대 팔 누락 없음!)
  const lArm = new THREE.Group(); lArm.position.set(-0.27, 1.48, 0);
  const laMesh = at(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.52, 12), sm), -0.03, -0.24, 0); laMesh.rotation.z = 0.14; laMesh.castShadow = true; lArm.add(laMesh);
  lArm.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), skin), -0.06, -0.5, 0)); g.add(lArm);

  const rArm = new THREE.Group(); rArm.position.set(0.27, 1.48, 0);
  const raMesh = at(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, 0.52, 12), sm), 0.03, -0.24, 0); raMesh.rotation.z = -0.14; raMesh.castShadow = true; rArm.add(raMesh);
  rArm.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), skin), 0.06, -0.5, 0)); g.add(rArm);

  // 목, 머리, 귀, 눈(흰 반짝이!), 볼터치, 미소, 풍성한 헤어!
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 10), skin), 0, 1.62, 0));
  const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 20), skin), 0, 1.84, 0); head.castShadow = true; g.add(head);
  [-0.078, 0.078].forEach(ex => {
    const e = at(new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1a120e })), ex, 1.84, 0.215); e.scale.set(0.9, 1.15, 0.6); g.add(e);
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })), ex + 0.009, 1.852, 0.232));
    const bl = at(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf2948d })), ex * 1.45, 1.79, 0.205); bl.scale.set(1.2, 0.6, 0.3); g.add(bl);
  });
  const smile = at(new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 8, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0x9b3e36 })), 0, 1.77, 0.22); smile.rotation.z = Math.PI; g.add(smile);
  g.add(buildFullHair(look.hair || 0x261c18, look.hairStyle || 'bob'));

  g.userData.limbs = { lLeg, rLeg, lArm, rArm };
  return g;
}

function createNPC(look, spot, pos, rot = 0) {
  const fullLook = Object.assign({ coat: true, scarf: 0xf4a261, hairStyle: ['us','fr','tw','jp','gr'].includes(spot.id) ? 'bob' : 'short' }, look);
  const g = createDetailedPerson(fullLook);
  g.position.copy(pos); g.rotation.y = rot; worldGroup.add(g);
  const m = at(createMarker(0xffe066), pos.x, pos.y + 2.55, pos.z); worldGroup.add(m);
  registerNameplate(g, spot.npc.badge, spot.npc.name, false, 2.38);
  interactables.push({ id: 'npc', type: 'npc', btn: `💬 ${spot.npc.name}과(와) 대화 [E]`, pos: pos.clone(), radius: 2.9, marker: m, mesh: g });
  return g;
}

// 🎉 모든 10개 도시에 북적이는 연말 관광객/현지인 군중 자동 배치!
const CROWD_PALETTES = {
  kr: [0x1c1e24, 0x2b303a, 0x8f2d21, 0x45505e, 0xe8ddc2],
  us: [0x991b1b, 0x15803d, 0x1d4ed8, 0xd97706, 0x3b2f2f],
  pe: [0xc93b2b, 0xe76f51, 0x2a9d8f, 0xe9c46a, 0x6b21a8],
  tw: [0xd97706, 0x2d6a4f, 0xe6d5b8, 0xb53d28, 0x334155],
  ch: [0x1d3557, 0xd62828, 0xf1faee, 0x457b9d, 0x6d597a],
  fr: [0xb88652, 0x7a1c28, 0x1f2937, 0x475569, 0xd6c7b2],
  gr: [0xfaf8f2, 0x38bdf8, 0xf472b6, 0x1d4ed8, 0xe9c46a],
  tr: [0xc25934, 0x2a9d8f, 0xe9c46a, 0x6d2e46, 0x264653],
  jp: [0x1e2d4f, 0xc93b4b, 0xf9a8d4, 0x4a5568, 0xd4a359],
  id: [0xf27457, 0x2a9d8f, 0xfacc15, 0x0ea5e9, 0xec4899]
};
const CROWD_LINES = {
  kr: ['🎵 아리랑 너무 좋다!', '2027 복 많이 받으세요!', '해 뜨기 직전이다!'],
  us: ['Happy 2027! 🎆', 'Love Jingle Bells!', '5, 4, 3, 2, 1!'],
  pe: ['¡Feliz Año!', '안데스 노래 최고!', '알파카 귀엽다!'],
  tw: ['新年快樂!', '望春風 오르골 좋다!', '천등 날려요!'],
  ch: ['Frohes neues Jahr!', 'Stille Nacht 🎶', '야호~!!'],
  fr: ['Bonne Année!', 'Joyeux Noël! 🕯️', '파리 최고!'],
  gr: ['Καλή Χρονιά!', '에게해 시원해!', '종소리 좋다~'],
  tr: ['Mutlu Yıllar!', '열기구 대박!', '소원 빌자!'],
  jp: ['あけおめ! 🎍', '사쿠라 멜로디 좋다!', '후지산 멋져!'],
  id: ['Selamat Tahun Baru!', '발리 가믈란 평화로워~', '바다 예쁘다!']
};

function spawnAutoFestiveCrowd(spot) {
  const pal = CROWD_PALETTES[spot.id] || CROWD_PALETTES.kr;
  const lines = CROWD_LINES[spot.id] || CROWD_LINES.kr;
  const isWarm = ['gr', 'id', 'pe'].includes(spot.id);
  const hFn = PLACE_HEIGHT[spot.id] || (() => 0.2);

  // 아래 광장 산책객 9명 + 10m 위 정상 전망대 해돋이 구경꾼 6명 = 총 15명 북적북적!
  for (let i = 0; i < 15; i++) {
    const onTop = i >= 9;
    const bx = onTop ? ((i - 9) - 2.5) * 2.4 : (Math.random() - 0.5) * 18;
    const bz = onTop ? -14.2 - Math.random() * 2.8 : 4.2 + Math.random() * 6.2;
    const by = hFn(bx, bz);
    const pMesh = createDetailedPerson({
      shirt: pal[i % pal.length],
      pants: isWarm ? 0x334155 : 0x1e2026,
      hair: [0x1c1714, 0x3b2820, 0x6b4f3a, 0x261c18][i % 4],
      hairStyle: i % 2 === 0 ? 'bob' : 'short',
      coat: !isWarm,
      scarf: !isWarm && i % 2 === 0 ? pal[(i + 2) % pal.length] : null
    });
    pMesh.position.set(bx, by, bz);
    pMesh.rotation.y = onTop ? Math.PI : Math.random() * Math.PI * 2;
    worldGroup.add(pMesh);

    // 4명마다 귀여운 연말 대사/노래 감상 말풍선 표시!
    if (i % 4 === 0) {
      const bubble = document.createElement('div');
      bubble.className = 'nameplate';
      bubble.style.fontSize = '9.5px';
      bubble.style.padding = '2px 7px';
      bubble.style.background = 'rgba(255,250,235,0.88)';
      bubble.textContent = lines[Math.floor(i / 4) % lines.length];
      document.getElementById('nameplate-layer').appendChild(bubble);
      nameplates.push({ obj3d: pMesh, el: bubble, yOffset: 2.38, isMe: false });
    }

    crowdAgents.push({
      mesh: pMesh, onTop, baseX: bx, baseZ: bz, by,
      phase: i * 1.3, range: onTop ? 0.45 : 2.2, speed: 0.4 + (i % 4) * 0.14
    });
  }
}

// =================================================
// 공용 프롭들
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
    at(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0xf97316 })), 0, 1.25, 0.42).rotation.x = Math.PI / 2;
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
function createParticles(col, count = 160) {
  const geo = new THREE.BufferGeometry(), p = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { p[i*3] = (Math.random()-0.5)*36; p[i*3+1] = Math.random()*22; p[i*3+2] = (Math.random()-0.5)*46; }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  snowPoints = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size: 0.17, transparent: true, opacity: 0.85 }));
  worldGroup.add(snowPoints);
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
  if (ceremonyObjs.sun) ceremonyObjs.sunRising = true;
  if (ceremonyObjs.skyLantern) ceremonyObjs.lanternRising = true;
  if (ceremonyObjs.candles) ceremonyObjs.candles.forEach(c => { c.visible = true; });
  if (ceremonyObjs.bell) ceremonyObjs.bellSwing = 3.5;
  triggerFlash();
}

// =================================================
// 🌍 고디테일 3D 세계 대륙 지구본 (2048×1024 실제 위경도 폴리곤!)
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
  // 깊은 바다 그라데이션 + 위경도 금빛 격자
  const ocean = ctx.createLinearGradient(0, 0, 0, 1024);
  ocean.addColorStop(0, '#0a223d'); ocean.addColorStop(0.5, '#124670'); ocean.addColorStop(1, '#0a223d');
  ctx.fillStyle = ocean; ctx.fillRect(0, 0, 2048, 1024);
  ctx.strokeStyle = 'rgba(255,224,130,0.14)'; ctx.lineWidth = 1.5;
  for (let x = 0; x < 2048; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke(); }
  for (let y = 0; y < 1024; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(2048, y); ctx.stroke(); }

  const edge = 'rgba(255,236,179,0.45)';
  // 북아메리카
  drawPolyLL(ctx, [[70,-165],[72,-140],[69,-95],[62,-78],[55,-60],[44,-66],[38,-74],[25,-81],[30,-94],[18,-96],[10,-83],[14,-88],[20,-105],[32,-117],[49,-124],[58,-136],[60,-162]], '#3a7d58', edge);
  // 그린란드
  drawPolyLL(ctx, [[82,-35],[76,-18],[64,-38],[60,-46],[72,-56],[80,-62]], '#dde8f0', edge);
  // 남아메리카
  drawPolyLL(ctx, [[12,-72],[10,-62],[2,-50],[-10,-36],[-23,-43],[-35,-54],[-54,-68],[-44,-75],[-18,-71],[-4,-81]], '#438956', edge);
  // 유럽
  drawPolyLL(ctx, [[71,28],[62,32],[52,24],[45,28],[40,26],[37,22],[41,14],[43,6],[37,-9],[43,-9],[49,-4],[53,5],[58,10],[68,14]], '#4d8a60', edge);
  // 영국
  drawPolyLL(ctx, [[58,-5],[58,0],[50,1],[51,-5]], '#4d8a60', edge);
  // 아프리카
  drawPolyLL(ctx, [[37,-6],[36,10],[32,32],[12,44],[0,42],[-16,40],[-34,26],[-34,18],[-18,12],[4,9],[6,-8],[15,-17],[28,-12]], '#6d8a4b', edge);
  // 마다가스카르
  drawPolyLL(ctx, [[-12,49],[-25,47],[-25,44],[-15,46]], '#528046', edge);
  // 아시아 (중동·인도·동남아·한국·시베리아 디테일!)
  drawPolyLL(ctx, [[68,32],[74,80],[72,135],[66,174],[58,158],[52,140],[42,131],[39,122],[31,122],[22,114],[10,106],[1,103],[12,98],[22,88],[8,77],[22,68],[25,58],[14,48],[26,35],[36,36],[41,28],[52,36]], '#3f7c58', edge);
  // 한반도 & 일본 & 대만 & 인도네시아 & 필리핀
  drawPolyLL(ctx, [[41,125],[40,129],[35,129],[35,126],[38,125]], '#58a368', edge);
  drawPolyLL(ctx, [[44,142],[40,141],[35,140],[33,130],[36,136]], '#58a368', edge);
  drawPolyLL(ctx, [[25.3,121.6],[22.0,120.8],[23.5,120.1]], '#ffd166', edge);
  drawPolyLL(ctx, [[-6,106],[-8,116],[-8,120],[-5,112]], '#58a368', edge);
  drawPolyLL(ctx, [[18,120],[14,122],[8,126],[10,122]], '#58a368', edge);
  // 호주 & 뉴질랜드 & 남극
  drawPolyLL(ctx, [[-12,132],[-16,146],[-28,153],[-38,145],[-34,116],[-22,114]], '#8c7e4f', edge);
  drawPolyLL(ctx, [[-36,174],[-45,168],[-43,172]], '#4d8a60', edge);
  drawPolyLL(ctx, [[-72,-180],[-72,180],[-90,180],[-90,-180]], '#e8f1f8', null);

  // 밤하늘 황금 도시 불빛 점들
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
    const pin = at(new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffe066 })), pos.x, pos.y, pos.z);
    earthMesh.add(pin);
    const halo = at(new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff6b6b, transparent: true, opacity: 0.35 })), pos.x, pos.y, pos.z);
    earthMesh.add(halo);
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
  camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 240);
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
  nameplates = []; interactables = []; fwParticles = []; snowPoints = null; ceremonyObjs = {};
  crowdAgents = []; window.PLACE_ANIMS = []; nearTarget = null;

  if (PLACE_BUILDERS[spot.id]) PLACE_BUILDERS[spot.id](spot);
  spawnAutoFestiveCrowd(spot); // 🎉 어느 도시를 가든 15명의 연말 인파 자동 배치!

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
    const p = State.spots[currentSpot.id], isNew = !p.mission; p.mission = true;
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
    if (inGlobe) { globeHoldTimer = 3.0; globeTargetYaw += (e.clientX - lx) * 0.008; globeTargetPitch = Math.max(-0.8, Math.min(0.8, globeTargetPitch + (e.clientY - ly) * 0.006)); }
    else camYaw -= (e.clientX - lx) * 0.007;
    lx = e.clientX; ly = e.clientY;
  });
  dom.addEventListener('wheel', e => { if (!inGlobe && !inChat) camDist = Math.max(3.6, Math.min(12, camDist + e.deltaY * 0.004)); }, { passive: true });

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
  jz.addEventListener('mousedown', e => { e.stopPropagation(); jM = true; upd(e.clientX, e.clientY); });
  window.addEventListener('mousemove', e => { if (jM) upd(e.clientX, e.clientY); });
  window.addEventListener('mouseup', () => { if (jM) { jM = false; rst(); } });
}

function getNextGoalObj() {
  if (!currentSpot) return null; const p = State.spots[currentSpot.id];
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
  } else { arrow.style.transform = 'rotate(0deg)'; distEl.textContent = '이 명소 완료! 지구본으로 이동해 보세요!'; }
  const cv = document.getElementById('minimap'); if (!cv) return;
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  ctx.fillStyle = '#0f1628'; ctx.fillRect(0, 0, W, H);
  const tx = x => ((x + 16) / 32) * W, ty = z => ((z + 24) / 38) * H;
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(tx(-12), ty(-20), tx(12) - tx(-12), ty(12) - ty(-20));
  interactables.forEach(it => { ctx.fillStyle = it.type === 'wish' ? '#ffe066' : it.type === 'mission' ? '#ff8fab' : '#38bdf8'; ctx.beginPath(); ctx.arc(tx(it.pos.x), ty(it.pos.z), 4.5, 0, 7); ctx.fill(); });
  ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(tx(playerPos.x), ty(playerPos.z), 4.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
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
  // 군중 산책 & 팔다리 흔들기!
  crowdAgents.forEach(c => {
    const nx = c.baseX + Math.sin(t * c.speed + c.phase) * c.range;
    const dx = nx - c.mesh.position.x;
    c.mesh.position.x = nx;
    c.mesh.position.y = c.by + (Math.abs(dx) > 0.002 ? Math.abs(Math.sin(t * 6 + c.phase)) * 0.03 : 0);
    if (!c.onTop && Math.abs(dx) > 0.001) c.mesh.rotation.y = dx > 0 ? Math.PI / 2 : -Math.PI / 2;
    const lb = c.mesh.userData.limbs;
    if (lb) {
      const sw = c.onTop ? Math.sin(t * 3 + c.phase) * 0.25 : Math.sin(t * 5 + c.phase) * 0.45;
      lb.lLeg.rotation.x = c.onTop ? 0 : sw; lb.rLeg.rotation.x = c.onTop ? 0 : -sw;
      lb.lArm.rotation.x = c.onTop ? -2.2 + sw : -sw * 0.7; lb.rArm.rotation.x = c.onTop ? -2.2 - sw : sw * 0.7;
    }
  });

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

  interactables.forEach((it, i) => {
    if (it.marker) {
      const p = State.spots[currentSpot.id];
      it.marker.visible = (it.type === 'npc' && !p.talked) || (it.type === 'mission' && !p.mission) || (it.type === 'wish' && !p.wished);
      it.marker.rotation.y = t * 2 + i; it.marker.position.y = it.pos.y + (it.markerY || (it.type === 'npc' ? 2.55 : 1.7)) + Math.sin(t * 3 + i) * 0.1;
    }
  });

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

    const hFn = PLACE_HEIGHT[currentSpot.id] || (() => 0.2), swimFn = PLACE_SWIM[currentSpot.id];
    const swimming = swimFn ? swimFn(playerPos.x, playerPos.z) : false, gy = hFn(playerPos.x, playerPos.z);
    if (swimming) { playerPos.y += (gy - 0.55 + Math.sin(t * 4) * 0.08 - playerPos.y) * 0.2; isGrounded = true; velY = 0; }
    else if (!isGrounded || playerPos.y > gy + 0.05) { velY -= 17.5 * dt; playerPos.y += velY * dt; if (playerPos.y <= gy) { playerPos.y = gy; velY = 0; isGrounded = true; } }
    else playerPos.y += (gy - playerPos.y) * 0.32;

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

  const v = new THREE.Vector3();
  nameplates.forEach(np => {
    if (inChat && !np.isMe) { np.el.style.display = 'none'; return; }
    np.obj3d.getWorldPosition(v);
    if (v.distanceTo(camera.position) > 26) { np.el.style.display = 'none'; return; }
    v.y += np.yOffset; v.project(camera);
    if (v.z > 1) { np.el.style.display = 'none'; return; }
    np.el.style.display = 'flex';
    np.el.style.left = `${(v.x * 0.5 + 0.5) * window.innerWidth}px`;
    np.el.style.top = `${(-v.y * 0.5 + 0.5) * window.innerHeight}px`;
  });

  renderer.render(scene, camera);
}

window.addEventListener('DOMContentLoaded', initCore3D);
