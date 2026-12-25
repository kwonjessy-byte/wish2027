// =================================================
// places_1.js (v2) · 고유 지형 & 테마파크급 디테일 명소 1~3
// 1. 정동진 (모래사장 + 완만한 해돋이 언덕 · 떡국 나눠주기)
// 2. 뉴욕 타임스퀘어 (평지 교차로 · 브로드웨이 극장 · 곡면 LED · 아이스링크 · 택시 2대 · 푸드트럭 · 컨페티 대포)
// 3. 마추픽추 (S자 안데스 산길 · 잉카 유적 · 고대 해시계 맞추기)
// =================================================

function _clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// =================================================
// 1. 🇰🇷 한국 정동진 (모래사장 + 동북쪽 완만한 해돋이 언덕!)
// =================================================
PLACE_HEIGHT.kr = (x, z) => {
  // 남쪽 모래사장(y=0.2) → 북쪽(-2 ~ -16) 완만한 해돋이 잔디 언덕(y=0.2 → 5.0)
  if (z >= -1.5) return 0.2;
  const t = _clamp((-1.5 - z) / 13.5, 0, 1);
  const smooth = t * t * (3 - 2 * t);
  const ridge = Math.cos(_clamp((x - 1.5) / 14, -1.2, 1.2)) * 0.65;
  return 0.2 + smooth * (4.3 + Math.max(0, ridge));
};
PLACE_BOUNDS.kr = (x, z) => Math.abs(x) <= 13.2 && z >= -16.8 && z <= 12.2;

PLACE_BUILDERS.kr = (spot) => {
  const H = PLACE_HEIGHT.kr;
  scene.fog = new THREE.FogExp2(0x3a2c44, 0.0068);
  worldGroup.add(createSkyDome([[0,'#0e1529'],[0.32,'#34294f'],[0.62,'#b85c52'],[0.84,'#ffb067'],[1,'#243d54']]));
  worldGroup.add(new THREE.HemisphereLight(0xffd0a8, 0x2a3142, 0.92));
  const sun = at(new THREE.DirectionalLight(0xffa45b, 1.4), 22, 16, -24); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -26; sun.shadow.camera.right = 26; sun.shadow.camera.top = 26; sun.shadow.camera.bottom = -28; worldGroup.add(sun);

  playerPos.set(-1.2, H(-1.2, 10.2), 10.2); playerYaw = Math.PI; camYaw = 0; camDist = 7.0;

  // 동해 바다 + 파도 거품 + 해돋이 태양 + 갯바위
  const sea = at(new THREE.Mesh(new THREE.PlaneGeometry(190, 130), new THREE.MeshStandardMaterial({ color: 0x1a5373, roughness: 0.16, metalness: 0.45 })), 0, -0.35, -56);
  sea.rotation.x = -Math.PI / 2; worldGroup.add(sea);
  const waveFoam = at(new THREE.Mesh(new THREE.PlaneGeometry(110, 1.1), new THREE.MeshBasicMaterial({ color: 0xfde6d2, transparent: true, opacity: 0.52 })), 0, -0.28, -21);
  waveFoam.rotation.x = -Math.PI / 2; worldGroup.add(waveFoam);
  createSunriseSun(4, 10.5, -80, 0xff7b3b);
  [[-16,-24,2.8],[17,-21,2.6],[21,-29,3.4]].forEach(([rx,rz,rr]) => {
    const rk = at(new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), new THREE.MeshStandardMaterial({ color: 0x47413f, roughness: 0.95 })), rx, rr * 0.25, rz); rk.scale.set(1.4, 0.65, 1.1); worldGroup.add(rk);
  });

  // 실제 완만한 모래사장 + 해돋이 언덕 곡면 지형 메쉬!
  const terrGeo = new THREE.PlaneGeometry(34, 34, 34, 34);
  terrGeo.rotateX(-Math.PI / 2);
  const posAttr = terrGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i), vz = posAttr.getZ(i) - 2.2;
    posAttr.setZ(i, vz);
    posAttr.setY(i, H(vx, vz) - 0.12);
  }
  terrGeo.computeVertexNormals();
  const terr = new THREE.Mesh(terrGeo, new THREE.MeshStandardMaterial({ map: makeTex('#d9c29c','#ccb188','#e5d2b3',12,12,'sand'), roughness: 0.95 }));
  terr.receiveShadow = true; worldGroup.add(terr);

  // 언덕 위 완만한 나무 데크 산책로 (돌계단 대신 자연스러운 언덕길!)
  for (let i = 0; i < 14; i++) {
    const z = 1.5 - i * 1.1, x = Math.sin(i * 0.32) * 2.2, y = H(x, z);
    const plank = at(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 1.0), new THREE.MeshStandardMaterial({ color: 0x8c6244, roughness: 0.85 })), x, y - 0.02, z);
    plank.receiveShadow = true; worldGroup.add(plank);
  }
  // 정상 해돋이 목재 전망 덱 (자연스럽게 언덕에 얹힌 반원형 덱)
  const topY = H(1.8, -14.2);
  const topDeck = at(new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 0.42, 24), new THREE.MeshStandardMaterial({ color: 0x7a563c, roughness: 0.8 })), 1.8, topY - 0.14, -14.2);
  topDeck.receiveShadow = true; worldGroup.add(topDeck);

  // 🚢 절벽 위 썬크루즈 호텔
  const cruise = new THREE.Group(), cWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  cruise.add(at(new THREE.Mesh(new THREE.BoxGeometry(9.5, 5.2, 5.2), new THREE.MeshStandardMaterial({ color: 0x4a4644 })), 0, 2.5, 0));
  cruise.add(at(new THREE.Mesh(new THREE.BoxGeometry(12.0, 2.5, 3.8), new THREE.MeshStandardMaterial({ color: 0x1e3a5f })), 0, 6.0, 0));
  cruise.add(at(new THREE.Mesh(new THREE.BoxGeometry(10.6, 2.6, 3.4), cWhite), 0, 8.4, 0));
  cruise.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.0, 1.8, 3.0), cWhite), -0.8, 10.4, 0));
  cruise.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 2.2, 10), new THREE.MeshStandardMaterial({ color: 0xd62828 })), -2.0, 12.0, 0));
  for (let wx = -4; wx <= 4; wx += 1.6) cruise.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.55), new THREE.MeshBasicMaterial({ color: 0xffe49e })), wx, 8.4, 1.75));
  worldGroup.add(at(cruise, 19.5, 0.2, -13.5));

  // 🏛️ 한옥 정동진역 (남서쪽 광장)
  const stWall = at(new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.2, 3.4), new THREE.MeshStandardMaterial({ color: 0xebe2d0 })), -8.2, 1.8, 12.6); stWall.castShadow = true; worldGroup.add(stWall);
  [-11.8,-9.4,-7.0,-4.6].forEach(px => worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 10), new THREE.MeshStandardMaterial({ color: 0x9e2b21 })), px, 1.8, 10.85)));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.55, 4.6), new THREE.MeshStandardMaterial({ color: 0x2c3e4c })), -8.2, 3.65, 12.6));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.72, 2.9), new THREE.MeshStandardMaterial({ color: 0x253542 })), -8.2, 4.28, 12.6));
  const krSign = at(new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.1), new THREE.MeshBasicMaterial({ map: makeSignTex('정 동 진 역', 'JEONGDONGJIN', '#1b3a4b', '#ffe082') })), -8.2, 2.75, 10.82); krSign.rotation.y = Math.PI; worldGroup.add(krSign);

  // 🚂 해돋이 바다열차 & 레일바이크
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(76, 0.12, 2.4), new THREE.MeshStandardMaterial({ color: 0x4b4642 })), 0, 0.12, 0.4));
  const train = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const car = at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.2, 1.9), new THREE.MeshStandardMaterial({ color: i === 0 ? 0xc93b2b : 0xf1f5f9, roughness: 0.4 })), i * 7.2 - 7.2, 1.35, 0); car.castShadow = true; train.add(car);
    train.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 1.94), new THREE.MeshBasicMaterial({ color: 0xffe49e })), i * 7.2 - 7.2, 1.65, 0));
  }
  worldGroup.add(at(train, -18, 0.14, 0.4));

  // ⏳ 모래시계 조형물
  const hg = new THREE.Group(), gm = new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.65, roughness: 0.28 }), sandM = new THREE.MeshStandardMaterial({ color: 0xf4a261, transparent: true, opacity: 0.85 });
  hg.add(at(new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.24, 12, 32), gm), 0, 2.6, 0));
  const topCone = at(new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.7, 16), sandM), 0, 3.45, 0); topCone.rotation.x = Math.PI; hg.add(topCone);
  hg.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.7, 16), sandM), 0, 1.75, 0));
  worldGroup.add(at(hg, -10.4, H(-10.4, 4.2), 4.2));

  // 🍲 떡국 나눠주기 포장마차 + 붕어빵 + 커피트럭!
  const makeKrStall = (x, z, rotY, col, t1, t2) => {
    const s = new THREE.Group();
    s.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.0, 1.6), new THREE.MeshStandardMaterial({ color: 0x6e442b })), 0, 0.5, 0));
    s.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 2.1), new THREE.MeshStandardMaterial({ color: col })), 0, 2.45, 0));
    [-1.55, 1.55].forEach(px => s.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.45, 6), new THREE.MeshStandardMaterial({ color: 0x3b2a22 })), px, 1.22, 0.7)));
    s.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.1, 0.75), new THREE.MeshBasicMaterial({ map: makeSignTex(t1, t2, '#241712', '#fde047') })), 0, 2.02, 0.82));
    s.rotation.y = rotY; worldGroup.add(at(s, x, H(x, z), z)); return s;
  };
  const soupStall = makeKrStall(8.6, 5.2, -0.55, 0xd97706, '무료 해돋이 떡국', '따뜻한 새해 한 그릇!');
  // 떡국 가마솥 & 그릇 3개
  soupStall.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.34, 14), new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.5 })), -0.7, 1.16, 0.1));
  const tteokBowls = [-0.1, 0.45, 1.0].map(bx => {
    const bw = at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.12, 12), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })), bx, 1.08, 0.32);
    soupStall.add(bw); return bw;
  });
  const steam = at(new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.36 })), 8.2, H(8.2, 5.2) + 1.4, 5.1); worldGroup.add(steam);
  makeKrStall(9.4, 9.6, -0.9, 0xb53d28, '겨울 붕어빵·호떡', '팥/슈크림 갓 구웠어요');
  makeKrStall(-9.6, 8.2, 0.75, 0x2c7a4b, '새벽 핫초코·커피', 'AM 5:30 OPEN!');

  // 청사초롱 길 + 모닥불 2개 + 벤치 2개
  [[-3.6,8.4],[3.6,8.4],[-3.6,3.4],[3.6,3.4],[-2.6,-4.2],[3.8,-4.2]].forEach(([lx,lz]) => {
    const ly = H(lx, lz);
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.8, 6), new THREE.MeshStandardMaterial({ color: 0x2c2420 })), lx, ly + 1.4, lz));
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.3, 10), new THREE.MeshBasicMaterial({ color: 0xef4444 })), lx, ly + 2.65, lz));
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.3, 10), new THREE.MeshBasicMaterial({ color: 0x2563eb })), lx, ly + 2.35, lz));
  });
  const fires = [];
  [[-4.2, 6.2], [4.6, 2.8]].forEach(([fx, fz]) => {
    const fy = H(fx, fz);
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.38, 10), new THREE.MeshStandardMaterial({ color: 0x2d2d30 })), fx, fy + 0.18, fz));
    const fl = at(new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 8), new THREE.MeshBasicMaterial({ color: 0xff7b29 })), fx, fy + 0.72, fz); worldGroup.add(fl); fires.push(fl);
    worldGroup.add(at(new THREE.PointLight(0xff8c42, 1.4, 8), fx, fy + 1.0, fz));
  });
  createBench(-5.4, H(-5.4, 3.2), 3.2, 0.4, 0x7c5338);
  createBench(5.8, H(5.8, -8.5), -8.5, -0.8, 0x7c5338);

  // 정상 해돋이 타종대 & 소원 담장 & 전망 망원경
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 0.3), new THREE.MeshStandardMaterial({ color: 0x5c3a21 })), -1.8, topY + 1.5, -16.2));
  const bell = at(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 1.2, 16), new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.75, roughness: 0.25 })), -1.8, topY + 1.65, -16.2); worldGroup.add(bell);
  ceremonyObjs.bell = bell;
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.05), new THREE.MeshBasicMaterial({ map: makeSignTex('2027 정동진 해돋이 언덕', '동해 향해 소원을 외쳐보세요!', '#1e293b', '#ffe082') })), 2.2, topY + 2.2, -16.8));
  // 쌍둥이 등대 + 다양한 해송(korean_pine)
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, 5.4, 14), new THREE.MeshStandardMaterial({ color: 0xc93524 })), 12.6, H(12.6,-6) + 2.6, -6.0));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.8, 12), new THREE.MeshBasicMaterial({ color: 0xffe49e })), 12.6, H(12.6,-6) + 5.7, -6.0));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.82, 4.6, 12), cWhite), -12.6, H(-12.6,-5) + 2.2, -5.0));
  [[-12.2,9.2],[-11.4,1.2],[12.0,7.4],[11.6,-1.6],[-9.2,-8.6],[9.8,-10.2],[-6.8,-14.0]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('korean_pine', i + 11), x, H(x, z), z)));

  // NPC: 정동진역 앞! (도시마다 다른 위치)
  createNPC({ shirt: 0x1e3a5f, pants: 0x1f2937, hair: 0x334155, scarf: 0xd62828 }, spot, new THREE.Vector3(-7.4, H(-7.4, 9.2), 9.2), 0.5);

  const flyGull1 = at(createAnimal('seagull'), -8, 11, -18), flyGull2 = at(createAnimal('seagull'), 7, 12.5, -22);
  worldGroup.add(flyGull1); worldGroup.add(flyGull2);

  // 고유 미션: 🍲 따뜻한 떡국 나눠주기!
  let soupServed = false;
  addSpotInteractable({
    id:'m_kr', type:'mission', btn:'🍲 해돋이 손님들에게 따뜻한 떡국 나눠주기 [E]',
    pos: new THREE.Vector3(7.2, H(7.2, 5.6), 5.6), radius: 3.1,
    onMission: () => {
      soupServed = true;
      spawnConfettiBurst(7.6, H(7.6, 5.6) + 1.8, 5.4, 35);
      return '모락모락 떡국을 나눠주자 광장이 훈훈한 웃음으로 가득 찼어요! (+100점)';
    }
  });
  addSpotInteractable({ id:'w_kr', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🌅 동해 향해 2027 소원 외치기 & 타종 [E]', pos: new THREE.Vector3(1.8, topY, -14.2), radius: 3.6 });

  PLACE_CROWD_CFG.kr = {
    benches: [{ x: -5.4, z: 3.2, rotY: 0.4 }, { x: 5.8, z: -8.5, rotY: -0.8 }],
    gazeTarget: new THREE.Vector3(4, 10, -45),
    spots: [{x:-1.5,z:6.5},{x:3.2,z:7.2},{x:5.2,z:5.8},{x:-4.8,z:8.2},{x:1.2,z:2.5},{x:-2.4,z:-4.8},{x:3.4,z:-6.2},{x:-0.6,z:-12.4},{x:4.2,z:-12.8},{x:-6.2,z:-2.2},{x:7.8,z:8.4},{x:0.4,z:9.2},{x:2.6,z:-15.2},{x:-4.2,z:-9.8}]
  };

  PLACE_ANIMS.push((dt, t) => {
    train.position.x += dt * 7.5; if (train.position.x > 36) train.position.x = -36;
    steam.position.y = H(8.2, 5.2) + 1.3 + ((t * 0.75) % 1.3);
    fires.forEach((f, i) => f.scale.setScalar(0.88 + Math.sin(t * 9 + i) * 0.16));
    if (soupServed) tteokBowls.forEach((b, i) => { b.position.y = 1.08 + Math.abs(Math.sin(t * 4 + i)) * 0.14; });
    flyGull1.position.x = Math.sin(t * 0.6) * 15; flyGull2.position.x = Math.cos(t * 0.5) * 15;
    waveFoam.position.z = -21 + Math.sin(t * 1.4) * 0.65;
  });
};

// =================================================
// 2. 🇺🇸 뉴욕 타임스퀘어 (평지 교차로 · 브로드웨이 뮤지컬 극장 · 곡면 LED · 아이스링크 · 택시2대 · 푸드트럭 · 컨페티 대포!)
// =================================================
PLACE_HEIGHT.us = () => 0.2;
PLACE_BOUNDS.us = (x, z) => Math.abs(x) <= 13.8 && z >= -15.5 && z <= 13.5;

PLACE_BUILDERS.us = (spot) => {
  scene.fog = new THREE.FogExp2(0x141930, 0.0072);
  worldGroup.add(createSkyDome([[0,'#060917'],[0.45,'#151c38'],[0.8,'#2c2754'],[1,'#14182b']]));
  worldGroup.add(new THREE.HemisphereLight(0xa8ccff, 0x261f33, 0.92));
  const moon = at(new THREE.DirectionalLight(0xffe4b8, 1.3), 14, 24, 16); moon.castShadow = true; worldGroup.add(moon);
  createParticles(0xffffff, 240);

  playerPos.set(0, 0.2, 10.6); playerYaw = Math.PI; camYaw = 0; camDist = 7.2;

  // 탁 트인 뉴욕 평지 교차로 아스팔트 + 눈 덮인 넓은 인도 + 횡단보도 2곳!
  const road = at(new THREE.Mesh(new THREE.BoxGeometry(44, 0.2, 46), new THREE.MeshStandardMaterial({ color: 0x222633, roughness: 0.78 })), 0, 0.08, -2); road.receiveShadow = true; worldGroup.add(road);
  const swMat = new THREE.MeshStandardMaterial({ map: makeTex('#cbd5e1','#b6c3d4','#f8fafc',5,10,'snow'), roughness: 0.85 });
  [-11.8, 11.8].forEach(x => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.22, 34), swMat), x, 0.11, -1)));
  // 중앙 보행자 광장(붉은 계단 대신 평지 광장 타일!)
  const plaza = at(new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.14, 14.0), new THREE.MeshStandardMaterial({ map: makeTex('#3b4257','#2f3547','#4c5570',5,6,'tile') })), 0, 0.15, -5.5); plaza.receiveShadow = true; worldGroup.add(plaza);
  // 횡단보도 2줄
  [6.8, -12.6].forEach(cz => { for (let x = -6.0; x <= 6.0; x += 1.3) { const cw = at(new THREE.Mesh(new THREE.PlaneGeometry(0.68, 2.6), new THREE.MeshBasicMaterial({ color: 0xf1f5f9 })), x, 0.205, cz); cw.rotation.x = -Math.PI / 2; worldGroup.add(cw); } });

  // 실시간 5·4·3·2·1 볼드롭 카운트다운 타워 + 곡면 초대형 LED 전광판!
  const cdCanvas = document.createElement('canvas'); cdCanvas.width = 512; cdCanvas.height = 256;
  const cdCtx = cdCanvas.getContext('2d'), cdTex = new THREE.CanvasTexture(cdCanvas);
  const drawCD = (val) => {
    cdCtx.fillStyle = '#090f24'; cdCtx.fillRect(0, 0, 512, 256);
    cdCtx.strokeStyle = '#ffd166'; cdCtx.lineWidth = 12; cdCtx.strokeRect(8, 8, 496, 240);
    cdCtx.textAlign = 'center'; cdCtx.textBaseline = 'middle';
    if (val > 0) {
      cdCtx.fillStyle = '#93c5fd'; cdCtx.font = 'bold 34px sans-serif'; cdCtx.fillText('TIMES SQUARE · NYC', 256, 54);
      cdCtx.fillStyle = '#ffe066'; cdCtx.font = 'bold 126px sans-serif'; cdCtx.fillText(String(val), 256, 162);
    } else {
      cdCtx.fillStyle = '#ff6b6b'; cdCtx.font = 'bold 46px sans-serif'; cdCtx.fillText('✨ HAPPY NEW YEAR ✨', 256, 92);
      cdCtx.fillStyle = '#ffe066'; cdCtx.font = 'bold 92px sans-serif'; cdCtx.fillText('2027!', 256, 180);
    }
    cdTex.needsUpdate = true;
  };
  drawCD(5);

  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(9.2, 22, 5.6), new THREE.MeshStandardMaterial({ color: 0x151b2e })), 0, 11, -21.5));
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(8.2, 4.1), new THREE.MeshBasicMaterial({ map: cdTex })), 0, 13.8, -18.62));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 7.2, 10), new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85 })), 0, 25.0, -21));
  const dropBall = at(new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), new THREE.MeshBasicMaterial({ color: 0xffe066 })), 0, 27.0, -21); worldGroup.add(dropBall);
  worldGroup.add(at(new THREE.PointLight(0xffe066, 2.6, 28), 0, 16, -16));

  // 곡면 초대형 LED 전광판 (원통 곡면!)
  const curveLed = new THREE.Mesh(
    new THREE.CylinderGeometry(8.6, 8.6, 5.4, 24, 1, true, Math.PI * 0.72, Math.PI * 0.56),
    new THREE.MeshBasicMaterial({ map: makeSignTex('WELCOME 2027 NYC', 'LIVE BROADWAY CELEBRATION ✨', '#1d4ed8', '#ffe066', 1024, 384), side: THREE.DoubleSide })
  );
  worldGroup.add(at(curveLed, 0, 7.4, -12.6));

  // 🎭 브로드웨이 뮤지컬 극장 3관! (라이언킹 · 위키드 · 팬텀 느낌의 화려한 네온 마키!)
  const makeTheater = (x, z, side, title, sub, bg, fg, accent) => {
    const b = new THREE.Group();
    b.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 19, 8.2), new THREE.MeshStandardMaterial({ color: 0x1c2236 })), 0, 9.5, 0));
    const sx = side < 0 ? 3.55 : -3.55, ry = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    // 돌출 마키 캐노피 + 네온 전구 6개
    b.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 6.8), new THREE.MeshStandardMaterial({ color: accent, roughness: 0.4 })), sx + (side < 0 ? 0.55 : -0.55), 3.6, 0));
    for (let i = -2.6; i <= 2.6; i += 1.04) b.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 })), sx + (side < 0 ? 1.32 : -1.32), 3.6, i));
    // 대형 뮤지컬 포스터 빌보드
    const poster = at(new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.8), new THREE.MeshBasicMaterial({ map: makeSignTex(title, sub, bg, fg, 512, 512) })), sx, 8.4, 0);
    poster.rotation.y = ry; b.add(poster);
    // 극장 입구 유리문
    const door = at(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.5), new THREE.MeshBasicMaterial({ color: 0xffe49e })), sx - (side < 0 ? 0.1 : -0.1), 1.45, 0);
    door.rotation.y = ry; b.add(door);
    worldGroup.add(at(b, x, 0.2, z));
  };
  makeTheater(-17.8, -10.5, -1, 'THE LION KING', 'BROADWAY MUSICAL', '#b45309', '#fde047', 0x991b1b);
  makeTheater(-17.8, 0.5, -1, 'WICKED', 'EMERALD CITY LIVE', '#065f46', '#86efac', 0x047857);
  makeTheater(17.8, -10.5, 1, 'THE PHANTOM', 'BROADWAY OPERA', '#4c1d95', '#f5d0fe', 0x7f1d1d);
  makeTheater(17.8, 0.5, 1, 'NYC 2027 SHOW', 'TIMES SQUARE LIVE', '#1e3a8a', '#7dd3fc', 0xb45309);

  // ⛸️ 록펠러 스타일 아이스링크 + 스케이터 2명!
  const rink = at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 8.2), new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.08, metalness: 0.45 })), 10.0, 0.24, -7.2); worldGroup.add(rink);
  const railM = new THREE.MeshStandardMaterial({ color: 0xf8fafc });
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.75, 0.16), railM), 10.0, 0.58, -11.3));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.75, 0.16), railM), 10.0, 0.58, -3.1));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.75, 8.2), railM), 6.6, 0.58, -7.2));
  const skater1 = createDetailedPerson({ shirt: 0xe11d48, pants: 0x1e293b, hair: 0x3b2820, scarf: 0xfef08a, coat: false });
  const skater2 = createDetailedPerson({ shirt: 0x0284c7, pants: 0x1e293b, hair: 0x6b4f3a, scarf: 0xffffff, coat: false });
  worldGroup.add(at(skater1, 10.0, 0.3, -7.2)); worldGroup.add(at(skater2, 10.0, 0.3, -7.2));

  // 🎄 초대형 크리스마스 트리 + 선물 상자 (엠마가 바로 이 앞에!)
  const tree = new THREE.Group();
  tree.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 1.5, 10), new THREE.MeshStandardMaterial({ color: 0x5c3a21 })), 0, 0.75, 0));
  [[2.7,2.8,2.3],[2.15,2.6,4.0],[1.55,2.4,5.6],[0.95,2.1,7.0]].forEach(([r,h,y]) => {
    tree.add(at(new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.85 })), 0, y, 0));
    for (let i = 0; i < 8; i++) { const a = Math.PI * 2 / 8 * i; tree.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff4d4d : 0xffe066 })), Math.cos(a) * r * 0.78, y - h * 0.3, Math.sin(a) * r * 0.78)); }
  });
  tree.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 0), new THREE.MeshBasicMaterial({ color: 0xffe066 })), 0, 8.4, 0));
  [[-1.3,1.0,0xd62828],[1.2,1.1,0x2a9d8f],[0.1,1.5,0xf4a261]].forEach(([gx,gz,gc]) => tree.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.68,0.58,0.68), new THREE.MeshStandardMaterial({ color: gc })), gx, 0.35, gz)));
  worldGroup.add(at(tree, -9.2, 0.22, 4.6));

  // 🚐 뉴욕 핫초코·프레즐 푸드트럭!
  const truck = new THREE.Group();
  truck.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.3, 2.2), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45 })), 0, 1.45, 0));
  truck.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.5, 2.1), new THREE.MeshStandardMaterial({ color: 0xb45309 })), 2.9, 1.05, 0));
  truck.add(at(new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.0), new THREE.MeshBasicMaterial({ color: 0xffe8a3 })), -0.3, 1.55, 1.12));
  truck.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.8), new THREE.MeshBasicMaterial({ map: makeSignTex('NYC HOT COCOA', 'PRETZELS & HOTDOGS', '#7c2d12', '#fde047') })), 0, 2.95, 0.4));
  truck.rotation.y = -0.3; worldGroup.add(at(truck, 10.6, 0.2, 6.4));

  // 🚕 노란 택시 2대! (양방향 주행)
  const makeCab = () => {
    const c = new THREE.Group(), ym = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 }), dm = new THREE.MeshStandardMaterial({ color: 0x1e2024 });
    c.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.65, 1.85), ym), 0, 0.62, 0));
    c.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.58, 1.65), ym), -0.15, 1.18, 0));
    c.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.62), new THREE.MeshBasicMaterial({ color: 0xfff3b0 })), -0.1, 1.58, 0));
    [[-1.2,0.34,0.88],[1.2,0.34,0.88],[-1.2,0.34,-0.88],[1.2,0.34,-0.88]].forEach(([wx,wy,wz]) => { const w = at(new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.22,12), dm), wx, wy, wz); w.rotation.x = Math.PI/2; c.add(w); });
    return c;
  };
  const cab1 = makeCab(), cab2 = makeCab(); cab2.rotation.y = Math.PI;
  worldGroup.add(at(cab1, -16, 0.12, 3.6)); worldGroup.add(at(cab2, 16, 0.12, 8.8));

  // 🎉 컨페티 대포(고유 미션!) + 볼드롭 소원 스테이지 아치 + 벤치 2개
  const cannon = new THREE.Group();
  cannon.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.75, 12), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 })), 0, 0.38, 0));
  const barrel = at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.4, 12), new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.4 })), 0, 1.05, -0.2);
  barrel.rotation.x = -0.55; cannon.add(barrel);
  worldGroup.add(at(cannon, 5.2, 0.2, 1.2));

  worldGroup.add(at(new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.28, 10, 26, Math.PI), new THREE.MeshStandardMaterial({ color: 0x15803d })), 0, 0.3, -12.6));
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.1), new THREE.MeshBasicMaterial({ map: makeSignTex('2027 BALL DROP STAGE', 'MAKE YOUR NEW YEAR WISH!', '#1e1b4b', '#ffe066') })), 0, 4.1, -12.6));
  createBench(-7.8, 0.2, -5.2, Math.PI / 2, 0x334155);
  createBench(6.2, 0.2, 8.2, -0.6, 0x334155);

  // NPC 엠마: 크리스마스 트리 앞!
  createNPC({ shirt: 0x991b1b, pants: 0x1e293b, hair: 0x8c5a3c, scarf: 0xfef3c7, coat: true, hairStyle: 'bob' }, spot, new THREE.Vector3(-6.2, 0.2, 6.2), 0.85);

  let cannonRecoil = 0;
  addSpotInteractable({
    id:'m_us', type:'mission', btn:'🎉 브로드웨이 컨페티 대포 쏘기 [E]',
    pos: new THREE.Vector3(5.2, 0.2, 1.8), radius: 3.1,
    onMission: () => {
      cannonRecoil = 1.0;
      spawnConfettiBurst(5.2, 2.0, 0.8, 95);
      spawnSkyFireworks(0, 16, -14);
      return '빵!! 브로드웨이 하늘 가득 오색 컨페티가 폭포처럼 쏟아졌어요! (+100점)';
    }
  });
  addSpotInteractable({ id:'w_us', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🎆 5·4·3·2·1 볼드롭 & 2027 소원 [E]', pos: new THREE.Vector3(0, 0.2, -11.4), radius: 3.6 });

  PLACE_CROWD_CFG.us = {
    benches: [{ x: -7.8, z: -5.2, rotY: Math.PI / 2 }, { x: 6.2, z: 8.2, rotY: -0.6 }],
    gazeTarget: new THREE.Vector3(0, 14, -22),
    spots: [{x:-3.2,z:-3.5},{x:2.6,z:-4.8},{x:-1.8,z:-8.2},{x:3.4,z:-9.4},{x:-4.4,z:0.8},{x:2.2,z:0.4},{x:-8.6,z:-1.5},{x:8.2,z:3.8},{x:-3.8,z:9.4},{x:3.2,z:9.6},{x:-9.8,z:9.2},{x:0.6,z:-1.8},{x:-5.6,z:-9.2},{x:4.4,z:-1.5}]
  };

  let lastSec = -1;
  PLACE_ANIMS.push((dt, t) => {
    const cyc = Math.floor(t) % 9, val = Math.max(0, 5 - cyc);
    if (cyc !== lastSec) { lastSec = cyc; drawCD(val); if (val === 0 && cyc === 5) spawnSkyFireworks(0, 20, -20); }
    dropBall.position.y = val > 0 ? 21.6 + (val / 5) * 5.6 : 21.2 + Math.sin(t * 9) * 0.22;
    cab1.position.x += dt * 7.6; if (cab1.position.x > 22) cab1.position.x = -22;
    cab2.position.x -= dt * 6.8; if (cab2.position.x < -22) cab2.position.x = 22;
    // 아이스링크 스케이터 2명 8자 주행
    skater1.position.set(10.0 + Math.cos(t * 1.1) * 2.1, 0.3, -7.2 + Math.sin(t * 1.1) * 2.8);
    skater1.rotation.y = Math.atan2(-Math.sin(t * 1.1) * 2.1, Math.cos(t * 1.1) * 2.8);
    skater2.position.set(10.0 + Math.cos(t * 1.1 + Math.PI) * 1.8, 0.3, -7.2 + Math.sin(t * 1.1 + Math.PI) * 2.4);
    skater2.rotation.y = Math.atan2(-Math.sin(t * 1.1 + Math.PI) * 1.8, Math.cos(t * 1.1 + Math.PI) * 2.4);
    if (cannonRecoil > 0) { cannonRecoil = Math.max(0, cannonRecoil - dt * 3); barrel.position.z = -0.2 + cannonRecoil * 0.35; }
  });
};

// =================================================
// 3. 🇵🇪 페루 마추픽추 (S자 안데스 산길 · 잉카 유적 · 고대 해시계 맞추기!)
// =================================================
function _peCenterX(z) {
  // z: 11 (입구) → 4 (좌측 S커브) → -4 (우측 S커브) → -13 (정상 태양의 문)
  const u = _clamp((11 - z) / 24, 0, 1);
  return -Math.sin(u * Math.PI * 2) * 5.4;
}
PLACE_HEIGHT.pe = (x, z) => {
  const u = _clamp((11.5 - z) / 25, 0, 1);
  return 0.2 + u * 6.8;
};
PLACE_BOUNDS.pe = (x, z) => {
  if (z > 12.5 || z < -15.8) return false;
  if (z >= 8.2 && Math.abs(x) <= 9.2) return true; // 하단 입구 테라스
  if (z <= -10.5 && Math.abs(x) <= 8.2) return true; // 정상 태양의 문 광장
  return Math.abs(x - _peCenterX(z)) <= 4.8; // 넓은 S자 산길
};

PLACE_BUILDERS.pe = (spot) => {
  const H = PLACE_HEIGHT.pe;
  scene.fog = new THREE.FogExp2(0x9fb8c7, 0.0076);
  worldGroup.add(createSkyDome([[0,'#26466d'],[0.38,'#5682a3'],[0.7,'#d9a87c'],[1,'#f8e4be']]));
  worldGroup.add(new THREE.HemisphereLight(0xfff1d6, 0x3b4f3a, 0.96));
  const sun = at(new THREE.DirectionalLight(0xffd28a, 1.4), 18, 28, -14); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(10, 14, -76, 0xffd166);

  playerPos.set(0, H(0, 11.2), 11.2); playerYaw = Math.PI; camYaw = 0; camDist = 7.0;

  // 안데스 계단식 녹색 산비탈 전체 메쉬 + S자 잉카 돌길!
  const hillGeo = new THREE.PlaneGeometry(34, 34, 28, 28);
  hillGeo.rotateX(-Math.PI / 2);
  const pa = hillGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const vx = pa.getX(i), vz = pa.getZ(i) - 1.5;
    pa.setZ(i, vz); pa.setY(i, H(vx, vz) - 0.18);
  }
  hillGeo.computeVertexNormals();
  const hill = new THREE.Mesh(hillGeo, new THREE.MeshStandardMaterial({ map: makeTex('#4a7c44','#3d6938','#5d9154',10,10,'grass'), roughness: 0.95 }));
  hill.receiveShadow = true; worldGroup.add(hill);

  const stoneM = new THREE.MeshStandardMaterial({ map: makeTex('#8c857b','#787066','#5e564d',4,2,'brick'), roughness: 0.92 });
  // S자 산길 잉카 석판 32단!
  for (let i = 0; i < 32; i++) {
    const z = 11.0 - i * 0.78, x = _peCenterX(z), y = H(x, z);
    const slab = at(new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.35, 1.15), stoneM), x, y - 0.14, z);
    slab.receiveShadow = true; worldGroup.add(slab);
  }

  // 안데스 운해 & 웅장한 봉우리 5개
  const clouds = [];
  for (let i = 0; i < 16; i++) {
    const cl = at(new THREE.Mesh(new THREE.SphereGeometry(5.5 + (i % 3) * 2.2, 12, 10), new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.55 })), (i - 7.5) * 6.5, -2.0 + (i % 2) * 1.6, -24 - (i % 4) * 7);
    cl.scale.set(1.6, 0.45, 1.2); worldGroup.add(cl); clouds.push(cl);
  }
  const mtM = new THREE.MeshStandardMaterial({ color: 0x2f5e42, roughness: 0.95 });
  [[0,-58,19,38],[-26,-50,16,30],[26,-48,16,32],[-40,-36,15,24],[38,-38,15,26]].forEach(([mx,mz,mr,mh]) => worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 9), mtM), mx, mh / 2 - 4, mz)));

  // 잉카 석조 유적 & 초가지붕 + 안데스 직물 판초 시장
  [[-10.2, 7.6], [10.4, 7.2], [11.2, -4.5], [-10.8, -8.5]].forEach(([bx, bz]) => {
    const by = H(bx, bz);
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 3.6), stoneM), bx, by + 1.2, bz));
    const rf = at(new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.7, 4), new THREE.MeshStandardMaterial({ color: 0xb8965c })), bx, by + 3.25, bz); rf.rotation.y = Math.PI / 4; worldGroup.add(rf);
  });
  const pCols = [0xe63946, 0xf4a261, 0xe9c46a, 0x2a9d8f, 0x457b9d];
  for (let i = 0; i < 5; i++) worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.5, 0.1), new THREE.MeshStandardMaterial({ color: pCols[i] })), -8.8 + i * 0.72, H(-8.8, 3.8) + 1.1, 3.8));

  // ☀️ 고대 잉카 해시계 (인티와타나 — S자 커브 중간 우측 전망터!)
  const sdX = 5.4, sdZ = -2.2, sdY = H(sdX, sdZ);
  const sundial = new THREE.Group();
  sundial.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 0.6, 12), stoneM), 0, 0.3, 0));
  const dialRing = new THREE.Group();
  dialRing.add(at(new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.14, 8, 24), new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.75, roughness: 0.3 })), 0, 0.75, 0)).rotation.x = Math.PI / 2;
  dialRing.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.35, 0.32), stoneM), 0, 1.3, 0));
  sundial.add(dialRing);
  const sunBeam = at(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1.5, 16, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0, side: THREE.DoubleSide })), 0, 8.5, 0);
  sundial.add(sunBeam);
  worldGroup.add(at(sundial, sdX, sdY, sdZ));

  // 정상 태양의 문 (Intipunku) + 제단 촛불
  const topY = H(0, -13.6);
  const topPad = at(new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.5, 6.2), stoneM), 0, topY - 0.18, -13.6); topPad.receiveShadow = true; worldGroup.add(topPad);
  [-2.6, 2.6].forEach(gx => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.4, 1.4), stoneM), gx, topY + 2.2, -15.4)));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.2, 1.6), stoneM), 0, topY + 4.6, -15.4));
  ceremonyObjs.candles = [-1.4, 1.4].map(cx => { const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffd166 })), cx, topY + 1.4, -15.0); fl.visible = false; worldGroup.add(fl); return fl; });
  [-1.4, 1.4].forEach(cx => worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.1, 10), stoneM), cx, topY + 0.65, -15.0)));

  // 벤치 2개 + 고산 나무 다양화 + 알파카 3마리
  createBench(-2.6, H(-2.6, 9.6), 9.6, 0.3, 0x8c6244);
  createBench(-4.6, topY, -12.6, 0.5, 0x8c6244);
  [[-11.8,10.2],[11.5,9.6],[-11.4,-1.2],[12.0,-9.8],[-8.8,-14.6],[8.8,-14.2]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('andes', i + 21), x, H(x, z), z)));
  const alp1 = at(createAnimal('alpaca'), 4.8, H(4.8, 9.4), 9.4); alp1.rotation.y = -0.8; worldGroup.add(alp1);
  const alp2 = at(createAnimal('alpaca'), -8.2, H(-8.2, 1.2), 1.2); alp2.rotation.y = 0.9; worldGroup.add(alp2);
  const alp3 = at(createAnimal('alpaca'), 4.8, topY, -12.4); alp3.rotation.y = -0.7; worldGroup.add(alp3);

  // NPC 마테오: S길 좌측 잉카 판초 시장 앞!
  createNPC({ shirt: 0xc93b2b, pants: 0x2b2623, hair: 0x1c1714, scarf: 0xe9c46a }, spot, new THREE.Vector3(-5.8, H(-5.8, 4.6), 4.6), 0.95);

  let dialAligned = false;
  addSpotInteractable({
    id:'m_pe', type:'mission', btn:'☀️ 고대 잉카 해시계(인티와타나) 맞추기 [E]',
    pos: new THREE.Vector3(sdX, sdY, sdZ + 1.2), radius: 3.1,
    onMission: () => {
      dialAligned = true;
      sunBeam.material.opacity = 0.28;
      spawnConfettiBurst(sdX, sdY + 2.0, sdZ, 45);
      return '고대 해시계가 첫 태양빛과 완벽히 맞물리며 황금빛 기둥이 솟아올랐어요! (+100점)';
    }
  });
  addSpotInteractable({ id:'w_pe', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'☀️ 태양의 문에서 2027 소원 빌기 [E]', pos: new THREE.Vector3(0, topY, -13.6), radius: 3.6 });

  PLACE_CROWD_CFG.pe = {
    benches: [{ x: -2.6, z: 9.6, rotY: 0.3 }, { x: -4.6, z: -12.6, rotY: 0.5 }],
    gazeTarget: new THREE.Vector3(10, 14, -45),
    spots: [{x:2.6,z:9.8},{x:-5.4,z:9.4},{x:-3.8,z:5.6},{x:-4.6,z:2.4},{x:-1.2,z:0.4},{x:3.2,z:-1.4},{x:5.2,z:-5.2},{x:2.4,z:-8.4},{x:-2.2,z:-11.8},{x:2.8,z:-12.2},{x:0.2,z:-14.4},{x:-6.4,z:6.8},{x:4.4,z:7.8},{x:-3.4,z:-13.6}]
  };

  PLACE_ANIMS.push((dt, t) => {
    clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.25 + i) * 0.012; });
    alp1.position.y = H(4.8, 9.4) + Math.abs(Math.sin(t * 2.2)) * 0.05;
    alp3.rotation.y = -0.7 + Math.sin(t * 1.1) * 0.25;
    if (dialAligned) { dialRing.rotation.y += dt * 1.4; sunBeam.material.opacity = 0.22 + Math.sin(t * 4) * 0.08; }
  });
};
