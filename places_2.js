// =================================================
// places_2.js (v3) · 아리산(뿌연 숲안개) · 스위스(함박눈+눈더미) · 파리(비 오는 밤+안개골목+간판 바닥반사+파문)
// =================================================

// =================================================
// 4. 🇹🇼 대만 아리산 운해 (새벽 뿌연 삼나무 숲 안개 · 우롱차 매대 · NPC 3명)
// =================================================
PLACE_HEIGHT.tw = (x, z) => {
  if (z >= 4.0) return 0.4;
  const u = _clamp((4.0 - z) / 18.0, 0, 1);
  return 0.4 + (u * u * (3 - 2 * u)) * 3.4;
};
PLACE_BOUNDS.tw = (x, z) => {
  if (z > 12.2 || z < -16.5) return false;
  if (z >= 3.0 && Math.abs(x) <= 12.0) return true;
  if (z <= -10.5 && Math.abs(x) <= 9.2) return true;
  return Math.abs(x - Math.sin((4 - z) * 0.22) * 2.4) <= 5.2;
};

PLACE_BUILDERS.tw = (spot) => {
  const H = PLACE_HEIGHT.tw;
  scene.fog = new THREE.FogExp2(0x8a6d66, 0.0155); // 🌫️ 뿌연 아리산 숲 안개!
  worldGroup.add(createSkyDome([[0,'#242847'],[0.36,'#6e4d5e'],[0.68,'#d98a6c'],[0.88,'#ffd89c'],[1,'#6b5049']]));
  worldGroup.add(new THREE.HemisphereLight(0xffdfb0, 0x2d4234, 0.94));
  const sun = at(new THREE.DirectionalLight(0xffb86c, 1.35), 20, 18, -22); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(0, 10.2, -78, 0xffaa4c);
  createLowMist(0xffe9dc, 18, 1.0, 26, 28); // 삼나무 숲 사이로 낮게 흐르는 뿌연 안개!

  playerPos.set(0, H(0, 10.2), 10.2); playerYaw = Math.PI; camYaw = 0; camDist = 7.0;

  const forestFloor = at(new THREE.Mesh(new THREE.BoxGeometry(46, 0.4, 42), makeSurfaceMat('#4a5e3d','#3b4d30','#5c724d',12,12,'grass')), 0, -0.35, -2); forestFloor.receiveShadow = true; worldGroup.add(forestFloor);
  const deckM = makeSurfaceMat('#9c6e4b','#875b3b','#4d311c',6,6,'wood');
  const lowDeck = at(new THREE.Mesh(new THREE.BoxGeometry(24, 0.36, 10.5), deckM), 0, 0.22, 7.6); lowDeck.receiveShadow = true; worldGroup.add(lowDeck);

  for (let i = 0; i < 22; i++) {
    const z = 3.2 - i * 0.72, cx = Math.sin((4 - z) * 0.22) * 2.4, y = H(cx, z);
    const seg = at(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.28, 0.95), deckM), cx, y - 0.14, z); seg.receiveShadow = true; worldGroup.add(seg);
    if (i % 4 === 0) [-3.3, 3.3].forEach(ox => {
      worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.3, 8), new THREE.MeshStandardMaterial({ color: 0x5c3a21 })), cx + ox, y + 0.65, z));
      worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff453a })), cx + ox, y + 1.38, z));
    });
  }

  const topY = H(0, -14.2);
  const topDeck = at(new THREE.Mesh(new THREE.CylinderGeometry(7.8, 8.2, 0.45, 24), deckM), 0, topY - 0.22, -13.8); topDeck.receiveShadow = true; worldGroup.add(topDeck);
  [[-4.2,-15.8],[4.2,-15.8]].forEach(([px,pz]) => worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.8, 10), new THREE.MeshStandardMaterial({ color: 0x9e2b21 })), px, topY + 1.9, pz)));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.35, 2.2), new THREE.MeshStandardMaterial({ color: 0x7f1d1d })), 0, topY + 3.9, -15.8));
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.0), new THREE.MeshBasicMaterial({ map: makeSignTex('阿里山 祝山日出', 'CLOUD SEA DECK 2027', '#7f1d1d', '#ffe082') })), 0, topY + 3.3, -15.7));

  const clouds = [];
  for (let i = 0; i < 20; i++) {
    const cl = at(new THREE.Mesh(new THREE.SphereGeometry(6.0 + (i % 3) * 2.2, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe8d6, transparent: true, opacity: 0.56 })), (i - 9.5) * 6.0, -1.6 + (i % 2) * 1.4, -22 - (i % 4) * 8);
    cl.scale.set(1.75, 0.44, 1.25); worldGroup.add(cl); clouds.push(cl);
  }
  const mtM = new THREE.MeshStandardMaterial({ color: 0x26423a, roughness: 0.95 });
  [[-24,-50,18,28],[24,-52,19,30],[0,-64,22,24],[-42,-42,16,22],[42,-44,16,24]].forEach(([mx,mz,mr,mh]) => worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 10), mtM), mx, mh / 2 - 5, mz)));

  // 아리산 목조 기차역 (또렷한 벽돌 기단) & 붉은 산림열차
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.6, 3.8), makeSurfaceMat('#8c5342','#754334','#361e17',3,1,'brick')), -7.6, 0.65, 11.4));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.2, 3.2), new THREE.MeshStandardMaterial({ color: 0x7c4d32 })), -7.6, 2.25, 11.4));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.5, 4.2), new THREE.MeshStandardMaterial({ color: 0x8f2424 })), -7.6, 4.0, 11.4));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 0.2), new THREE.MeshBasicMaterial({ map: makeSignTex('阿里山 祝山站', 'ALISHAN FOREST RAILWAY', '#7f1d1d', '#ffe082') })), -7.6, 3.05, 9.75));

  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(72, 0.14, 2.4), new THREE.MeshStandardMaterial({ color: 0x4b3f36 })), 0, 0.42, 3.6));
  const alTrain = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const car = at(new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.2, 1.8), new THREE.MeshStandardMaterial({ color: 0xb52b20, roughness: 0.4 })), i * 6.7 - 6.7, 1.35, 0); car.castShadow = true; alTrain.add(car);
    alTrain.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.24, 0.36, 1.84), new THREE.MeshStandardMaterial({ color: 0xf4c95d })), i * 6.7 - 6.7, 0.92, 0));
    alTrain.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.62, 1.84), new THREE.MeshBasicMaterial({ color: 0xffe49e })), i * 6.7 - 6.7, 1.68, 0));
  }
  alTrain.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.85, 10), new THREE.MeshStandardMaterial({ color: 0x1e2024 })), 8.4, 2.8, 0));
  worldGroup.add(at(alTrain, -16, 0.44, 3.6));

  // 🚩 기차 출발 신호 깃발대
  const flagStand = new THREE.Group();
  flagStand.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.6, 8), new THREE.MeshStandardMaterial({ color: 0x334155 })), 0, 1.3, 0));
  const signalLight = at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: 0xef4444 })), 0, 2.75, 0); flagStand.add(signalLight);
  const flagPivot = new THREE.Group(); flagPivot.position.set(0.35, 1.6, 0.2);
  flagPivot.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 6), new THREE.MeshStandardMaterial({ color: 0xd4a359 })), 0, 0.65, 0));
  flagPivot.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.58, 0.05), new THREE.MeshBasicMaterial({ color: 0x22c55e })), 0.48, 0.98, 0));
  flagStand.add(flagPivot); worldGroup.add(at(flagStand, 6.2, H(6.2, 5.4), 5.4));

  // 🍵 풍성한 아리산 우롱차 찻집 매대 (다관 2개 + 찻잔 5개 + 찻잎통 3개 + 상인!)
  const teaShop = new THREE.Group();
  teaShop.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.0, 1.8), makeSurfaceMat('#6e442b','#5c3822','#331d10',2,1,'wood')), 0, 0.5, 0));
  teaShop.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.26, 2.4), new THREE.MeshStandardMaterial({ color: 0x9e2b21 })), 0, 2.55, 0));
  teaShop.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.78), new THREE.MeshBasicMaterial({ map: makeSignTex('阿里山 高山烏龍茶', 'WARM OOLONG TEA', '#2d5a43', '#ffe082') })), 0, 2.15, 0.92));
  [-0.9, -0.35].forEach(tx => teaShop.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8f3a2b })), tx, 1.16, 0.25))); // 도자기 다관
  [0.15, 0.4, 0.65, 0.9, 1.15].forEach(cx => teaShop.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.1, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc })), cx, 1.08, 0.42))); // 찻잔 5개
  [-1.35, 1.45].forEach(cx => teaShop.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.34, 10), new THREE.MeshStandardMaterial({ color: 0x15803d })), cx, 1.18, -0.15))); // 찻잎통
  const teaSteam = at(new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.36 })), -0.6, 1.35, 0.2); teaShop.add(teaSteam);
  teaShop.rotation.y = -0.5; worldGroup.add(at(teaShop, 9.2, 0.4, 9.2));

  createBench(-2.6, 0.4, 9.6, 0.2, 0x7c5338); createBench(-4.8, topY, -12.6, 0.7, 0x7c5338);
  const skyLantern = new THREE.Group();
  skyLantern.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 1.15), new THREE.MeshBasicMaterial({ color: 0xff5a36 })), 0, 0.8, 0));
  skyLantern.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 1.2), new THREE.MeshBasicMaterial({ color: 0xffe066 })), 0, 0.1, 0));
  skyLantern.add(at(new THREE.PointLight(0xff9f43, 1.8, 10), 0, 0.8, 0));
  worldGroup.add(at(skyLantern, 0, topY + 0.9, -14.8)); ceremonyObjs.skyLantern = skyLantern;
  [[-12.8,9.8],[-11.6,1.2],[-9.2,-4.6],[-10.6,-11.2],[12.6,8.2],[11.2,0.2],[9.4,-5.4],[10.4,-11.8],[-6.8,-17.2],[7.2,-17.0]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('cypress', i + 31), x, -0.2, z)));

  // 🗣️ 3명의 서로 다른 토픽 NPC 배치!
  createNPC({ shirt: 0xe6d5b8, pants: 0x3a3430, hair: 0x1c1714 }, spot, new THREE.Vector3(-5.8, H(-5.8, 7.6), 7.6), 0.7, 0);
  createNPC({ shirt: 0x2d6a4f, pants: 0x1e293b, hair: 0x1c1714, apron: 0xfef3c7, coat: false }, spot, new THREE.Vector3(7.4, 0.4, 8.8), -0.9, 1);
  createNPC({ shirt: 0xb53d28, pants: 0x334155, hair: 0x261c18, scarf: 0xfde68a }, spot, new THREE.Vector3(-3.4, topY, -13.0), 0.65, 2);

  let trainBoost = 0;
  addSpotInteractable({ id:'m_tw', type:'mission', btn:'🚩 산림열차 출발 신호 깃발 흔들기 [E]', pos: new THREE.Vector3(6.2, H(6.2, 5.4), 6.2), radius: 3.1, onMission: () => { trainBoost = 6.0; signalLight.material.color.setHex(0x4ade80); spawnConfettiBurst(6.2, H(6.2, 5.4) + 2.2, 5.4, 45); return '뿌우~!! 초록 신호 깃발을 흔들자 안개를 가르며 붉은 산림열차가 출발했어요! (+100점)'; } });
  addSpotInteractable({ id:'w_tw', type:'wish', markerCol:0xffe066, markerY:2.4, btn:'🏮 소원 적은 천등(天燈) 날리기 [E]', pos: new THREE.Vector3(0, topY, -13.8), radius: 3.6 });

  PLACE_CROWD_CFG.tw = {
    benches: [{ x: -2.6, z: 9.6, rotY: 0.2 }, { x: -4.8, z: -12.6, rotY: 0.7 }],
    gazeTarget: new THREE.Vector3(0, 10, -45),
    spots: [{x:-1.8,z:6.8},{x:2.8,z:7.4},{x:5.2,z:8.8},{x:-8.4,z:6.4},{x:1.4,z:0.4},{x:2.6,z:-3.2},{x:1.2,z:-6.8},{x:-1.4,z:-9.8},{x:3.4,z:-13.2},{x:0.8,z:-15.0},{x:-3.4,z:5.6},{x:7.8,z:6.8},{x:-2.2,z:-14.6},{x:4.4,z:-12.4}]
  };

  PLACE_ANIMS.push((dt, t) => {
    const spd = trainBoost > 0 ? 15.5 : 6.4;
    if (trainBoost > 0) { trainBoost -= dt; flagPivot.rotation.z = Math.sin(t * 14) * 0.65; } else flagPivot.rotation.z = Math.sin(t * 2) * 0.08;
    alTrain.position.x += dt * spd; if (alTrain.position.x > 34) alTrain.position.x = -34;
    teaSteam.position.y = 1.35 + ((t * 0.7) % 1.1);
    clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.22 + i) * 0.012; });
  });
};

// =================================================
// 5. 🇨🇭 스위스 융프라우 알프스 (알펜글로우 · 함박눈 · 눈더미 · 풍성한 퐁듀 매대 · NPC 3명)
// =================================================
PLACE_HEIGHT.ch = (x, z) => 0.2 + _clamp((9.0 - z) / 22.0, 0, 1) * 2.4;
PLACE_BOUNDS.ch = (x, z) => Math.abs(x) <= 13.4 && z >= -14.8 && z <= 12.2;

PLACE_BUILDERS.ch = (spot) => {
  const H = PLACE_HEIGHT.ch;
  scene.fog = new THREE.FogExp2(0x94a8cc, 0.0085);
  worldGroup.add(createSkyDome([[0,'#1f305e'],[0.36,'#6f7ab5'],[0.68,'#e5a4b8'],[0.88,'#fde2d2'],[1,'#cbd5e1']]));
  worldGroup.add(new THREE.HemisphereLight(0xffe8f0, 0x475569, 0.96));
  const sun = at(new THREE.DirectionalLight(0xffd6cc, 1.36), 20, 22, -20); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(-12, 14, -80, 0xffc6b8);
  createParticles(0xffffff, 310); // ❄️ 펑펑 함박눈!

  playerPos.set(0, H(0, 10.2), 10.2); playerYaw = Math.PI; camYaw = 0; camDist = 7.0;

  const gGeo = new THREE.PlaneGeometry(36, 34, 24, 24); gGeo.rotateX(-Math.PI / 2);
  const pa = gGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const vx = pa.getX(i), vz = pa.getZ(i) - 1.2; pa.setZ(i, vz); pa.setY(i, H(vx, vz) - 0.1); }
  gGeo.computeVertexNormals();
  const snowGround = new THREE.Mesh(gGeo, makeSurfaceMat('#eef3f8','#d8e3f0','#ffffff',10,10,'snow')); snowGround.receiveShadow = true; worldGroup.add(snowGround);

  const sqY = H(0, 2.2);
  const plaza = at(new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 0.16, 24), makeSurfaceMat('#94a3b8','#cbd5e1','#475569',5,5,'cobble')), 0, sqY - 0.02, 2.2); plaza.receiveShadow = true; worldGroup.add(plaza);
  // ❄️ 마을 곳곳 쌓인 눈더미 7곳!
  [[-8.2,8.4,1.8,0.65,1.4],[8.8,8.6,1.7,0.6,1.3],[-9.2,-1.2,2.0,0.7,1.5],[9.6,-1.6,1.8,0.6,1.4],[-7.8,-11.4,1.9,0.65,1.4],[7.8,-11.2,1.9,0.65,1.4],[-2.6,9.8,1.2,0.4,1.0]].forEach(([x,z,rx,ry,rz]) => createSnowMound(x, H(x, z), z, rx, ry, rz));

  const rockM = new THREE.MeshStandardMaterial({ color: 0x4f5d75, roughness: 0.9 }), capM = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 });
  [[-26,-52,18,36],[0,-58,22,44],[28,-50,18,36],[-44,-40,16,30],[44,-42,16,32],[-14,-68,20,38]].forEach(([mx,mz,mr,mh]) => {
    worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 7), rockM), mx, mh / 2 - 2, mz));
    worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(mr * 0.52, mh * 0.5, 7), capM), mx, mh * 0.76 - 2, mz));
  });

  // 또렷한 석조 벽돌 기단 + 스위스 나무 샬레 3채
  const chaletBrick = makeSurfaceMat('#94a3b8','#788596','#3b434f',3,1,'brick');
  const makeChalet = (x, z, rotY, sc = 1) => {
    const ch = new THREE.Group();
    ch.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.1, 4.7), chaletBrick), 0, 0.55, 0));
    ch.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.5, 4.5), makeSurfaceMat('#73492e','#613c24','#362011',3,2,'wood')), 0, 2.3, 0));
    ch.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 5.5), capM), 0, 3.8, 0));
    [-1.4, 1.4].forEach(wx => ch.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.05), new THREE.MeshBasicMaterial({ color: 0xffe082 })), wx, 2.2, 2.28)));
    ch.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x5c5c5c })), 1.6, 4.4, -0.8));
    ch.rotation.y = rotY; ch.scale.setScalar(sc); worldGroup.add(at(ch, x, H(x, z), z));
  };
  makeChalet(-10.8, 4.8, 0.55, 1.05); makeChalet(-11.2, -5.2, 0.8, 0.92); makeChalet(11.4, -4.6, -0.75, 0.96);

  // 🧀 풍성한 스위스 치즈 퐁듀 부스 (냄비+치즈+주걱+바게트 바구니+치즈 덩어리+컵!)
  const fdX = 7.6, fdZ = 4.2, fdY = H(fdX, fdZ), fondueBooth = new THREE.Group();
  fondueBooth.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.05, 1.8), makeSurfaceMat('#7c4d32','#663e27','#361e11',2,1,'wood')), 0, 0.52, 0));
  fondueBooth.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.38, 2.5), capM), 0, 2.6, 0));
  fondueBooth.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.8), new THREE.MeshBasicMaterial({ map: makeSignTex('SWISS CHEESE FONDUE', '알프스 치즈 퐁듀', '#7f1d1d', '#fde047') })), 0, 2.15, 0.92));
  fondueBooth.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.36, 14), new THREE.MeshStandardMaterial({ color: 0xd62828 })), 0, 1.22, 0.25));
  const cheese = at(new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.06, 14), new THREE.MeshBasicMaterial({ color: 0xfacc15 })), 0, 1.38, 0.25); fondueBooth.add(cheese);
  const spoonPivot = new THREE.Group(); spoonPivot.position.set(0, 1.4, 0.25);
  const spoon = at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.82, 6), new THREE.MeshStandardMaterial({ color: 0xd4a359 })), 0.16, 0.32, 0); spoon.rotation.z = -0.3; spoonPivot.add(spoon); fondueBooth.add(spoonPivot);
  // 치즈 휠 & 바게트 바구니
  fondueBooth.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 14), new THREE.MeshStandardMaterial({ color: 0xfde047 })), -1.1, 1.14, 0.28));
  [0.9, 1.1, 1.3].forEach(bx => { const bg = at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 8), new THREE.MeshStandardMaterial({ color: 0xc27829 })), bx, 1.24, 0.26); bg.rotation.z = -0.25; fondueBooth.add(bg); });
  fondueBooth.rotation.y = -0.55; worldGroup.add(at(fondueBooth, fdX, fdY, fdZ));

  // 빨간 산악열차 & 북쪽 테라스
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(74, 0.14, 2.3), new THREE.MeshStandardMaterial({ color: 0x475569 })), 0, H(0, -17.5), -17.5));
  const swTrain = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const car = at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.3, 2.0), new THREE.MeshStandardMaterial({ color: 0xd62828 })), i * 7.4 - 3.7, 1.38, 0); car.castShadow = true; swTrain.add(car);
    swTrain.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.84, 0.4, 2.04), new THREE.MeshStandardMaterial({ color: 0xfacc15 })), i * 7.4 - 3.7, 0.9, 0));
    swTrain.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 2.04), new THREE.MeshBasicMaterial({ color: 0xffe9b8 })), i * 7.4 - 3.7, 1.72, 0));
  }
  worldGroup.add(at(swTrain, -14, H(0, -17.5) + 0.05, -17.5));

  const topY = H(0, -12.8);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.25, 5.2), makeSurfaceMat('#94a3b8','#8090a6','#404957',5,2,'cobble')), 0, topY - 0.05, -12.8));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })), 5.8, topY + 2.2, -14.6));
  const flag = at(new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.2, 0.08), new THREE.MeshBasicMaterial({ color: 0xd62828 })), 6.65, topY + 3.7, -14.6); worldGroup.add(flag);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.11), new THREE.MeshBasicMaterial({ color: 0xffffff })), 6.65, topY + 3.7, -14.6));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.11), new THREE.MeshBasicMaterial({ color: 0xffffff })), 6.65, topY + 3.7, -14.6));
  ceremonyObjs.candles = [-1.6, 0, 1.6].map(cx => { worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.65, 10), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })), cx, topY + 0.42, -14.4)); const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd166 })), cx, topY + 0.9, -14.4); fl.visible = false; worldGroup.add(fl); return fl; });

  worldGroup.add(at(createAnimal('snowman'), -2.4, H(-2.4, 3.4), 3.4));
  createBench(-4.2, H(-4.2, 8.2), 8.2, 0.35, 0x7c5338); createBench(4.8, H(4.8, -6.2), -6.2, -0.5, 0x7c5338);
  [[-12.6,10.2],[12.4,9.6],[-13.0,-0.4],[12.6,0.2],[-10.2,-13.6],[10.4,-13.4]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('alpine_fir', i + 41), x, H(x, z), z)));

  // 🗣️ 3명의 서로 다른 토픽 NPC 배치!
  createNPC({ shirt: 0x1d3557, pants: 0x262930, hair: 0x8c6d46, scarf: 0xd62828 }, spot, new THREE.Vector3(-6.4, H(-6.4, 5.0), 5.0), 0.9, 0);
  createNPC({ shirt: 0x991b1b, pants: 0x1e293b, hair: 0x6b4f3a, apron: 0xfef3c7, chefHat: true, coat: false }, spot, new THREE.Vector3(5.8, H(5.8, 5.6), 5.6), -0.8, 1);
  createNPC({ shirt: 0x2a9d8f, pants: 0x1e293b, hair: 0x4a3228, scarf: 0xfef08a }, spot, new THREE.Vector3(-3.4, topY, -12.0), 0.6, 2);

  let stirring = 0;
  addSpotInteractable({ id:'m_ch', type:'mission', btn:'🧀 고소한 알프스 치즈 퐁듀 젓기 [E]', pos: new THREE.Vector3(fdX - 1.2, fdY, fdZ + 0.8), radius: 3.1, onMission: () => { stirring = 8.0; spawnConfettiBurst(fdX, fdY + 2.0, fdZ, 40); return '보글보글 황금빛 치즈 퐁듀가 완성돼 설산 마을에 고소한 향기가 퍼졌어요! (+100점)'; } });
  addSpotInteractable({ id:'w_ch', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🕯️ 설산 촛불 켜고 2027 메아리 소원 [E]', pos: new THREE.Vector3(0, topY, -12.6), radius: 3.6 });

  PLACE_CROWD_CFG.ch = {
    benches: [{ x: -4.2, z: 8.2, rotY: 0.35 }, { x: 4.8, z: -6.2, rotY: -0.5 }],
    gazeTarget: new THREE.Vector3(-6, 16, -50),
    spots: [{x:1.4,z:5.8},{x:-3.8,z:2.4},{x:3.2,z:2.2},{x:5.4,z:7.6},{x:-2.2,z:-3.2},{x:2.6,z:-4.8},{x:-5.2,z:-7.8},{x:1.2,z:-9.6},{x:3.6,z:-12.0},{x:0.4,z:-1.2},{x:8.2,z:8.4},{x:-7.8,z:9.2},{x:6.2,z:-10.2},{x:-1.6,z:-10.8}]
  };

  PLACE_ANIMS.push((dt, t) => {
    swTrain.position.x += dt * 6.4; if (swTrain.position.x > 34) swTrain.position.x = -34;
    flag.rotation.y = Math.sin(t * 2.8) * 0.18;
    if (stirring > 0) { stirring -= dt; spoonPivot.rotation.y += dt * 7.5; cheese.scale.setScalar(1 + Math.sin(t * 10) * 0.06); } else spoonPivot.rotation.y += dt * 0.8;
  });
};

// =================================================
// 6. 🇫🇷 프랑스 파리 몽마르트르 (비 오는 밤 · 뿌연 골목 안개 · 젖은 돌길 카페 간판 바닥 반사 · 파문 · NPC 3명)
// =================================================
PLACE_HEIGHT.fr = (x, z) => 0.2 + _clamp((11.0 - z) / 25.0, 0, 1) * 5.2;
PLACE_BOUNDS.fr = (x, z) => Math.abs(x) <= 10.6 && z >= -15.2 && z <= 12.2;

PLACE_BUILDERS.fr = (spot) => {
  const H = PLACE_HEIGHT.fr;
  scene.fog = new THREE.FogExp2(0x14182e, 0.0155); // 🌧️🌫️ 비 오는 밤 뿌연 파리 골목!
  worldGroup.add(createSkyDome([[0,'#040714'],[0.42,'#111730'],[0.78,'#262445'],[1,'#101221']]));
  worldGroup.add(new THREE.HemisphereLight(0x7e94c4, 0x181524, 0.72));
  const moon = at(new THREE.DirectionalLight(0xb8cfff, 0.95), -16, 22, -20); moon.castShadow = true; worldGroup.add(moon);
  createRainWeather(360, H); // 🌧️ 사선 빗줄기 + 바닥 물웅덩이 파문!
  createLowMist(0x94a3b8, 16, 1.0, 22, 26); // 뿌연 밤 골목 안개!

  playerPos.set(0, H(0, 10.4), 10.4); playerYaw = Math.PI; camYaw = 0; camDist = 7.0;

  // 비에 젖어 은은하게 빛나는 거친 파리 포석 돌길 (wet: true!)
  const alleyGeo = new THREE.PlaneGeometry(26, 32, 20, 26); alleyGeo.rotateX(-Math.PI / 2);
  const pa = alleyGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const vx = pa.getX(i), vz = pa.getZ(i) - 1.5; pa.setZ(i, vz); pa.setY(i, H(vx, vz) - 0.08); }
  alleyGeo.computeVertexNormals();
  const alley = new THREE.Mesh(alleyGeo, makeSurfaceMat('#756e68','#5b5550','#24211f',10,12,'cobble',{ wet:true }));
  alley.receiveShadow = true; worldGroup.add(alley);

  // 🗼 밤하늘 반짝이는 에펠탑
  const efM = new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.58, roughness: 0.32 });
  const efGroup = new THREE.Group();
  efGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(5.8, 23, 4), efM), 0, 11.5, 0));
  efGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(2.8, 17, 4), efM), 0, 26, 0));
  efGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.95, 7.6), efM), 0, 10.5, 0));
  efGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.85, 4.4), efM), 0, 20.5, 0));
  const efTop = at(new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe066 })), 0, 35.0, 0); efGroup.add(efTop);
  const efSparkles = [];
  for (let i = 0; i < 16; i++) {
    const sy = 5 + i * 1.85, rad = Math.max(0.9, 5.2 - i * 0.28), ang = i * 1.3;
    const sp = at(new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfff8dc, transparent: true, opacity: 0.25 })), Math.cos(ang) * rad, sy, Math.sin(ang) * rad);
    efGroup.add(sp); efSparkles.push(sp);
  }
  worldGroup.add(at(efGroup, -24, 0, -56));

  // 또렷한 오스만 석조 벽돌 외벽 카페·베이커리 4채 + 젖은 돌길 위 간판 바닥 반사 글로우!
  const parisBrick = makeSurfaceMat('#d6cbb8','#bfb29e','#4a433a',4,6,'brick');
  const makeParisBldg = (x, z, side, awnCol, t1, t2, glowCol) => {
    const by = H(x, z), g = new THREE.Group();
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 9.2, 8.6), parisBrick), 0, 4.6, 0));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.9, 9.0), new THREE.MeshStandardMaterial({ color: 0x2a3040 })), 0, 9.5, 0));
    const sx = side < 0 ? 3.2 : -3.2;
    const awn = at(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 7.4), new THREE.MeshStandardMaterial({ color: awnCol })), sx, 3.1, 0); awn.rotation.z = side < 0 ? -0.22 : 0.22; g.add(awn);
    const sg = at(new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.9), new THREE.MeshBasicMaterial({ map: makeSignTex(t1, t2, '#2b181c', '#ffe082') })), side < 0 ? 2.86 : -2.86, 4.4, 0);
    sg.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(sg);
    const win = at(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.1), new THREE.MeshBasicMaterial({ color: 0xffd89c })), side < 0 ? 2.84 : -2.84, 1.55, 0);
    win.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(win);
    worldGroup.add(at(g, x, by - 0.5, z));
    // 🌧️🌃 카페/간판 불빛이 젖은 밤 돌길에 영롱하게 비치는 반사!
    const gx = x + (side < 0 ? 5.6 : -5.6);
    createNeonFloorGlow(gx, H(gx, z), z, glowCol, 6.2, 7.6, 0.48);
  };
  makeParisBldg(-13.2, 6.2, -1, 0x7a1c28, 'CAFÉ DE PARIS', 'ESPRESSO & CROISSANT', 0xff9f43);
  makeParisBldg(-13.2, -3.4, -1, 0x1e40af, 'BOULANGERIE', 'FRESH BAGUETTE 2027', 0x60a5fa);
  makeParisBldg(13.2, 6.2, 1, 0x14532d, 'GALERIE D’ART', 'MONTMARTRE PAINTING', 0x34d399);
  makeParisBldg(13.2, -3.4, 1, 0x7c2d12, 'BISTRO LUMIÈRE', 'BONNE ANNÉE 2027', 0xf472b6);

  // ☕ 풍성한 노천 카페 카운터 (크루아상·커피잔·에스프레소 머신) & 가로등 빛 반사!
  const cfY = H(-8.2, 2.2);
  const cafeDesk = new THREE.Group();
  cafeDesk.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 3.2), makeSurfaceMat('#5c3822','#4a2c1a','#24140a',1,2,'wood')), 0, 0.5, 0));
  cafeDesk.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.65), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75 })), 0, 1.28, -0.8));
  [-0.1, 0.25, 0.6, 0.95].forEach(cz => cafeDesk.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd98a2b })), 0.15, 1.08, cz))); // 황금 크루아상
  worldGroup.add(at(cafeDesk, -8.2, cfY, 2.2));

  [[-7.6, 7.2],[7.6, 7.4]].forEach(([tx, tz]) => {
    const ty = H(tx, tz);
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.08, 14), new THREE.MeshStandardMaterial({ color: 0xf8fafc })), tx, ty + 0.85, tz));
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.78, 8), new THREE.MeshStandardMaterial({ color: 0x262930 })), tx, ty + 0.44, tz));
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0xffe4a3 })), tx + 0.14, ty + 0.96, tz));
  });
  [[-4.8,8.4],[4.8,8.4],[-4.8,0.8],[4.8,0.8],[-5.4,-7.6],[5.4,-7.6]].forEach(([lx, lz]) => {
    const ly = H(lx, lz);
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.7, 8), new THREE.MeshStandardMaterial({ color: 0x1f2937 })), lx, ly + 1.85, lz));
    worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe4a3 })), lx, ly + 3.8, lz));
    createNeonFloorGlow(lx, ly, lz, 0xffd166, 3.6, 3.6, 0.34);
  });

  // 거리 화가 이젤 + 에펠탑 반짝임 스위치
  const ezY = H(7.4, 2.2), easel = new THREE.Group();
  easel.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 6), new THREE.MeshStandardMaterial({ color: 0x6e442b })), -0.35, 1.0, 0)).rotation.z = -0.18;
  easel.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 6), new THREE.MeshStandardMaterial({ color: 0x6e442b })), 0.35, 1.0, 0)).rotation.z = 0.18;
  easel.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.08), new THREE.MeshBasicMaterial({ map: makeSignTex('PARIS', '2027 ART', '#fce7f3', '#7a1c28', 256, 256) })), 0, 1.45, 0.08));
  worldGroup.add(at(easel, 7.4, ezY, 2.2));

  const swX = 5.4, swZ = -4.8, swY = H(swX, swZ), swBox = new THREE.Group();
  swBox.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.7), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5 })), 0, 0.7, 0));
  const swBtn = at(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 })), 0, 1.48, 0); swBox.add(swBtn);
  swBox.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.55), new THREE.MeshBasicMaterial({ map: makeSignTex('EIFFEL SPARKLE', 'PRESS SWITCH', '#1e1b4b', '#fde047') })), 0, 2.05, 0));
  worldGroup.add(at(swBox, swX, swY, swZ));

  // 정상 사크레쾨르 대성당 + 봉헌초
  const topY = H(0, -13.6), domeMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.5 });
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(10.4, 4.6, 3.2), domeMat), 0, topY + 2.3, -17.2));
  worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(2.8, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), domeMat), 0, topY + 4.6, -17.2));
  [-4.2, 4.2].forEach(dx => worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(1.4, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), domeMat), dx, topY + 4.6, -17.2)));
  ceremonyObjs.candles = [-1.4, 0, 1.4].map(cx => { worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.6, 10), new THREE.MeshStandardMaterial({ color: 0xfff3d4 })), cx, topY + 0.35, -14.8)); const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffc857 })), cx, topY + 0.82, -14.8); fl.visible = false; worldGroup.add(fl); return fl; });

  createBench(-6.4, H(-6.4, -0.8), -0.8, Math.PI / 2, 0x3b4252); createBench(6.4, H(6.4, -10.8), -10.8, -Math.PI / 2, 0x3b4252);
  [[-9.2,10.6],[9.2,10.6],[-9.4,-9.6],[9.4,-9.6],[-8.6,-14.6],[8.6,-14.6]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('autumn_plane', i + 51), x, H(x, z), z)));

  // 🗣️ 3명의 서로 다른 토픽 NPC 배치!
  createNPC({ shirt: 0x7a1c28, pants: 0x1f2937, hair: 0x473326, scarf: 0xfde68a }, spot, new THREE.Vector3(-5.2, H(-5.2, 7.6), 7.6), 0.85, 0);
  createNPC({ shirt: 0x1e293b, pants: 0x111827, hair: 0x261c18, apron: 0xf8fafc, coat: false }, spot, new THREE.Vector3(-6.4, H(-6.4, 2.2), 2.2), 1.3, 1);
  createNPC({ shirt: 0xb88652, pants: 0x1f2937, hair: 0x6b4f3a, scarf: 0xe11d48 }, spot, new THREE.Vector3(6.0, H(6.0, 2.6), 2.6), -1.1, 2);

  let eiffelSparkling = false;
  addSpotInteractable({ id:'m_fr', type:'mission', btn:'✨ 에펠탑 화이트 골드 반짝임 스위치 누르기 [E]', pos: new THREE.Vector3(swX - 0.8, swY, swZ + 0.8), radius: 3.1, onMission: () => { eiffelSparkling = true; swBtn.material.color.setHex(0x4ade80); spawnSkyFireworks(-20, 26, -46); return '딸깍! 비 오는 밤하늘 너머 에펠탑이 다이아몬드처럼 눈부시게 반짝이기 시작했어요! (+100점)'; } });
  addSpotInteractable({ id:'w_fr', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🕯️ 사크레쾨르 봉헌초 켜고 2027 소원 [E]', pos: new THREE.Vector3(0, topY, -13.6), radius: 3.6 });

  PLACE_CROWD_CFG.fr = {
    benches: [{ x: -6.4, z: -0.8, rotY: Math.PI / 2 }, { x: 6.4, z: -10.8, rotY: -Math.PI / 2 }],
    gazeTarget: new THREE.Vector3(-24, 22, -56),
    spots: [{x:-2.2,z:7.4},{x:2.8,z:6.8},{x:-3.4,z:2.4},{x:3.2,z:1.6},{x:-1.8,z:-2.6},{x:2.2,z:-6.4},{x:-3.8,z:-8.6},{x:1.8,z:-11.8},{x:-2.8,z:-12.8},{x:4.2,z:-13.2},{x:0.8,z:4.2},{x:5.6,z:8.2},{x:-4.6,z:-5.4},{x:1.6,z:-8.8}]
  };

  PLACE_ANIMS.push((dt, t) => {
    efTop.scale.setScalar(0.9 + Math.sin(t * 4) * 0.25);
    efSparkles.forEach((sp, i) => {
      if (eiffelSparkling) { const bl = Math.sin(t * 14 + i * 2.1) > 0.15; sp.material.opacity = bl ? 1.0 : 0.15; sp.scale.setScalar(bl ? 1.55 : 0.6); }
      else sp.material.opacity = 0.22 + Math.sin(t * 2.5 + i) * 0.12;
    });
  });
};
