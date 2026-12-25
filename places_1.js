// =================================================
// places_1.js (v3.1) · 정동진 · 뉴욕 타임스퀘어 · 마추픽추
// - 3-NPC (0/1/2번) 완비 · PLACE_CROWD_CFG 완비 · 512px 범프맵 · 네온 반사 · 산악 운무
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
// 1. 🇰🇷 한국 정동진 (한옥역·썬크루즈·모래시계·바다열차·포장마차 3종·청사초롱·전망대 · NPC 3명)
// =================================================
PLACE_HEIGHT.kr = (x, z) => _climbY(z);
PLACE_BOUNDS.kr = (x, z) => _climbBounds(x, z);

PLACE_BUILDERS.kr = (spot) => {
  scene.fog = new THREE.FogExp2(0x3a2c44, 0.0075);
  worldGroup.add(createSkyDome([[0,'#0e1529'],[0.32,'#34294f'],[0.62,'#b85c52'],[0.84,'#ffb067'],[1,'#243d54']]));
  worldGroup.add(new THREE.HemisphereLight(0xffd0a8, 0x2a3142, 0.9));
  const sun = at(new THREE.DirectionalLight(0xffa45b, 1.38), 22, 16, -24); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -24; sun.shadow.camera.right = 24; sun.shadow.camera.top = 24; sun.shadow.camera.bottom = -28; worldGroup.add(sun);

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.9;

  // 수평선 동해 바다 + 파도 거품 + 해돋이 첫 태양 + 갯바위
  const sea = at(new THREE.Mesh(new THREE.PlaneGeometry(170, 120), new THREE.MeshStandardMaterial({ color: 0x1a5373, roughness: 0.16, metalness: 0.45 })), 0, -0.35, -52);
  sea.rotation.x = -Math.PI / 2; worldGroup.add(sea);
  const waveFoam = at(new THREE.Mesh(new THREE.PlaneGeometry(96, 0.95), new THREE.MeshBasicMaterial({ color: 0xfde6d2, transparent: true, opacity: 0.5 })), 0, -0.3, -22);
  waveFoam.rotation.x = -Math.PI / 2; worldGroup.add(waveFoam);
  createSunriseSun(0, 9.6, -78, 0xff7b3b);
  [[-15, -24, 2.8], [16, -20, 2.4], [19, -28, 3.2]].forEach(([rx, rz, rr]) => {
    const rk = at(new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), new THREE.MeshStandardMaterial({ color: 0x47413f, roughness: 0.95 })), rx, rr * 0.25, rz); rk.scale.set(1.4, 0.65, 1.1); worldGroup.add(rk);
  });

  // 모래사장 & 광장 바닥 (512px 범프맵)
  const beach = at(new THREE.Mesh(new THREE.BoxGeometry(38, 0.4, 30), makeSurfaceMat('#d9c29c','#ccb188','#e5d2b3',10,8,'sand')), 0, -0.1, 3.0); beach.receiveShadow = true; worldGroup.add(beach);
  const plaza = at(new THREE.Mesh(new THREE.BoxGeometry(24, 0.2, 11.5), makeSurfaceMat('#8c7f73','#7d7064','#5c5249',8,4,'tile')), 0, 0.1, 7.2); plaza.receiveShadow = true; worldGroup.add(plaza);

  // 썬크루즈 호텔
  const cruise = new THREE.Group(), cWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  cruise.add(at(new THREE.Mesh(new THREE.BoxGeometry(9, 4.5, 5), new THREE.MeshStandardMaterial({ color: 0x4a4644 })), 0, 2.2, 0));
  cruise.add(at(new THREE.Mesh(new THREE.BoxGeometry(11.5, 2.4, 3.8), new THREE.MeshStandardMaterial({ color: 0x1e3a5f })), 0, 5.4, 0));
  cruise.add(at(new THREE.Mesh(new THREE.BoxGeometry(10.2, 2.6, 3.4), cWhite), 0, 7.8, 0));
  cruise.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.8, 3.0), cWhite), -0.8, 9.8, 0));
  cruise.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 2.2, 10), new THREE.MeshStandardMaterial({ color: 0xd62828 })), -2.0, 11.4, 0));
  for (let wx = -4; wx <= 4; wx += 1.6) cruise.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.55), new THREE.MeshBasicMaterial({ color: 0xffe49e })), wx, 7.8, 1.75));
  worldGroup.add(at(cruise, 17.5, 0.2, -10.5));

  // 정동진역 (한옥 기와 지붕 + 붉은 기둥 + 역명판)
  const stWall = at(new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.2, 3.4), makeSurfaceMat('#ebe2d0','#ddd2bc','#8c7f6c',3,2,'brick')), -7.6, 1.8, 13.4); stWall.castShadow = true; worldGroup.add(stWall);
  [-11.2, -8.8, -6.4, -4.0].forEach(px => worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 10), new THREE.MeshStandardMaterial({ color: 0x9e2b21 })), px, 1.8, 11.65)));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.55, 4.6), new THREE.MeshStandardMaterial({ color: 0x2c3e4c })), -7.6, 3.65, 13.4));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.72, 2.9), new THREE.MeshStandardMaterial({ color: 0x253542 })), -7.6, 4.28, 13.4));
  const krSign = at(new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.1), new THREE.MeshBasicMaterial({ map: makeSignTex('정 동 진 역', 'JEONGDONGJIN', '#1b3a4b', '#ffe082') })), -7.6, 2.75, 11.62); krSign.rotation.y = Math.PI; worldGroup.add(krSign);

  // 해돋이 바다열차 & 선로 + 레일바이크
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(70, 0.12, 2.4), new THREE.MeshStandardMaterial({ color: 0x4b4642 })), 0, 0.08, -1.6));
  const train = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const car = at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.2, 1.9), new THREE.MeshStandardMaterial({ color: i === 0 ? 0xc93b2b : 0xf1f5f9, roughness: 0.4 })), i * 7.2 - 7.2, 1.35, 0); car.castShadow = true; train.add(car);
    train.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 1.94), new THREE.MeshBasicMaterial({ color: 0xffe49e })), i * 7.2 - 7.2, 1.65, 0));
  }
  worldGroup.add(at(train, -18, 0.1, -1.6));
  const rb = new THREE.Group();
  rb.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.16, 1.2), new THREE.MeshStandardMaterial({ color: 0xfacc15 })), 0, 0.42, 0));
  rb.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 0.08), new THREE.MeshStandardMaterial({ color: 0x0284c7 })), 0, 1.15, -0.5));
  rb.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 1.4), new THREE.MeshStandardMaterial({ color: 0x0284c7 })), 0, 1.72, 0));
  worldGroup.add(at(rb, 9.2, 0.2, -1.6));

  // 거대 모래시계 공원 조형물
  const hg = new THREE.Group(), gm = new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.65, roughness: 0.28 }), sandM = new THREE.MeshStandardMaterial({ color: 0xf4a261, transparent: true, opacity: 0.85 });
  hg.add(at(new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.24, 12, 32), gm), 0, 2.6, 0));
  const topCone = at(new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.7, 16), sandM), 0, 3.45, 0); topCone.rotation.x = Math.PI; hg.add(topCone);
  hg.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.7, 16), sandM), 0, 1.75, 0));
  worldGroup.add(at(hg, -8.8, 0.2, 5.2));

  // 청사초롱 길 + 따뜻한 바닥 조명 반사
  [[-3.2, 9.8], [3.2, 9.8], [-3.2, 5.4], [3.2, 5.4], [-3.2, 2.4], [3.2, 2.4]].forEach(([lx, lz]) => {
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.8, 6), new THREE.MeshStandardMaterial({ color: 0x2c2420 })), lx, 1.5, lz));
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.3, 10), new THREE.MeshBasicMaterial({ color: 0xef4444 })), lx, 2.75, lz));
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.3, 10), new THREE.MeshBasicMaterial({ color: 0x2563eb })), lx, 2.45, lz));
    createNeonFloorGlow(lx, 0.2, lz, 0xffa45b, 3.2, 3.2, 0.24);
  });

  // 「2027 정동진」 포토존 아치 + 캠프파이어 2개
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.8, 0.22), new THREE.MeshStandardMaterial({ color: 0xd62828 })), -5.4, 1.6, 10.6));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.8, 0.22), new THREE.MeshStandardMaterial({ color: 0xd62828 })), -2.2, 1.6, 10.6));
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.9), new THREE.MeshBasicMaterial({ map: makeSignTex('2027 정동진 ♥', 'HAPPY NEW YEAR', '#1e1b2e', '#ffe066') })), -3.8, 3.05, 10.6));

  const fires = [];
  [[-6.2, 8.8], [5.8, 3.2]].forEach(([fx, fz]) => {
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.38, 10), new THREE.MeshStandardMaterial({ color: 0x2d2d30 })), fx, 0.35, fz));
    const fl = at(new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 8), new THREE.MeshBasicMaterial({ color: 0xff7b29 })), fx, 0.88, fz); worldGroup.add(fl); fires.push(fl);
    worldGroup.add(at(new THREE.PointLight(0xff8c42, 1.4, 8), fx, 1.1, fz));
  });

  // 포장마차 & 푸드트럭 3종
  const makeKrStall = (x, z, rotY, col, t1, t2) => {
    const s = new THREE.Group();
    s.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 1.5), makeSurfaceMat('#6e442b','#5c3822','#331d10',2,1,'wood')), 0, 0.5, 0));
    s.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 2.0), new THREE.MeshStandardMaterial({ color: col })), 0, 2.42, 0));
    [-1.45, 1.45].forEach(px => s.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), new THREE.MeshStandardMaterial({ color: 0x3b2a22 })), px, 1.2, 0.65)));
    s.add(at(new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.7), new THREE.MeshBasicMaterial({ map: makeSignTex(t1, t2, '#241712', '#fde047') })), 0, 2.02, 0.78));
    s.rotation.y = rotY; worldGroup.add(at(s, x, 0.2, z)); return s;
  };
  makeKrStall(8.2, 5.2, -0.4, 0xd97706, '해돋이 떡국·어묵', '뜨끈한 새해 국물!');
  const steam = at(new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })), 7.8, 1.4, 5.2); worldGroup.add(steam);
  makeKrStall(8.4, 9.2, -0.8, 0xb53d28, '겨울 붕어빵·호떡', '팥/슈크림 3개 2000원');
  makeKrStall(-8.6, 9.6, 0.7, 0x2c7a4b, '새벽 핫초코·커피', 'AM 5:30 OPEN!');

  // 빨간/하얀 등대 + 한국 소나무 숲 (createDiverseTree 적용)
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, 5.4, 14), new THREE.MeshStandardMaterial({ color: 0xc93524 })), 11.2, 2.8, -5.0));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.8, 12), new THREE.MeshBasicMaterial({ color: 0xffe49e })), 11.2, 5.9, -5.0));
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.9, 12), new THREE.MeshStandardMaterial({ color: 0x242424 })), 11.2, 6.7, -5.0));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.82, 4.6, 12), cWhite), -11.4, 2.4, -4.8));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.7, 10), new THREE.MeshBasicMaterial({ color: 0xffe49e })), -11.4, 5.0, -4.8));
  [[-11.0, 9.2], [10.8, 7.6], [-5.2, -3.6], [5.8, -3.8], [-10.8, 2.0]].forEach(([x, z], i) => worldGroup.add(at(createDiverseTree('korean_pine', i + 11), x, 0.2, z)));

  // 10m 정동진 해돋이 전망대 & 소원 종 + 소원 담장 + 전망 망원경 2대
  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0x7a563c, 0xc93524);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.8, 10.2, 8.4), makeSurfaceMat('#5c524d','#4a413d','#2b2623',5,4,'brick')), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.35, 8.8), makeSurfaceMat('#8c6244','#755035','#3d2514',6,3,'wood')), 0, 10.0, -15.8));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 0.3), new THREE.MeshStandardMaterial({ color: 0x5c3a21 })), -5.2, 11.6, -18.5));
  const bell = at(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 1.2, 16), new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.75, roughness: 0.25 })), -5.2, 11.7, -18.5); worldGroup.add(bell);
  ceremonyObjs.bell = bell;
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.1, 0.22), new THREE.MeshStandardMaterial({ color: 0x6e442b })), 5.2, 11.2, -18.6));
  const pCols = [0xff6b6b, 0xffe066, 0x4cc9f0, 0x86efac, 0xf472b6];
  for (let i = 0; i < 6; i++) worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 0.08), new THREE.MeshBasicMaterial({ color: pCols[i % 5] })), 3.7 + i * 0.6, 11.4 + (i % 2) * 0.35, -18.45));
  [-2.6, 2.6].forEach(tx => {
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x334155 })), tx, 10.8, -19.2));
    const scope = at(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.75, 10), new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.6 })), tx, 11.55, -19.3); scope.rotation.x = Math.PI / 2; worldGroup.add(scope);
  });
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.1), new THREE.MeshBasicMaterial({ map: makeSignTex('2027 정동진 해돋이 전망대', '해발 10m · 소원을 외쳐보세요!', '#1e293b', '#ffe082') })), 0, 12.2, -19.2));

  createBench(-5.6, 0.2, 3.6, 0.3, 0x7c5338);
  createBench(4.8, 10.0, -14.4, -0.5, 0x7c5338);

  // 3명의 서로 다른 토픽 NPC 배치 (박 역장님 / 김 사장님 / 서연 작가)
  createNPC({ shirt: 0x1e3a5f, pants: 0x1f2937, hair: 0x334155, scarf: 0xd62828 }, spot, new THREE.Vector3(-3.8, 0.2, 7.6), 0.6, 0);
  createNPC({ shirt: 0xb53d28, pants: 0x1e293b, hair: 0x261c18, apron: 0xfef3c7, chefHat: true, coat: false }, spot, new THREE.Vector3(6.2, 0.2, 5.4), -0.9, 1);
  createNPC({ shirt: 0x2c4a52, pants: 0x1f2937, hair: 0x4a3228, scarf: 0xf4a261 }, spot, new THREE.Vector3(-3.2, 10.0, -14.8), 0.7, 2);

  const gull = at(createAnimal('seagull'), 5.4, 0.22, 8.8); worldGroup.add(gull);
  const flyGull1 = at(createAnimal('seagull'), -8, 12, -18), flyGull2 = at(createAnimal('seagull'), 7, 13.5, -22);
  worldGroup.add(flyGull1); worldGroup.add(flyGull2);
  addSpotInteractable({ id:'m_kr', type:'mission', btn:'🍲 갈매기 먹이 & 따뜻한 떡국 나눔 [E]', pos: new THREE.Vector3(5.4, 0.2, 8.8), radius: 2.8, doneMsg:'따뜻한 새해 정을 나누고 갈매기들도 날아올랐어요! (+100점)' });
  addSpotInteractable({ id:'w_kr', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🌅 동해 향해 2027 소원 외치기 & 타종 [E]', pos: new THREE.Vector3(0, 10.0, -17.2), radius: 3.4 });

  PLACE_CROWD_CFG.kr = {
    benches: [{ x: -5.6, z: 3.6, rotY: 0.3 }, { x: 4.8, z: -14.4, rotY: -0.5 }],
    gazeTarget: new THREE.Vector3(0, 10, -78),
    spots: [{x:-1.8,z:6.8},{x:2.6,z:7.2},{x:4.4,z:4.4},{x:-6.2,z:6.6},{x:1.8,z:4.2},{x:-2.2,z:3.8},{x:-5.6,z:-15.6},{x:2.8,z:-16.2},{x:4.2,z:-13.2},{x:-1.8,z:-13.6},{x:7.0,z:7.6},{x:-4.6,z:9.2},{x:0.6,z:4.8},{x:-6.6,z:2.8}]
  };

  PLACE_ANIMS.push((dt, t) => {
    train.position.x += dt * 7.5; if (train.position.x > 34) train.position.x = -34;
    steam.position.y = 1.4 + ((t * 0.7) % 1.2);
    fires.forEach((f, i) => f.scale.setScalar(0.88 + Math.sin(t * 9 + i) * 0.16));
    gull.position.y = 0.22 + Math.abs(Math.sin(t * 3.5)) * 0.08;
    flyGull1.position.x = Math.sin(t * 0.6) * 14; flyGull2.position.x = Math.cos(t * 0.5) * 14;
    waveFoam.position.z = -22 + Math.sin(t * 1.4) * 0.6;
  });
};

// =================================================
// 2. 🇺🇸 뉴욕 타임스퀘어 (실시간 볼드롭 + 브로드웨이 네온 바닥반사 + 푸드트럭 + 눈더미 · NPC 3명)
// =================================================
PLACE_HEIGHT.us = (x, z) => _climbY(z);
PLACE_BOUNDS.us = (x, z) => _climbBounds(x, z);

PLACE_BUILDERS.us = (spot) => {
  scene.fog = new THREE.FogExp2(0x161b30, 0.0085);
  worldGroup.add(createSkyDome([[0,'#060917'],[0.45,'#151c38'],[0.8,'#2c2754'],[1,'#14182b']]));
  worldGroup.add(new THREE.HemisphereLight(0x9ec5ff, 0x261f33, 0.88));
  const moon = at(new THREE.DirectionalLight(0xffe4b8, 1.25), 14, 24, 16); moon.castShadow = true; worldGroup.add(moon);
  createParticles(0xffffff, 280);

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.9;

  // 젖은 겨울 아스팔트 + 눈 쌓인 인도 + 눈더미
  const road = at(new THREE.Mesh(new THREE.BoxGeometry(36, 0.2, 42), makeSurfaceMat('#252833','#1e212b','#323645',10,12,'cobble',{ wet:true })), 0, -0.02, -4); road.receiveShadow = true; worldGroup.add(road);
  [-8.8, 8.8].forEach(x => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.24, 34), makeSurfaceMat('#cbd5e1','#b6c3d4','#f8fafc',4,12,'snow')), x, 0.1, 0)));
  for (let x = -4.2; x <= 4.2; x += 1.2) { const cw = at(new THREE.Mesh(new THREE.PlaneGeometry(0.65, 2.8), new THREE.MeshBasicMaterial({ color: 0xe5e7eb })), x, 0.09, 5.2); cw.rotation.x = -Math.PI / 2; worldGroup.add(cw); }
  [[-9.2, 9.2, 1.5, 0.5, 1.2], [9.4, 9.4, 1.6, 0.55, 1.2], [-9.4, 2.2, 1.4, 0.48, 1.1]].forEach(([x,z,rx,ry,rz]) => createSnowMound(x, 0.22, z, rx, ry, rz));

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

  // 브로드웨이 네온 빌딩 + 젖은 도로 위 네온 바닥 반사 글로우!
  [[-12.2, -10, 'BROADWAY', 'MUSICAL 2027', '#991b1b', '#fde047', 0xff595e], [-12.2, -1, 'NEW YORK', 'WISH 2027', '#1d4ed8', '#7dd3fc', 0x38bdf8], [-12.2, 8, 'I ♥ NYC', 'WINTER NIGHT', '#7e22ce', '#f5d0fe', 0xc084fc],
   [12.2, -10, 'MERRY', 'CHRISTMAS', '#15803d', '#fef08a', 0x4ade80], [12.2, -1, 'HELLO', 'TIMES SQ', '#c2410c', '#fed7aa', 0xfb923c], [12.2, 8, 'HOT COCOA', 'CAROL LIVE', '#3b2016', '#fde047', 0xffd166]].forEach(([x, z, t1, t2, bg, fg, glow]) => {
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 18, 7.6), new THREE.MeshStandardMaterial({ color: 0x1d2336 })), x, 9, z));
    const bd = at(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.8), new THREE.MeshBasicMaterial({ map: makeSignTex(t1, t2, bg, fg, 256, 384) })), x + (x < 0 ? 3.45 : -3.45), 7.2, z);
    bd.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; worldGroup.add(bd);
    createNeonFloorGlow(x + (x < 0 ? 5.6 : -5.6), 0.14, z, glow, 6.2, 7.0, 0.42);
  });

  // 초대형 크리스마스 트리
  const tree = new THREE.Group();
  tree.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.4, 10), new THREE.MeshStandardMaterial({ color: 0x5c3a21 })), 0, 0.7, 0));
  [[2.5,2.7,2.2],[2.0,2.5,3.9],[1.45,2.3,5.5],[0.9,2.0,6.9]].forEach(([r,h,y]) => {
    tree.add(at(new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), new THREE.MeshStandardMaterial({ color: 0x155d34, roughness: 0.85 })), 0, y, 0));
    for (let i = 0; i < 8; i++) { const a = Math.PI * 2 / 8 * i; tree.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff4d4d : 0xffe066 })), Math.cos(a) * r * 0.78, y - h * 0.3, Math.sin(a) * r * 0.78)); }
  });
  tree.add(at(new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), new THREE.MeshBasicMaterial({ color: 0xffe066 })), 0, 8.2, 0));
  [[-1.2,0.9,0xd62828],[1.1,1.0,0x2a9d8f],[0.1,1.4,0xf4a261]].forEach(([gx,gz,gc]) => tree.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.65,0.55,0.65), new THREE.MeshStandardMaterial({ color: gc })), gx, 0.35, gz)));
  worldGroup.add(at(tree, -6.2, 0.22, 4.2));

  // 핫초코 & 프레즐 푸드트럭 (마르코 셰프 매대)
  const truck = new THREE.Group();
  truck.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.3, 1.9), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45 })), 0, 1.4, 0));
  truck.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.25, 2.05), new THREE.MeshStandardMaterial({ color: 0xf8fafc })), 0, 2.6, 0));
  truck.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.85), new THREE.MeshBasicMaterial({ map: makeSignTex('HOT COCOA', 'NY PRETZEL', '#241712', '#fde047') })), 0, 2.0, 0.98));
  truck.rotation.y = -0.5; worldGroup.add(at(truck, 8.2, 0.22, 5.2));

  // 노란 택시 & 소화전 & 증기
  const cab = new THREE.Group(), ym = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 }), dm = new THREE.MeshStandardMaterial({ color: 0x1e2024 });
  cab.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.65, 1.85), ym), 0, 0.62, 0));
  cab.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.58, 1.65), ym), -0.15, 1.18, 0));
  cab.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.62), new THREE.MeshBasicMaterial({ color: 0xfff3b0 })), -0.1, 1.58, 0));
  [[-1.2,0.34,0.88],[1.2,0.34,0.88],[-1.2,0.34,-0.88],[1.2,0.34,-0.88]].forEach(([wx,wy,wz]) => { const w = at(new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.22,12), dm), wx, wy, wz); w.rotation.x = Math.PI/2; cab.add(w); });
  worldGroup.add(at(cab, -14, 0.08, 3.0));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.68, 10), new THREE.MeshStandardMaterial({ color: 0xd62828 })), 4.8, 0.56, 7.6));
  const nySteam = at(new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28 })), -3.2, 0.55, 6.2); worldGroup.add(nySteam);

  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0x2a324a, 0xffe066);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.6, 10.2, 8.4), new THREE.MeshStandardMaterial({ color: 0x1a2033, roughness: 0.5 })), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.35, 8.8), new THREE.MeshStandardMaterial({ color: 0x3b4968 })), 0, 10.0, -15.8));
  worldGroup.add(at(new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.28, 10, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0x15803d })), 0, 10.2, -18.5));
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.0), new THREE.MeshBasicMaterial({ map: makeSignTex('2027 NYC SKY DECK', 'COUNTDOWN WISH!', '#1e1b4b', '#ffe066') })), 0, 14.0, -18.5));

  createBench(-4.8, 0.22, 8.4, 0.4, 0x3b4252);
  createBench(4.8, 10.0, -14.4, -0.5, 0x3b4252);

  // 3명의 서로 다른 토픽 NPC 배치 (Emma / Marco / Chloe)
  createNPC({ shirt: 0x991b1b, pants: 0x1e293b, hair: 0x8c5a3c, scarf: 0xfef3c7, coat: true, hairStyle: 'bob' }, spot, new THREE.Vector3(-2.6, 0.22, 8.2), 0.7, 0);
  createNPC({ shirt: 0x15803d, pants: 0x1e293b, hair: 0x261c18, apron: 0xfef3c7, chefHat: true, coat: false }, spot, new THREE.Vector3(6.4, 0.22, 5.6), -0.9, 1);
  createNPC({ shirt: 0x1d4ed8, pants: 0x1e293b, hair: 0x6b4f3a, scarf: 0xfde047, hairStyle: 'ponytail' }, spot, new THREE.Vector3(-3.4, 10.0, -14.8), 0.65, 2);

  const dog = at(createAnimal('dog'), 5.8, 0.22, 8.8); worldGroup.add(dog);
  addSpotInteractable({ id:'m_us', type:'mission', btn:'🎉 브로드웨이 컨페티 & 강아지 교감 [E]', pos: new THREE.Vector3(5.8, 0.22, 8.8), radius: 2.8, onMission: () => { spawnConfettiBurst(5.8, 2.5, 8.8, 60); return '컨페티가 흩날리고 강아지가 꼬리를 흔들며 반겼어요! (+100점)'; } });
  addSpotInteractable({ id:'w_us', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🎆 5·4·3·2·1 볼드롭 & 2027 소원 [E]', pos: new THREE.Vector3(0, 10.0, -17.2), radius: 3.4 });

  PLACE_CROWD_CFG.us = {
    benches: [{ x: -4.8, z: 8.4, rotY: 0.4 }, { x: 4.8, z: -14.4, rotY: -0.5 }],
    gazeTarget: new THREE.Vector3(0, 16, -25),
    spots: [{x:-1.4,z:6.6},{x:2.6,z:7.2},{x:4.4,z:4.4},{x:-4.6,z:5.8},{x:1.8,z:4.2},{x:-2.2,z:3.8},{x:-5.6,z:-15.6},{x:2.8,z:-16.2},{x:4.2,z:-13.2},{x:-1.8,z:-13.6},{x:7.0,z:7.6},{x:-6.8,z:8.8},{x:0.6,z:4.8},{x:3.4,z:9.2}]
  };

  let lastSec = -1;
  PLACE_ANIMS.push((dt, t) => {
    const cyc = Math.floor(t) % 9, val = Math.max(0, 5 - cyc);
    if (cyc !== lastSec) { lastSec = cyc; drawCD(val); if (val === 0 && cyc === 5) spawnSkyFireworks(0, 20, -24); }
    dropBall.position.y = val > 0 ? 19.6 + (val / 5) * 5.8 : 19.2 + Math.sin(t * 9) * 0.22;
    cab.position.x += dt * 7.2; if (cab.position.x > 16) cab.position.x = -16;
    nySteam.position.y = 0.45 + ((t * 0.9) % 1.4);
    dog.position.y = 0.22 + Math.abs(Math.sin(t * 5)) * 0.08;
  });
};

// =================================================
// 3. 🇵🇪 페루 마추픽추 (안데스 설산·짙은 산악 운무·잉카 돌밭·알파카 3마리·태양의 문 · NPC 3명)
// =================================================
PLACE_HEIGHT.pe = (x, z) => _climbY(z);
PLACE_BOUNDS.pe = (x, z) => _climbBounds(x, z);

PLACE_BUILDERS.pe = (spot) => {
  scene.fog = new THREE.FogExp2(0x9fb8c7, 0.011);
  worldGroup.add(createSkyDome([[0,'#26466d'],[0.38,'#5682a3'],[0.7,'#d9a87c'],[1,'#f8e4be']]));
  worldGroup.add(new THREE.HemisphereLight(0xfff1d6, 0x3b4f3a, 0.95));
  const sun = at(new THREE.DirectionalLight(0xffd28a, 1.38), 18, 28, -14); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(10, 12, -74, 0xffd166);
  createLowMist(0xe8f4f8, 16, 1.0, 24, 28);

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.8;

  const ground = at(new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 28), makeSurfaceMat('#4a7c44','#3d6938','#5d9154',8,8,'grass')), 0, 0, 3.0); ground.receiveShadow = true; worldGroup.add(ground);
  const clouds = [];
  for (let i = 0; i < 16; i++) {
    const cl = at(new THREE.Mesh(new THREE.SphereGeometry(5.5 + (i % 3) * 2.2, 12, 10), new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.55 })), (i - 7.5) * 6.5, -2.5 + (i % 2) * 1.6, -24 - (i % 4) * 7);
    cl.scale.set(1.6, 0.45, 1.2); worldGroup.add(cl); clouds.push(cl);
  }
  const mtM = new THREE.MeshStandardMaterial({ color: 0x2f5e42, roughness: 0.95 });
  [[0, -56, 18, 36], [-26, -48, 16, 28], [26, -48, 16, 30]].forEach(([mx, mz, mr, mh]) => worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 9), mtM), mx, mh / 2 - 4, mz)));

  const stoneM = makeSurfaceMat('#8c857b','#787066','#4f473e',4,2,'brick');
  [-8.6, 8.6].forEach(sx => {
    for (let k = 0; k < 3; k++) worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.15, 3.6), stoneM), sx, 0.6 + k * 1.15, 1.5 - k * 3.4));
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 3.4), stoneM), sx, 1.45, 8.4));
    const roof = at(new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.7, 4), new THREE.MeshStandardMaterial({ color: 0xb8965c })), sx, 3.45, 8.4); roof.rotation.y = Math.PI / 4; worldGroup.add(roof);
  });
  const pCols = [0xe63946, 0xf4a261, 0xe9c46a, 0x2a9d8f, 0x457b9d];
  for (let i = 0; i < 5; i++) worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.5, 0.08), new THREE.MeshStandardMaterial({ color: pCols[i] })), -6.8 + i * 0.72, 1.2, 4.8));

  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0x7d756b, 0x5c554c);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.6, 10.2, 8.4), stoneM), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.35, 8.8), makeSurfaceMat('#9c9284','#8a8072','#524b41',6,3,'cobble')), 0, 10.0, -15.8));
  [-2.6, 2.6].forEach(gx => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.4, 1.4), stoneM), gx, 12.2, -18.5)));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.2, 1.6), stoneM), 0, 14.6, -18.5));
  ceremonyObjs.candles = [-1.4, 1.4].map(cx => { const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffd166 })), cx, 11.4, -18.2); fl.visible = false; worldGroup.add(fl); return fl; });
  [-1.4, 1.4].forEach(cx => worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.1, 10), stoneM), cx, 10.65, -18.2)));

  createBench(-6.8, 0.2, 9.2, 0.5, 0x7c5338);
  createBench(4.4, 10.0, -14.4, -0.5, 0x7c5338);

  // 3명의 서로 다른 토픽 NPC 배치 (Mateo / Elena / Diego)
  createNPC({ shirt: 0xc93b2b, pants: 0x2b2623, hair: 0x1c1714, scarf: 0xe9c46a }, spot, new THREE.Vector3(-3.6, 0.2, 7.6), 0.7, 0);
  createNPC({ shirt: 0xe76f51, pants: 0x264653, hair: 0x1c1714, apron: 0xfef3c7, coat: false }, spot, new THREE.Vector3(-5.6, 0.2, 4.4), 1.0, 1);
  createNPC({ shirt: 0x2a9d8f, pants: 0x2b2623, hair: 0x261c18, scarf: 0xf4a261 }, spot, new THREE.Vector3(-3.0, 10.0, -14.8), 0.7, 2);

  const alp1 = at(createAnimal('alpaca'), 5.0, 0.2, 7.6); alp1.rotation.y = -0.6; worldGroup.add(alp1);
  const alp2 = at(createAnimal('alpaca'), 7.4, 0.2, 5.2); alp2.rotation.y = -1.2; worldGroup.add(alp2);
  const alp3 = at(createAnimal('alpaca'), -4.6, 10.0, -14.8); alp3.rotation.y = 0.8; worldGroup.add(alp3);

  addSpotInteractable({ id:'m_pe', type:'mission', btn:'☀️ 고대 잉카 해시계 맞추기 & 알파카 교감 [E]', pos: new THREE.Vector3(5.0, 0.2, 7.6), radius: 2.9, doneMsg:'태양신 인티의 빛이 해시계에 맞고 알파카가 웃어주었어요! (+100점)' });
  addSpotInteractable({ id:'w_pe', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'☀️ 태양의 문에서 2027 소원 빌기 [E]', pos: new THREE.Vector3(0, 10.0, -17.2), radius: 3.4 });

  PLACE_CROWD_CFG.pe = {
    benches: [{ x: -6.8, z: 9.2, rotY: 0.5 }, { x: 4.4, z: -14.4, rotY: -0.5 }],
    gazeTarget: new THREE.Vector3(10, 12, -74),
    spots: [{x:-1.8,z:6.8},{x:2.6,z:7.2},{x:4.4,z:4.4},{x:-3.8,z:3.8},{x:1.8,z:4.2},{x:-2.2,z:3.4},{x:-5.6,z:-15.6},{x:2.8,z:-16.2},{x:4.2,z:-13.2},{x:-1.8,z:-13.6},{x:7.0,z:7.6},{x:-4.6,z:9.2},{x:0.6,z:4.8},{x:3.4,z:9.2}]
  };

  PLACE_ANIMS.push((dt, t) => {
    clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.25 + i) * 0.01; });
    alp1.position.y = 0.2 + Math.abs(Math.sin(t * 2.2)) * 0.05;
    alp3.rotation.y = 0.8 + Math.sin(t * 1.1) * 0.25;
  });
};
