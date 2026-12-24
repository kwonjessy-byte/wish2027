// =================================================
// places_1.js · 초고밀도 명소 1~3 (정동진 · 뉴욕 타임스퀘어 · 마추픽추)
// =================================================

function _climbY(z, z0 = 2, z1 = -12, y0 = 0.2, y1 = 10.0) {
  if (z >= z0) return y0;
  if (z <= z1) return y1;
  return y0 + ((z0 - z) / (z0 - z1)) * (y1 - y0);
}
function _climbBounds(x, z) {
  const low = Math.abs(x) <= 11.6 && z >= 1.6 && z <= 11.6;
  const stair = Math.abs(x) <= 2.35 && z >= -12.6 && z <= 2.4;
  const top = Math.abs(x) <= 8.2 && z >= -19.8 && z <= -11.4;
  return low || stair || top;
}

// =================================================
// 1. 🇰🇷 한국 정동진 (한옥역·모래시계·바다열차·고현정소나무·빨간등대·떡국포차·10m 일출전망대)
// =================================================
PLACE_HEIGHT.kr = (x, z) => _climbY(z);
PLACE_BOUNDS.kr = (x, z) => _climbBounds(x, z);

PLACE_BUILDERS.kr = (spot) => {
  scene.fog = new THREE.FogExp2(0x3a2c44, 0.0085);
  worldGroup.add(createSkyDome([[0,'#0e1529'],[0.32,'#34294f'],[0.62,'#b85c52'],[0.84,'#ffb067'],[1,'#243d54']]));
  worldGroup.add(new THREE.HemisphereLight(0xffd0a8, 0x2a3142, 0.85));
  const sun = at(new THREE.DirectionalLight(0xffa45b, 1.35), 22, 16, -24); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -22; sun.shadow.camera.right = 22; sun.shadow.camera.top = 24; sun.shadow.camera.bottom = -28; worldGroup.add(sun);

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.8;

  // 수평선 동해 바다 + 떠오르는 첫 태양!
  const sea = at(new THREE.Mesh(new THREE.PlaneGeometry(160, 120), new THREE.MeshStandardMaterial({ color: 0x1a5373, roughness: 0.18, metalness: 0.45 })), 0, -0.35, -52);
  sea.rotation.x = -Math.PI / 2; worldGroup.add(sea);
  const waveFoam = at(new THREE.Mesh(new THREE.PlaneGeometry(90, 0.9), new THREE.MeshBasicMaterial({ color: 0xfde6d2, transparent: true, opacity: 0.5 })), 0, -0.3, -22);
  waveFoam.rotation.x = -Math.PI / 2; worldGroup.add(waveFoam);
  createSunriseSun(0, 9.2, -78, 0xff7b3b);

  // 모래사장 & 광장 바닥
  const beach = at(new THREE.Mesh(new THREE.BoxGeometry(36, 0.4, 30), new THREE.MeshStandardMaterial({ map: makeTex('#d9c29c','#ccb188','#e5d2b3',10,8,'sand'), roughness: 0.95 })), 0, -0.1, 3.0); beach.receiveShadow = true; worldGroup.add(beach);
  const plaza = at(new THREE.Mesh(new THREE.BoxGeometry(24, 0.2, 11.5), new THREE.MeshStandardMaterial({ map: makeTex('#8c7f73','#7d7064','#6e6257',8,4,'tile') })), 0, 0.1, 7.2); plaza.receiveShadow = true; worldGroup.add(plaza);

  // 정동진역 (한옥 기와 지붕 + 나무 기둥 + 역명판)
  const stWall = at(new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.2, 3.4), new THREE.MeshStandardMaterial({ color: 0xebe2d0 })), -7.6, 1.8, 13.4); stWall.castShadow = true; worldGroup.add(stWall);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.55, 4.4), new THREE.MeshStandardMaterial({ color: 0x2c3e4c })), -7.6, 3.65, 13.4));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.7, 2.8), new THREE.MeshStandardMaterial({ color: 0x253542 })), -7.6, 4.25, 13.4));
  const krSign = at(new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.1), new THREE.MeshBasicMaterial({ map: makeSignTex('정 동 진 역', 'JEONGDONGJIN', '#1b3a4b', '#ffe082') })), -7.6, 2.75, 11.65); krSign.rotation.y = Math.PI; worldGroup.add(krSign);

  // 해돋이 바다열차 선로 + 달리는 기차!
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(70, 0.12, 2.4), new THREE.MeshStandardMaterial({ color: 0x4b4642 })), 0, 0.08, -1.6));
  const train = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const car = at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.2, 1.9), new THREE.MeshStandardMaterial({ color: i === 0 ? 0xc93b2b : 0xf1f5f9, roughness: 0.4 })), i * 7.2 - 7.2, 1.35, 0); car.castShadow = true; train.add(car);
    train.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 1.94), new THREE.MeshBasicMaterial({ color: 0xffe49e })), i * 7.2 - 7.2, 1.65, 0));
  }
  at(train, -18, 0.1, -1.6); worldGroup.add(train);

  // 거대 모래시계 조형물 (정동진 명물!)
  const hg = new THREE.Group(), gm = new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.6, roughness: 0.3 }), sandM = new THREE.MeshStandardMaterial({ color: 0xf4a261, transparent: true, opacity: 0.85 });
  hg.add(at(new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.24, 12, 32), gm), 0, 2.6, 0));
  const topCone = at(new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.7, 16), sandM), 0, 3.45, 0); topCone.rotation.x = Math.PI; hg.add(topCone);
  hg.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.7, 16), sandM), 0, 1.75, 0));
  worldGroup.add(at(hg, -8.2, 0.2, 5.2));

  // 빨간 등대 & 따뜻한 떡국/어묵 포장마차 (수증기 모락모락!)
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, 5.4, 14), new THREE.MeshStandardMaterial({ color: 0xc93524 })), 11.2, 2.8, -5.0));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.8, 12), new THREE.MeshBasicMaterial({ color: 0xffe49e })), 11.2, 5.9, -5.0));
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.9, 12), new THREE.MeshStandardMaterial({ color: 0x242424 })), 11.2, 6.7, -5.0));

  const stall = new THREE.Group();
  stall.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 1.6), new THREE.MeshStandardMaterial({ color: 0x6e442b })), 0, 0.5, 0));
  stall.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.2, 2.1), new THREE.MeshStandardMaterial({ color: 0xd97706 })), 0, 2.45, 0));
  stall.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.1, 0.72), new THREE.MeshBasicMaterial({ map: makeSignTex('해돋이 떡국 · 어묵', '따뜻한 새해 국물!', '#7f1d1d', '#fde047') })), 0, 2.05, 0.85));
  const steam = at(new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })), -0.4, 1.35, 0.2); stall.add(steam);
  worldGroup.add(at(stall, 7.6, 0.2, 5.2));

  // 고현정 소나무 & 주변 소나무 숲
  [[-10.5, 9.2, 1.25], [10.4, 8.8, 1.1], [-5.2, -3.6, 1.05], [5.8, -3.8, 1.15]].forEach(([x, z, s]) => worldGroup.add(at(createPineTree(false, s), x, 0.2, z)));

  // 10m 정동진 해돋이 전망대 & 계단
  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0x7a563c, 0xc93524);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.8, 10.2, 8.4), new THREE.MeshStandardMaterial({ map: makeTex('#4a4340','#3d3633','#5c5450',5,4,'brick') })), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.35, 8.8), new THREE.MeshStandardMaterial({ color: 0x8c6244 })), 0, 10.0, -15.8));
  // 정상 소원 종(타종) + 난간 + 망원경!
  const bellFrame = at(new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 0.3), new THREE.MeshStandardMaterial({ color: 0x5c3a21 })), -5.2, 11.6, -18.5); worldGroup.add(bellFrame);
  const bell = at(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 1.2, 16), new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.75, roughness: 0.25 })), -5.2, 11.7, -18.5); worldGroup.add(bell);
  ceremonyObjs.bell = bell;
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({ map: makeSignTex('2027 정동진 해돋이 전망대', '해발 10m · 소원을 외쳐보세요!', '#1e293b', '#ffe082') })), 0, 12.2, -19.2));

  // NPC, 갈매기 미션, 소원 세레모니 포인트
  createNPC({ shirt: 0x1e3a5f, pants: 0x1f2937, hair: 0x334155 }, spot, new THREE.Vector3(-3.8, 0.2, 7.6), 0.6);
  const gull = at(createAnimal('seagull'), 5.4, 0.22, 8.8); worldGroup.add(gull);
  const flyGull1 = at(createAnimal('seagull'), -8, 12, -18), flyGull2 = at(createAnimal('seagull'), 7, 13.5, -22);
  worldGroup.add(flyGull1); worldGroup.add(flyGull2);
  addSpotInteractable({ id:'m_kr', type:'mission', btn:'🕊️ 갈매기에게 새우깡 먹이 주기 [E]', pos: new THREE.Vector3(5.4, 0.2, 8.8), radius: 2.8, doneMsg:'갈매기들이 기쁘게 날아올랐어요! (+100점)' });
  addSpotInteractable({ id:'w_kr', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🌅 동해 향해 2027 소원 외치기 & 타종 [E]', pos: new THREE.Vector3(0, 10.0, -17.2), radius: 3.4 });

  PLACE_ANIMS.push((dt, t) => {
    train.position.x += dt * 7.5; if (train.position.x > 34) train.position.x = -34;
    steam.position.y = 1.35 + ((t * 0.7) % 1.2);
    gull.position.y = 0.22 + Math.abs(Math.sin(t * 3.5)) * 0.08;
    flyGull1.position.x = Math.sin(t * 0.6) * 14; flyGull2.position.x = Math.cos(t * 0.5) * 14;
    waveFoam.position.z = -22 + Math.sin(t * 1.4) * 0.6;
  });
};

// =================================================
// 2. 🇺🇸 뉴욕 타임스퀘어 (실시간 5·4·3·2·1 볼드롭 + 브로드웨이 네온 + 초대형 트리 + 노란택시 + 눈!)
// =================================================
PLACE_HEIGHT.us = (x, z) => _climbY(z);
PLACE_BOUNDS.us = (x, z) => _climbBounds(x, z);

PLACE_BUILDERS.us = (spot) => {
  scene.fog = new THREE.FogExp2(0x161b30, 0.0085);
  worldGroup.add(createSkyDome([[0,'#060917'],[0.45,'#151c38'],[0.8,'#2c2754'],[1,'#14182b']]));
  worldGroup.add(new THREE.HemisphereLight(0x9ec5ff, 0x261f33, 0.85));
  const moon = at(new THREE.DirectionalLight(0xffe4b8, 1.2), 14, 24, 16); moon.castShadow = true; worldGroup.add(moon);
  createParticles(0xffffff, 260); // ❄️ 펑펑 내리는 뉴욕 겨울 눈!

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.9;

  // 눈 쌓인 인도 + 아스팔트 도로 + 횡단보도!
  const road = at(new THREE.Mesh(new THREE.BoxGeometry(36, 0.2, 42), new THREE.MeshStandardMaterial({ color: 0x252833, roughness: 0.78 })), 0, -0.02, -4); road.receiveShadow = true; worldGroup.add(road);
  [-8.8, 8.8].forEach(x => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.24, 34), new THREE.MeshStandardMaterial({ map: makeTex('#cbd5e1','#b6c3d4','#f8fafc',4,12,'snow') })), x, 0.1, 0)));
  for (let x = -4.2; x <= 4.2; x += 1.2) { const cw = at(new THREE.Mesh(new THREE.PlaneGeometry(0.65, 2.8), new THREE.MeshBasicMaterial({ color: 0xe5e7eb })), x, 0.09, 5.2); cw.rotation.x = -Math.PI / 2; worldGroup.add(cw); }

  // 🗽 One Times Square 실시간 카운트다운 전광판 & 크리스탈 볼 드롭!
  const cdCanvas = document.createElement('canvas'); cdCanvas.width = 512; cdCanvas.height = 256;
  const cdCtx = cdCanvas.getContext('2d'), cdTex = new THREE.CanvasTexture(cdCanvas);
  const drawCD = (val) => {
    cdCtx.fillStyle = '#090f24'; cdCtx.fillRect(0, 0, 512, 256);
    cdCtx.strokeStyle = '#ffd166'; cdCtx.lineWidth = 12; cdCtx.strokeRect(8, 8, 496, 240);
    cdCtx.textAlign = 'center'; cdCtx.textBaseline = 'middle';
    if (val > 0) {
      cdCtx.fillStyle = '#93c5fd'; cdCtx.font = 'bold 34px sans-serif'; cdCtx.fillText('TIMES SQUARE · NYC', 256, 56);
      cdCtx.fillStyle = '#ffe066'; cdCtx.font = 'bold 126px sans-serif'; cdCtx.fillText(String(val), 256, 162);
    } else {
      cdCtx.fillStyle = '#ff6b6b'; cdCtx.font = 'bold 46px sans-serif'; cdCtx.fillText('✨ HAPPY NEW YEAR ✨', 256, 92);
      cdCtx.fillStyle = '#ffe066'; cdCtx.font = 'bold 92px sans-serif'; cdCtx.fillText('2027!', 256, 180);
    }
    cdTex.needsUpdate = true;
  };
  drawCD(5);

  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(8.2, 20, 5.4), new THREE.MeshStandardMaterial({ color: 0x1a2033 })), 0, 10, -25.5));
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.6), new THREE.MeshBasicMaterial({ map: cdTex })), 0, 15.6, -22.72));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 6.8, 10), new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85 })), 0, 23.2, -25));
  const dropBall = at(new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1), new THREE.MeshBasicMaterial({ color: 0xffe066 })), 0, 25.5, -25); worldGroup.add(dropBall);
  worldGroup.add(at(new THREE.PointLight(0xffe066, 2.4, 24), 0, 18, -21));

  // 화려한 브로드웨이 마천루 & 네온사인 전광판들!
  [[-12.2, -10, 'BROADWAY', 'MUSICAL 2027', '#991b1b', '#fde047'], [-12.2, -1, 'NEW YORK', 'WISH 2027', '#1d4ed8', '#7dd3fc'], [-12.2, 8, 'I ♥ NYC', 'WINTER NIGHT', '#7e22ce', '#f5d0fe'],
   [12.2, -10, 'MERRY', 'CHRISTMAS', '#15803d', '#fef08a'], [12.2, -1, 'HELLO', 'TIMES SQ', '#c2410c', '#fed7aa'], [12.2, 8, 'HOT COCOA', 'CAROL LIVE', '#3b2016', '#fde047']].forEach(([x, z, t1, t2, bg, fg]) => {
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 18, 7.6), new THREE.MeshStandardMaterial({ color: 0x1d2336 })), x, 9, z));
    const bd = at(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.8), new THREE.MeshBasicMaterial({ map: makeSignTex(t1, t2, bg, fg, 256, 384) })), x + (x < 0 ? 3.45 : -3.45), 7.2, z);
    bd.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; worldGroup.add(bd);
  });

  // 🎄 초대형 록펠러 크리스마스 트리 (선물상자 + 반짝이 오너먼트 + 별!)
  const tree = new THREE.Group();
  tree.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.4, 10), new THREE.MeshStandardMaterial({ color: 0x5c3a21 })), 0, 0.7, 0));
  [[2.5,2.7,2.2],[2.0,2.5,3.9],[1.45,2.3,5.5],[0.9,2.0,6.9]].forEach(([r,h,y]) => {
    tree.add(at(new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), new THREE.MeshStandardMaterial({ color: 0x155d34, roughness: 0.85 })), 0, y, 0));
    for (let i = 0; i < 8; i++) { const a = Math.PI * 2 / 8 * i; tree.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff4d4d : 0xffe066 })), Math.cos(a) * r * 0.78, y - h * 0.3, Math.sin(a) * r * 0.78)); }
  });
  tree.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), new THREE.MeshBasicMaterial({ color: 0xffe066 })), 0, 8.2, 0));
  [[-1.2,0.9,0xd62828],[1.1,1.0,0x2a9d8f],[0.1,1.4,0xf4a261]].forEach(([gx,gz,gc]) => tree.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.65,0.55,0.65), new THREE.MeshStandardMaterial({ color: gc })), gx, 0.35, gz)));
  worldGroup.add(at(tree, -6.2, 0.22, 4.2));

  // 🚕 달리는 노란 뉴욕 택시 (Yellow Cab) + 빨간 소화전 + 김 나는 맨홀 + 가로등!
  const cab = new THREE.Group(), ym = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 }), dm = new THREE.MeshStandardMaterial({ color: 0x1e2024 });
  cab.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.65, 1.85), ym), 0, 0.62, 0));
  cab.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.58, 1.65), ym), -0.15, 1.18, 0));
  cab.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.62), new THREE.MeshBasicMaterial({ color: 0xfff3b0 })), -0.1, 1.58, 0));
  [[-1.2,0.34,0.88],[1.2,0.34,0.88],[-1.2,0.34,-0.88],[1.2,0.34,-0.88]].forEach(([wx,wy,wz]) => { const w = at(new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.22,12), dm), wx, wy, wz); w.rotation.x = Math.PI/2; cab.add(w); });
  worldGroup.add(at(cab, -14, 0.08, 3.0));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.68, 10), new THREE.MeshStandardMaterial({ color: 0xd62828 })), 4.8, 0.56, 7.6));
  const nySteam = at(new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28 })), -3.2, 0.55, 6.2); worldGroup.add(nySteam);

  // 10m 타임스퀘어 스카이 전망대 계단
  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0x2a324a, 0xffe066);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.6, 10.2, 8.4), new THREE.MeshStandardMaterial({ color: 0x1a2033, roughness: 0.5 })), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.35, 8.8), new THREE.MeshStandardMaterial({ color: 0x3b4968 })), 0, 10.0, -15.8));
  // 전망대 크리스마스 리스 아치
  worldGroup.add(at(new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.28, 10, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0x15803d })), 0, 10.2, -18.5));
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.0), new THREE.MeshBasicMaterial({ map: makeSignTex('2027 NYC SKY DECK', 'COUNTDOWN WISH!', '#1e1b4b', '#ffe066') })), 0, 14.0, -18.5));

  createNPC({ shirt: 0x991b1b, pants: 0x1e293b, hair: 0x8c5a3c }, spot, new THREE.Vector3(-2.6, 0.22, 8.2), 0.7);
  const dog = at(createAnimal('dog'), 5.8, 0.22, 8.8); worldGroup.add(dog);
  addSpotInteractable({ id:'m_us', type:'mission', btn:'🐶 브루클린 강아지 쓰다듬기 [E]', pos: new THREE.Vector3(5.8, 0.22, 8.8), radius: 2.8, doneMsg:'멍멍! 꼬리를 흔들며 행복해해요! (+100점)' });
  addSpotInteractable({ id:'w_us', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🎆 5·4·3·2·1 볼드롭 & 2027 소원 [E]', pos: new THREE.Vector3(0, 10.0, -17.2), radius: 3.4 });

  let lastSec = -1;
  PLACE_ANIMS.push((dt, t) => {
    const cyc = Math.floor(t) % 9, val = Math.max(0, 5 - cyc);
    if (cyc !== lastSec) {
      lastSec = cyc; drawCD(val);
      if (val === 0 && cyc === 5) spawnSkyFireworks(0, 20, -24);
    }
    dropBall.position.y = val > 0 ? 19.6 + (val / 5) * 5.8 : 19.2 + Math.sin(t * 9) * 0.22;
    cab.position.x += dt * 7.2; if (cab.position.x > 16) cab.position.x = -16;
    nySteam.position.y = 0.45 + ((t * 0.9) % 1.4);
    dog.position.y = 0.22 + Math.abs(Math.sin(t * 5)) * 0.08;
  });
};

// =================================================
// 3. 🇵🇪 페루 마추픽추 (안데스 설산·운해·잉카 돌밭·알파카 3마리·10m 태양의 문!)
// =================================================
PLACE_HEIGHT.pe = (x, z) => _climbY(z);
PLACE_BOUNDS.pe = (x, z) => _climbBounds(x, z);

PLACE_BUILDERS.pe = (spot) => {
  scene.fog = new THREE.FogExp2(0x9fb8c7, 0.0085);
  worldGroup.add(createSkyDome([[0,'#26466d'],[0.38,'#5682a3'],[0.7,'#d9a87c'],[1,'#f8e4be']]));
  worldGroup.add(new THREE.HemisphereLight(0xfff1d6, 0x3b4f3a, 0.95));
  const sun = at(new THREE.DirectionalLight(0xffd28a, 1.38), 18, 28, -14); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(10, 12, -74, 0xffd166);

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.8;

  // 안데스 계단식 녹색 잔디 터 + 운해(구름 바다)!
  const ground = at(new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 28), new THREE.MeshStandardMaterial({ map: makeTex('#4a7c44','#3d6938','#5d9154',8,8,'grass'), roughness: 0.95 })), 0, 0, 3.0); ground.receiveShadow = true; worldGroup.add(ground);
  const clouds = [];
  for (let i = 0; i < 16; i++) {
    const cl = at(new THREE.Mesh(new THREE.SphereGeometry(5.5 + (i % 3) * 2.2, 12, 10), new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.55 })), (i - 7.5) * 6.5, -2.5 + (i % 2) * 1.6, -24 - (i % 4) * 7);
    cl.scale.set(1.6, 0.45, 1.2); worldGroup.add(cl); clouds.push(cl);
  }
  // 웅장한 와이나픽추(Huayna Picchu) 산봉우리 실루엣!
  const mtM = new THREE.MeshStandardMaterial({ color: 0x2f5e42, roughness: 0.95 });
  [[0, -56, 18, 36], [-26, -48, 16, 28], [26, -48, 16, 30]].forEach(([mx, mz, mr, mh]) => worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 9), mtM), mx, mh / 2 - 4, mz)));

  // 양옆 잉카 계단식 돌밭(안데네스) & 초가지붕 잉카 석조 집들!
  const stoneM = new THREE.MeshStandardMaterial({ map: makeTex('#8c857b','#787066','#5e564d',4,2,'brick'), roughness: 0.92 });
  [-8.6, 8.6].forEach(sx => {
    for (let k = 0; k < 3; k++) worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.15, 3.6), stoneM), sx, 0.6 + k * 1.15, 1.5 - k * 3.4));
    const house = at(new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 3.4), stoneM), sx, 1.45, 8.4); worldGroup.add(house);
    const roof = at(new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.7, 4), new THREE.MeshStandardMaterial({ color: 0xb8965c })), sx, 3.45, 8.4); roof.rotation.y = Math.PI / 4; worldGroup.add(roof);
  });
  // 알록달록 페루 직물 깃발 장식
  const pCols = [0xe63946, 0xf4a261, 0xe9c46a, 0x2a9d8f, 0x457b9d];
  for (let i = 0; i < 5; i++) worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.5, 0.08), new THREE.MeshStandardMaterial({ color: pCols[i] })), -6.8 + i * 0.72, 1.2, 4.8));

  // 10m 위 잉카 돌계단 & 「태양의 문 (Inti Punku)」 아치!
  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0x7d756b, 0x5c554c);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.6, 10.2, 8.4), stoneM), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.35, 8.8), new THREE.MeshStandardMaterial({ color: 0x9c9284 })), 0, 10.0, -15.8));
  [-2.6, 2.6].forEach(gx => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.4, 1.4), stoneM), gx, 12.2, -18.5)));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.2, 1.6), stoneM), 0, 14.6, -18.5));
  // 소원 빌 때 켜지는 태양 제단 촛불 2개
  ceremonyObjs.candles = [-1.4, 1.4].map(cx => { const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffd166 })), cx, 11.4, -18.2); fl.visible = false; worldGroup.add(fl); return fl; });
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.1, 10), stoneM), -1.4, 10.65, -18.2));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.1, 10), stoneM), 1.4, 10.65, -18.2));

  // 복슬복슬 알파카 3마리 + 페루 현지인 마테오!
  createNPC({ shirt: 0xc93b2b, pants: 0x2b2623, hair: 0x1c1714 }, spot, new THREE.Vector3(-3.6, 0.2, 7.6), 0.7);
  const alp1 = at(createAnimal('alpaca'), 5.0, 0.2, 7.6); alp1.rotation.y = -0.6; worldGroup.add(alp1);
  const alp2 = at(createAnimal('alpaca'), 7.4, 0.2, 5.2); alp2.rotation.y = -1.2; worldGroup.add(alp2);
  const alp3 = at(createAnimal('alpaca'), -4.6, 10.0, -14.8); alp3.rotation.y = 0.8; worldGroup.add(alp3);

  addSpotInteractable({ id:'m_pe', type:'mission', btn:'🦙 복슬복슬 알파카 쓰다듬기 [E]', pos: new THREE.Vector3(5.0, 0.2, 7.6), radius: 2.9, doneMsg:'알파카가 보들보들 웃어주었어요! (+100점)' });
  addSpotInteractable({ id:'w_pe', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'☀️ 태양의 문에서 2027 소원 빌기 [E]', pos: new THREE.Vector3(0, 10.0, -17.2), radius: 3.4 });

  PLACE_ANIMS.push((dt, t) => {
    clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.25 + i) * 0.01; });
    alp1.position.y = 0.2 + Math.abs(Math.sin(t * 2.2)) * 0.05;
    alp3.rotation.y = 0.8 + Math.sin(t * 1.1) * 0.25;
  });
};