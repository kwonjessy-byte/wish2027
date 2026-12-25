// =================================================
// places_2.js (v2) · 고유 지형 & 테마파크급 디테일 명소 4~6
// 4. 아리산 운해 (삼나무 숲 데크길 · 기차 출발 신호 깃발)
// 5. 스위스 융프라우 (설산 마을 광장 · 치즈 퐁듀 젓기)
// 6. 파리 몽마르트르 (카페 골목 언덕 · 에펠탑 반짝임 스위치)
// =================================================

// =================================================
// 4. 🇹🇼 대만 아리산 운해 (삼나무 숲 데크길 · 산림열차 출발 신호 깃발 · 천등!)
// =================================================
PLACE_HEIGHT.tw = (x, z) => {
  if (z >= 4.0) return 0.4;
  const u = _clamp((4.0 - z) / 18.0, 0, 1);
  return 0.4 + (u * u * (3 - 2 * u)) * 3.4;
};
PLACE_BOUNDS.tw = (x, z) => {
  if (z > 12.2 || z < -16.5) return false;
  if (z >= 3.0 && Math.abs(x) <= 12.0) return true; // 역 광장 & 우롱차 데크
  if (z <= -10.5 && Math.abs(x) <= 9.2) return true; // 운해 전망 목조 정자
  return Math.abs(x - Math.sin((4 - z) * 0.22) * 2.4) <= 5.2; // 곡선 숲 데크길
};

PLACE_BUILDERS.tw = (spot) => {
  const H = PLACE_HEIGHT.tw;
  scene.fog = new THREE.FogExp2(0x7c534a, 0.0074);
  worldGroup.add(createSkyDome([[0,'#1b1f3b'],[0.34,'#5e3a52'],[0.64,'#d9744d'],[0.86,'#ffcf7a'],[1,'#5e3c32']]));
  worldGroup.add(new THREE.HemisphereLight(0xffdfb0, 0x2d4234, 0.92));
  const sun = at(new THREE.DirectionalLight(0xffb86c, 1.38), 20, 18, -22); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(0, 10.2, -78, 0xffaa4c);

  playerPos.set(0, H(0, 10.2), 10.2); playerYaw = Math.PI; camYaw = 0; camDist = 7.0;

  // 아래 숲 바닥 & 광활한 아리산 운해 + 대만 고산 봉우리 5개
  const forestFloor = at(new THREE.Mesh(new THREE.BoxGeometry(46, 0.4, 42), new THREE.MeshStandardMaterial({ map: makeTex('#4a5e3d','#3e5032','#5c724d',12,12,'grass'), roughness: 0.95 })), 0, -0.35, -2); forestFloor.receiveShadow = true; worldGroup.add(forestFloor);
  const deckTex = makeTex('#9c6e4b','#8a5f3e','#6e482c',6,6,'wood');
  const deckM = new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.85 });

  // 하단 아리산역 나무 데크 광장
  const lowDeck = at(new THREE.Mesh(new THREE.BoxGeometry(24, 0.36, 10.5), deckM), 0, 0.22, 7.6); lowDeck.receiveShadow = true; worldGroup.add(lowDeck);
  // 🌲 숲속 곡선 나무 데크길 22구간 + 붉은 홍등 난간!
  for (let i = 0; i < 22; i++) {
    const z = 3.2 - i * 0.72, cx = Math.sin((4 - z) * 0.22) * 2.4, y = H(cx, z);
    const seg = at(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.28, 0.95), deckM), cx, y - 0.14, z);
    seg.receiveShadow = true; worldGroup.add(seg);
    if (i % 4 === 0) [-3.3, 3.3].forEach(ox => {
      worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.3, 8), new THREE.MeshStandardMaterial({ color: 0x5c3a21 })), cx + ox, y + 0.65, z));
      worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff453a })), cx + ox, y + 1.38, z));
    });
  }
  // 정상 운해 전망 나무 데크 + 대만 전통 붉은 정자 지붕!
  const topY = H(0, -14.2);
  const topDeck = at(new THREE.Mesh(new THREE.CylinderGeometry(7.8, 8.2, 0.45, 24), deckM), 0, topY - 0.22, -13.8); topDeck.receiveShadow = true; worldGroup.add(topDeck);
  [[-4.2,-15.8],[4.2,-15.8]].forEach(([px,pz]) => worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.8, 10), new THREE.MeshStandardMaterial({ color: 0x9e2b21 })), px, topY + 1.9, pz)));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.35, 2.2), new THREE.MeshStandardMaterial({ color: 0x7f1d1d })), 0, topY + 3.9, -15.8));
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.0), new THREE.MeshBasicMaterial({ map: makeSignTex('阿里山 祝山日出', 'CLOUD SEA DECK 2027', '#7f1d1d', '#ffe082') })), 0, topY + 3.3, -15.7));

  const clouds = [];
  for (let i = 0; i < 20; i++) {
    const cl = at(new THREE.Mesh(new THREE.SphereGeometry(6.0 + (i % 3) * 2.2, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe8d6, transparent: true, opacity: 0.54 })), (i - 9.5) * 6.0, -1.6 + (i % 2) * 1.4, -22 - (i % 4) * 8);
    cl.scale.set(1.75, 0.44, 1.25); worldGroup.add(cl); clouds.push(cl);
  }
  const mtM = new THREE.MeshStandardMaterial({ color: 0x26423a, roughness: 0.95 });
  [[-24,-50,18,28],[24,-52,19,30],[0,-64,22,24],[-42,-42,16,22],[42,-44,16,24]].forEach(([mx,mz,mr,mh]) => worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 10), mtM), mx, mh / 2 - 5, mz)));

  // 🏛️ 아리산 목조 기차역(祝山站) & 🚂 붉은 산림열차 + 신호 깃발대!
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.2, 3.2), new THREE.MeshStandardMaterial({ color: 0x7c4d32 })), -7.6, 1.95, 11.4));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.5, 4.2), new THREE.MeshStandardMaterial({ color: 0x8f2424 })), -7.6, 3.7, 11.4));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 0.2), new THREE.MeshBasicMaterial({ map: makeSignTex('阿里山 祝山站', 'ALISHAN FOREST RAILWAY', '#7f1d1d', '#ffe082') })), -7.6, 2.75, 9.75));

  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(72, 0.14, 2.4), new THREE.MeshStandardMaterial({ color: 0x4b3f36 })), 0, 0.42, 3.6));
  const alTrain = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const car = at(new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.2, 1.8), new THREE.MeshStandardMaterial({ color: 0xb52b20, roughness: 0.4 })), i * 6.7 - 6.7, 1.35, 0); car.castShadow = true; alTrain.add(car);
    alTrain.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.24, 0.36, 1.84), new THREE.MeshStandardMaterial({ color: 0xf4c95d })), i * 6.7 - 6.7, 0.92, 0));
    alTrain.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.62, 1.84), new THREE.MeshBasicMaterial({ color: 0xffe49e })), i * 6.7 - 6.7, 1.68, 0));
  }
  alTrain.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.85, 10), new THREE.MeshStandardMaterial({ color: 0x1e2024 })), 8.4, 2.8, 0));
  worldGroup.add(at(alTrain, -16, 0.44, 3.6));

  // 🚩 기차 출발 신호 깃발대 (고유 미션!)
  const flagStand = new THREE.Group();
  flagStand.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.6, 8), new THREE.MeshStandardMaterial({ color: 0x334155 })), 0, 1.3, 0));
  const signalLight = at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: 0xef4444 })), 0, 2.75, 0); flagStand.add(signalLight);
  const flagPivot = new THREE.Group(); flagPivot.position.set(0.35, 1.6, 0.2);
  flagPivot.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 6), new THREE.MeshStandardMaterial({ color: 0xd4a359 })), 0, 0.65, 0));
  flagPivot.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.58, 0.05), new THREE.MeshBasicMaterial({ color: 0x22c55e })), 0.48, 0.98, 0));
  flagStand.add(flagPivot);
  worldGroup.add(at(flagStand, 6.2, H(6.2, 5.4), 5.4));

  // 🍵 아리산 고산 우롱차 찻집 + 벤치 2개
  const teaShop = new THREE.Group();
  teaShop.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.0, 1.8), new THREE.MeshStandardMaterial({ color: 0x6e442b })), 0, 0.5, 0));
  teaShop.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.26, 2.4), new THREE.MeshStandardMaterial({ color: 0x9e2b21 })), 0, 2.55, 0));
  teaShop.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.78), new THREE.MeshBasicMaterial({ map: makeSignTex('阿里山 高山烏龍茶', 'WARM OOLONG TEA', '#2d5a43', '#ffe082') })), 0, 2.15, 0.92));
  const teaSteam = at(new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })), 0.5, 1.3, 0.1); teaShop.add(teaSteam);
  teaShop.rotation.y = -0.5; worldGroup.add(at(teaShop, 9.2, 0.4, 9.2));
  createBench(-2.6, 0.4, 9.6, 0.2, 0x7c5338);
  createBench(-4.8, topY, -12.6, 0.7, 0x7c5338);

  // 🏮 소원 적은 붉은 천등 (소원 빌면 하늘로 날아감)
  const skyLantern = new THREE.Group();
  skyLantern.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 1.15), new THREE.MeshBasicMaterial({ color: 0xff5a36 })), 0, 0.8, 0));
  skyLantern.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 1.2), new THREE.MeshBasicMaterial({ color: 0xffe066 })), 0, 0.1, 0));
  skyLantern.add(at(new THREE.PointLight(0xff9f43, 1.8, 10), 0, 0.8, 0));
  worldGroup.add(at(skyLantern, 0, topY + 0.9, -14.8));
  ceremonyObjs.skyLantern = skyLantern;

  // 거대 아리산 삼나무 숲(cypress) 다양하게 배치!
  [[-12.8,9.8],[-11.6,1.2],[-9.2,-4.6],[-10.6,-11.2],[12.6,8.2],[11.2,0.2],[9.4,-5.4],[10.4,-11.8],[-6.8,-17.2],[7.2,-17.0]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('cypress', i + 31), x, -0.2, z)));

  // NPC 샤오밍: 아리산역 플랫폼 앞!
  createNPC({ shirt: 0xe6d5b8, pants: 0x3a3430, hair: 0x1c1714 }, spot, new THREE.Vector3(-5.8, H(-5.8, 7.6), 7.6), 0.7);

  let trainBoost = 0;
  addSpotInteractable({
    id:'m_tw', type:'mission', btn:'🚩 산림열차 출발 신호 깃발 흔들기 [E]',
    pos: new THREE.Vector3(6.2, H(6.2, 5.4), 6.2), radius: 3.1,
    onMission: () => {
      trainBoost = 6.0;
      signalLight.material.color.setHex(0x4ade80);
      spawnConfettiBurst(6.2, H(6.2, 5.4) + 2.2, 5.4, 45);
      return '뿌우~!! 초록 신호 깃발을 흔들자 붉은 산림열차가 힘차게 출발했어요! (+100점)';
    }
  });
  addSpotInteractable({ id:'w_tw', type:'wish', markerCol:0xffe066, markerY:2.4, btn:'🏮 소원 적은 천등(天燈) 날리기 [E]', pos: new THREE.Vector3(0, topY, -13.8), radius: 3.6 });

  PLACE_CROWD_CFG.tw = {
    benches: [{ x: -2.6, z: 9.6, rotY: 0.2 }, { x: -4.8, z: -12.6, rotY: 0.7 }],
    gazeTarget: new THREE.Vector3(0, 10, -45),
    spots: [{x:-1.8,z:6.8},{x:2.8,z:7.4},{x:5.8,z:8.8},{x:-8.4,z:6.4},{x:1.4,z:0.4},{x:2.6,z:-3.2},{x:1.2,z:-6.8},{x:-1.4,z:-9.8},{x:-3.2,z:-12.8},{x:3.4,z:-13.2},{x:0.8,z:-15.0},{x:-3.4,z:5.6},{x:7.8,z:7.2},{x:-2.2,z:-14.6}]
  };

  PLACE_ANIMS.push((dt, t) => {
    const spd = trainBoost > 0 ? 15.5 : 6.4;
    if (trainBoost > 0) { trainBoost -= dt; flagPivot.rotation.z = Math.sin(t * 14) * 0.65; }
    else flagPivot.rotation.z = Math.sin(t * 2) * 0.08;
    alTrain.position.x += dt * spd; if (alTrain.position.x > 34) alTrain.position.x = -34;
    teaSteam.position.y = 1.3 + ((t * 0.7) % 1.1);
    clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.22 + i) * 0.012; });
  });
};

// =================================================
// 5. 🇨🇭 스위스 융프라우 알프스 (설산 마을 광장 · 샬레 3채 · 치즈 퐁듀 젓기!)
// =================================================
PLACE_HEIGHT.ch = (x, z) => {
  // 완만한 설산 마을 광장 (남쪽 0.2 → 북쪽 전망 테라스 2.6)
  const u = _clamp((9.0 - z) / 22.0, 0, 1);
  return 0.2 + u * 2.4;
};
PLACE_BOUNDS.ch = (x, z) => Math.abs(x) <= 13.4 && z >= -14.8 && z <= 12.2;

PLACE_BUILDERS.ch = (spot) => {
  const H = PLACE_HEIGHT.ch;
  scene.fog = new THREE.FogExp2(0x889ec4, 0.007);
  worldGroup.add(createSkyDome([[0,'#1f305e'],[0.36,'#6f7ab5'],[0.68,'#e5a4b8'],[0.88,'#fde2d2'],[1,'#cbd5e1']]));
  worldGroup.add(new THREE.HemisphereLight(0xffe8f0, 0x475569, 0.96));
  const sun = at(new THREE.DirectionalLight(0xffd6cc, 1.36), 20, 22, -20); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(-12, 14, -80, 0xffc6b8);
  createParticles(0xffffff, 240);

  playerPos.set(0, H(0, 10.2), 10.2); playerYaw = Math.PI; camYaw = 0; camDist = 7.0;

  // 완만한 경사 설산 마을 광장 지형
  const gGeo = new THREE.PlaneGeometry(36, 34, 24, 24);
  gGeo.rotateX(-Math.PI / 2);
  const pa = gGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const vx = pa.getX(i), vz = pa.getZ(i) - 1.2; pa.setZ(i, vz); pa.setY(i, H(vx, vz) - 0.1); }
  gGeo.computeVertexNormals();
  const snowGround = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ map: makeTex('#edf2f7','#dce5f0','#ffffff',10,10,'snow'), roughness: 0.9 }));
  snowGround.receiveShadow = true; worldGroup.add(snowGround);

  // 마을 중앙 원형 석판 광장 + 반짝이는 겨울 트리
  const sqY = H(0, 2.2);
  const plaza = at(new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 0.16, 24), new THREE.MeshStandardMaterial({ map: makeTex('#94a3b8','#cbd5e1','#64748b',5,5,'cobble') })), 0, sqY - 0.02, 2.2); plaza.receiveShadow = true; worldGroup.add(plaza);

  // 알프스 만년설 봉우리 6개
  const rockM = new THREE.MeshStandardMaterial({ color: 0x4f5d75, roughness: 0.9 }), capM = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 });
  [[-26,-52,18,36],[0,-58,22,44],[28,-50,18,36],[-44,-40,16,30],[44,-42,16,32],[-14,-68,20,38]].forEach(([mx,mz,mr,mh]) => {
    worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 7), rockM), mx, mh / 2 - 2, mz));
    worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(mr * 0.52, mh * 0.5, 7), capM), mx, mh * 0.76 - 2, mz));
  });

  // 아늑한 스위스 나무 샬레 3채 (따뜻한 창문 + 굴뚝 + 눈 지붕!)
  const makeChalet = (x, z, rotY, sc = 1) => {
    const ch = new THREE.Group();
    ch.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.3, 4.5), new THREE.MeshStandardMaterial({ color: 0x73492e })), 0, 1.65, 0));
    ch.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.52, 5.5), capM), 0, 3.55, 0));
    [-1.4, 1.4].forEach(wx => ch.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.05), new THREE.MeshBasicMaterial({ color: 0xffe082 })), wx, 1.9, 2.28)));
    ch.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.8, 0.12), new THREE.MeshStandardMaterial({ color: 0x4a2c1a })), 0, 0.95, 2.26));
    ch.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x5c5c5c })), 1.6, 4.2, -0.8));
    ch.rotation.y = rotY; ch.scale.setScalar(sc); worldGroup.add(at(ch, x, H(x, z), z));
  };
  makeChalet(-10.8, 4.8, 0.55, 1.05);
  makeChalet(-11.2, -5.2, 0.8, 0.92);
  makeChalet(11.4, -4.6, -0.75, 0.96);

  // 🧀 알프스 치즈 퐁듀 부스 (고유 미션!)
  const fdX = 7.4, fdZ = 4.2, fdY = H(fdX, fdZ);
  const fondueBooth = new THREE.Group();
  fondueBooth.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.05, 1.8), new THREE.MeshStandardMaterial({ color: 0x7c4d32 })), 0, 0.52, 0));
  fondueBooth.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.36, 2.5), capM), 0, 2.6, 0));
  fondueBooth.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.8), new THREE.MeshBasicMaterial({ map: makeSignTex('SWISS CHEESE FONDUE', '알프스 치즈 퐁듀 🧀', '#7f1d1d', '#fde047') })), 0, 2.15, 0.92));
  // 붉은 법랑 퐁듀 냄비 + 황금 치즈 + 젓는 나무 주걱!
  fondueBooth.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.36, 14), new THREE.MeshStandardMaterial({ color: 0xd62828 })), 0, 1.22, 0.25));
  const cheese = at(new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.06, 14), new THREE.MeshBasicMaterial({ color: 0xfacc15 })), 0, 1.38, 0.25); fondueBooth.add(cheese);
  const spoonPivot = new THREE.Group(); spoonPivot.position.set(0, 1.4, 0.25);
  const spoon = at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.82, 6), new THREE.MeshStandardMaterial({ color: 0xd4a359 })), 0.16, 0.32, 0); spoon.rotation.z = -0.3; spoonPivot.add(spoon);
  fondueBooth.add(spoonPivot);
  fondueBooth.rotation.y = -0.55; worldGroup.add(at(fondueBooth, fdX, fdY, fdZ));

  // 🚂 빨간 융프라우 산악열차 (북쪽 산악 철로 주행)
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(74, 0.14, 2.3), new THREE.MeshStandardMaterial({ color: 0x475569 })), 0, H(0, -17.5), -17.5));
  const swTrain = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const car = at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.3, 2.0), new THREE.MeshStandardMaterial({ color: 0xd62828 })), i * 7.4 - 3.7, 1.38, 0); car.castShadow = true; swTrain.add(car);
    swTrain.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.84, 0.4, 2.04), new THREE.MeshStandardMaterial({ color: 0xfacc15 })), i * 7.4 - 3.7, 0.9, 0));
    swTrain.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 2.04), new THREE.MeshBasicMaterial({ color: 0xffe9b8 })), i * 7.4 - 3.7, 1.72, 0));
  }
  worldGroup.add(at(swTrain, -14, H(0, -17.5) + 0.05, -17.5));

  // 북쪽 설산 파노라마 테라스 + 스위스 국기 + 소원 촛불 3개
  const topY = H(0, -12.8);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.25, 5.2), new THREE.MeshStandardMaterial({ color: 0x94a3b8 })), 0, topY - 0.05, -12.8));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })), 5.8, topY + 2.2, -14.6));
  const flag = at(new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.2, 0.08), new THREE.MeshBasicMaterial({ color: 0xd62828 })), 6.65, topY + 3.7, -14.6); worldGroup.add(flag);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.11), new THREE.MeshBasicMaterial({ color: 0xffffff })), 6.65, topY + 3.7, -14.6));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.11), new THREE.MeshBasicMaterial({ color: 0xffffff })), 6.65, topY + 3.7, -14.6));
  ceremonyObjs.candles = [-1.6, 0, 1.6].map(cx => {
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.65, 10), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })), cx, topY + 0.42, -14.4));
    const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd166 })), cx, topY + 0.9, -14.4); fl.visible = false; worldGroup.add(fl); return fl;
  });

  // 눈사람 + 벤치 2개 + 설산 전나무(alpine_fir) 다양화
  worldGroup.add(at(createAnimal('snowman'), -2.4, H(-2.4, 3.4), 3.4));
  createBench(-4.2, H(-4.2, 8.2), 8.2, 0.35, 0x7c5338);
  createBench(4.8, H(4.8, -6.2), -6.2, -0.5, 0x7c5338);
  [[-12.6,10.2],[12.4,9.6],[-13.0,-0.4],[12.6,0.2],[-10.2,-13.6],[10.4,-13.4]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('alpine_fir', i + 41), x, H(x, z), z)));

  // NPC 한스: 스위스 샬레 앞!
  createNPC({ shirt: 0x1d3557, pants: 0x262930, hair: 0x8c6d46, scarf: 0xd62828 }, spot, new THREE.Vector3(-6.4, H(-6.4, 5.0), 5.0), 0.9);

  let stirring = 0;
  addSpotInteractable({
    id:'m_ch', type:'mission', btn:'🧀 고소한 알프스 치즈 퐁듀 젓기 [E]',
    pos: new THREE.Vector3(fdX - 1.2, fdY, fdZ + 0.8), radius: 3.1,
    onMission: () => {
      stirring = 8.0;
      spawnConfettiBurst(fdX, fdY + 2.0, fdZ, 40);
      return '보글보글 황금빛 치즈 퐁듀가 완성돼 설산 마을에 고소한 향기가 퍼졌어요! (+100점)';
    }
  });
  addSpotInteractable({ id:'w_ch', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🕯️ 설산 촛불 켜고 2027 메아리 소원 [E]', pos: new THREE.Vector3(0, topY, -12.6), radius: 3.6 });

  PLACE_CROWD_CFG.ch = {
    benches: [{ x: -4.2, z: 8.2, rotY: 0.35 }, { x: 4.8, z: -6.2, rotY: -0.5 }],
    gazeTarget: new THREE.Vector3(-6, 16, -50),
    spots: [{x:1.4,z:5.8},{x:-3.8,z:2.4},{x:3.2,z:2.2},{x:5.4,z:6.6},{x:-2.2,z:-3.2},{x:2.6,z:-4.8},{x:-5.2,z:-7.8},{x:1.2,z:-9.6},{x:-3.4,z:-12.2},{x:3.6,z:-12.0},{x:0.4,z:-1.2},{x:8.2,z:8.4},{x:-7.8,z:9.2},{x:6.2,z:-10.2}]
  };

  PLACE_ANIMS.push((dt, t) => {
    swTrain.position.x += dt * 6.4; if (swTrain.position.x > 34) swTrain.position.x = -34;
    flag.rotation.y = Math.sin(t * 2.8) * 0.18;
    if (stirring > 0) { stirring -= dt; spoonPivot.rotation.y += dt * 7.5; cheese.scale.setScalar(1 + Math.sin(t * 10) * 0.06); }
    else spoonPivot.rotation.y += dt * 0.8;
  });
};

// =================================================
// 6. 🇫🇷 프랑스 파리 몽마르트르 (카페 골목 언덕 · 에펠탑 반짝임 스위치 · 사크레쾨르!)
// =================================================
PLACE_HEIGHT.fr = (x, z) => {
  // 남쪽 카페 골목 입구(0.2) → 북쪽 사크레쾨르 대성당 언덕(5.4) 완만한 파리 돌길 오르막!
  const u = _clamp((11.0 - z) / 25.0, 0, 1);
  return 0.2 + u * 5.2;
};
PLACE_BOUNDS.fr = (x, z) => Math.abs(x) <= 10.6 && z >= -15.2 && z <= 12.2;

PLACE_BUILDERS.fr = (spot) => {
  const H = PLACE_HEIGHT.fr;
  scene.fog = new THREE.FogExp2(0x6e536b, 0.0072);
  worldGroup.add(createSkyDome([[0,'#1e2347'],[0.38,'#684b7a'],[0.7,'#df8c96'],[0.9,'#ffdcb8'],[1,'#3a2f3d']]));
  worldGroup.add(new THREE.HemisphereLight(0xffdce0, 0x3b3038, 0.92));
  const sun = at(new THREE.DirectionalLight(0xffcb9c, 1.35), -16, 20, -24); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(-18, 13, -84, 0xffc6a8);

  playerPos.set(0, H(0, 10.4), 10.4); playerYaw = Math.PI; camYaw = 0; camDist = 7.0;

  // 완만한 파리 석판 골목 언덕 지형!
  const alleyGeo = new THREE.PlaneGeometry(26, 32, 20, 26);
  alleyGeo.rotateX(-Math.PI / 2);
  const pa = alleyGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const vx = pa.getX(i), vz = pa.getZ(i) - 1.5; pa.setZ(i, vz); pa.setY(i, H(vx, vz) - 0.08); }
  alleyGeo.computeVertexNormals();
  const alley = new THREE.Mesh(alleyGeo, new THREE.MeshStandardMaterial({ map: makeTex('#b5a89c','#a39588','#8c7e71',10,12,'cobble'), roughness: 0.9 }));
  alley.receiveShadow = true; worldGroup.add(alley);

  // 🗼 새벽 파리 에펠탑 + 반짝임 스파클 라이트 16개! (스위치 누르면 황금빛 대폭발!)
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

  // 양옆 파리 오스만풍 카페·베이커리·화랑 건물 4채!
  const makeParisBldg = (x, z, side, awnCol, t1, t2) => {
    const by = H(x, z), g = new THREE.Group();
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 9.2, 8.6), new THREE.MeshStandardMaterial({ color: 0xeadfc8 })), 0, 4.6, 0));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.9, 9.0), new THREE.MeshStandardMaterial({ color: 0x3b4252 })), 0, 9.5, 0));
    const sx = side < 0 ? 3.2 : -3.2;
    const awn = at(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 7.4), new THREE.MeshStandardMaterial({ color: awnCol })), sx, 3.1, 0); awn.rotation.z = side < 0 ? -0.22 : 0.22; g.add(awn);
    const sg = at(new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.9), new THREE.MeshBasicMaterial({ map: makeSignTex(t1, t2, '#2b181c', '#ffe082') })), side < 0 ? 2.86 : -2.86, 4.4, 0);
    sg.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(sg);
    worldGroup.add(at(g, x, by - 0.5, z));
  };
  makeParisBldg(-13.2, 6.2, -1, 0x7a1c28, 'CAFÉ DE PARIS', 'ESPRESSO & CROISSANT');
  makeParisBldg(-13.2, -3.4, -1, 0x1e40af, 'BOULANGERIE', 'FRESH BAGUETTE 2027');
  makeParisBldg(13.2, 6.2, 1, 0x14532d, 'GALERIE D’ART', 'MONTMARTRE PAINTING');
  makeParisBldg(13.2, -3.4, 1, 0x7c2d12, 'BISTRO LUMIÈRE', 'BONNE ANNÉE 2027');

  // 노천 카페 테이블 & 빈티지 파리 가로등 6개 + 거리 화가 이젤!
  [[-7.8, 7.2],[-7.8, 3.8],[7.8, 7.4]].forEach(([tx, tz]) => {
    const ty = H(tx, tz);
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.08, 14), new THREE.MeshStandardMaterial({ color: 0xf8fafc })), tx, ty + 0.85, tz));
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.78, 8), new THREE.MeshStandardMaterial({ color: 0x262930 })), tx, ty + 0.44, tz));
  });
  [[-4.8,8.4],[4.8,8.4],[-4.8,0.8],[4.8,0.8],[-5.4,-7.6],[5.4,-7.6]].forEach(([lx, lz]) => {
    const ly = H(lx, lz);
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.7, 8), new THREE.MeshStandardMaterial({ color: 0x1f2937 })), lx, ly + 1.85, lz));
    worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe4a3 })), lx, ly + 3.8, lz));
  });
  // 거리 화가 이젤
  const ezY = H(7.4, 2.2);
  const easel = new THREE.Group();
  easel.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 6), new THREE.MeshStandardMaterial({ color: 0x6e442b })), -0.35, 1.0, 0)).rotation.z = -0.18;
  easel.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 6), new THREE.MeshStandardMaterial({ color: 0x6e442b })), 0.35, 1.0, 0)).rotation.z = 0.18;
  easel.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.08), new THREE.MeshBasicMaterial({ map: makeSignTex('PARIS', '2027 ART', '#fce7f3', '#7a1c28', 256, 256) })), 0, 1.45, 0.08));
  worldGroup.add(at(easel, 7.4, ezY, 2.2));

  // ✨ 에펠탑 반짝임 스위치 박스! (고유 미션)
  const swX = 5.4, swZ = -4.8, swY = H(swX, swZ);
  const swBox = new THREE.Group();
  swBox.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.7), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5 })), 0, 0.7, 0));
  const swBtn = at(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 })), 0, 1.48, 0); swBox.add(swBtn);
  swBox.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.55), new THREE.MeshBasicMaterial({ map: makeSignTex('EIFFEL SPARKLE', 'PRESS SWITCH ✨', '#1e1b4b', '#fde047') })), 0, 2.05, 0));
  worldGroup.add(at(swBox, swX, swY, swZ));

  // 정상 하얀 사크레쾨르 대성당(Sacré-Cœur) 3돔 + 봉헌초 3개
  const topY = H(0, -13.6);
  const domeMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.5 });
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(10.4, 4.6, 3.2), domeMat), 0, topY + 2.3, -17.2));
  worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(2.8, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), domeMat), 0, topY + 4.6, -17.2));
  [-4.2, 4.2].forEach(dx => worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(1.4, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), domeMat), dx, topY + 4.6, -17.2)));
  ceremonyObjs.candles = [-1.4, 0, 1.4].map(cx => {
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.6, 10), new THREE.MeshStandardMaterial({ color: 0xfff3d4 })), cx, topY + 0.35, -14.8));
    const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffc857 })), cx, topY + 0.82, -14.8); fl.visible = false; worldGroup.add(fl); return fl;
  });

  // 벤치 2개 + 파리 플라타너스 가로수(autumn_plane) 다양화
  createBench(-6.4, H(-6.4, -0.8), -0.8, Math.PI / 2, 0x3b4252);
  createBench(6.4, H(6.4, -10.8), -10.8, -Math.PI / 2, 0x3b4252);
  [[-9.2,10.6],[9.2,10.6],[-9.4,-9.6],[9.4,-9.6],[-8.6,-14.6],[8.6,-14.6]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('autumn_plane', i + 51), x, H(x, z), z)));

  // NPC 클로에: 파리 노천 카페 앞!
  createNPC({ shirt: 0x7a1c28, pants: 0x1f2937, hair: 0x473326, scarf: 0xfde68a }, spot, new THREE.Vector3(-6.0, H(-6.0, 5.4), 5.4), 0.9);

  let eiffelSparkling = false;
  addSpotInteractable({
    id:'m_fr', type:'mission', btn:'✨ 에펠탑 화이트 골드 반짝임 스위치 누르기 [E]',
    pos: new THREE.Vector3(swX - 0.8, swY, swZ + 0.8), radius: 3.1,
    onMission: () => {
      eiffelSparkling = true;
      swBtn.material.color.setHex(0x4ade80);
      spawnSkyFireworks(-20, 26, -46);
      return '딸깍! 저 멀리 파리 에펠탑이 수천 개의 다이아몬드처럼 눈부시게 반짝이기 시작했어요! (+100점)';
    }
  });
  addSpotInteractable({ id:'w_fr', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🕯️ 사크레쾨르 봉헌초 켜고 2027 소원 [E]', pos: new THREE.Vector3(0, topY, -13.6), radius: 3.6 });

  PLACE_CROWD_CFG.fr = {
    benches: [{ x: -6.4, z: -0.8, rotY: Math.PI / 2 }, { x: 6.4, z: -10.8, rotY: -Math.PI / 2 }],
    gazeTarget: new THREE.Vector3(-24, 22, -56),
    spots: [{x:-2.2,z:7.4},{x:2.8,z:6.8},{x:-3.4,z:2.4},{x:3.6,z:1.6},{x:-1.8,z:-2.6},{x:2.2,z:-6.4},{x:-3.8,z:-8.6},{x:1.8,z:-11.8},{x:-2.8,z:-12.8},{x:4.2,z:-13.2},{x:0.8,z:4.2},{x:-5.4,z:8.8},{x:5.6,z:8.2},{x:-4.6,z:-5.4}]
  };

  PLACE_ANIMS.push((dt, t) => {
    efTop.scale.setScalar(0.9 + Math.sin(t * 4) * 0.25);
    efSparkles.forEach((sp, i) => {
      if (eiffelSparkling) {
        const blink = Math.sin(t * 14 + i * 2.1) > 0.15;
        sp.material.opacity = blink ? 1.0 : 0.15;
        sp.scale.setScalar(blink ? 1.55 : 0.6);
      } else {
        sp.material.opacity = 0.22 + Math.sin(t * 2.5 + i) * 0.12;
      }
    });
  });
};
