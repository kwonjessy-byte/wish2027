// =================================================
// places_2.js · 초고밀도 명소 4~6 (대만 아리산 · 스위스 융프라우 · 파리 몽마르트르)
// =================================================

// =================================================
// 4. 🇹🇼 대만 아리산 운해 (붉은 산림열차·삼나무숲·운해·우롱차·10m 축산전망대·천등 날리기!)
// =================================================
PLACE_HEIGHT.tw = (x, z) => _climbY(z);
PLACE_BOUNDS.tw = (x, z) => _climbBounds(x, z);

PLACE_BUILDERS.tw = (spot) => {
  scene.fog = new THREE.FogExp2(0x7c534a, 0.0082);
  worldGroup.add(createSkyDome([[0,'#1b1f3b'],[0.34,'#5e3a52'],[0.64,'#d9744d'],[0.86,'#ffcf7a'],[1,'#5e3c32']]));
  worldGroup.add(new THREE.HemisphereLight(0xffdfb0, 0x2d4234, 0.88));
  const sun = at(new THREE.DirectionalLight(0xffb86c, 1.35), 20, 18, -22); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -22; sun.shadow.camera.right = 22; sun.shadow.camera.top = 24; sun.shadow.camera.bottom = -28; worldGroup.add(sun);
  createSunriseSun(0, 8.8, -76, 0xffaa4c);

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.8;

  // 바닥 광장 & 아래로 끝없이 펼쳐진 아리산 운해(雲海) + 산봉우리!
  const ground = at(new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 24), new THREE.MeshStandardMaterial({ map: makeTex('#5c704c','#4d613e','#6d825b',8,7,'grass'), roughness: 0.92 })), 0, 0, 4.2); ground.receiveShadow = true; worldGroup.add(ground);
  const path = at(new THREE.Mesh(new THREE.BoxGeometry(10, 0.22, 11), new THREE.MeshStandardMaterial({ map: makeTex('#9c8168','#876e57','#735d49',4,4,'tile') })), 0, 0.11, 7.2); path.receiveShadow = true; worldGroup.add(path);

  const clouds = [];
  for (let i = 0; i < 18; i++) {
    const cl = at(new THREE.Mesh(new THREE.SphereGeometry(6.0 + (i % 3) * 2.0, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe8d6, transparent: true, opacity: 0.52 })), (i - 8.5) * 6.2, -1.8 + (i % 2) * 1.4, -22 - (i % 4) * 8);
    cl.scale.set(1.7, 0.44, 1.25); worldGroup.add(cl); clouds.push(cl);
  }
  const mtM = new THREE.MeshStandardMaterial({ color: 0x26423a, roughness: 0.95 });
  [[-22,-48,18,26],[22,-50,19,28],[0,-62,22,22]].forEach(([mx,mz,mr,mh]) => worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 10), mtM), mx, mh/2 - 5, mz)));

  // 🚂 아리산 붉은 산림열차 (阿里山森林鐵路) 철로 & 주행!
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(64, 0.12, 2.3), new THREE.MeshStandardMaterial({ color: 0x4b3f36 })), 0, 0.08, -1.4));
  const alTrain = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const car = at(new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.2, 1.8), new THREE.MeshStandardMaterial({ color: 0xb52b20, roughness: 0.4 })), i * 6.7 - 6.7, 1.35, 0); car.castShadow = true; alTrain.add(car);
    alTrain.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.24, 0.36, 1.84), new THREE.MeshStandardMaterial({ color: 0xf4c95d })), i * 6.7 - 6.7, 0.92, 0));
    alTrain.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.62, 1.84), new THREE.MeshBasicMaterial({ color: 0xffe49e })), i * 6.7 - 6.7, 1.68, 0));
  }
  alTrain.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.85, 10), new THREE.MeshStandardMaterial({ color: 0x1e2024 })), 8.4, 2.8, 0));
  worldGroup.add(at(alTrain, -16, 0.1, -1.4));

  // 우거진 아리산 삼나무 숲 + 아리산역 표지판!
  [[-10.8, 9.6, 1.35],[-9.4, 3.6, 1.15],[10.6, 9.4, 1.3],[9.4, 3.2, 1.2],[-6.2, -3.8, 1.1],[6.2, -3.8, 1.15]].forEach(([x,z,s]) => worldGroup.add(at(createPineTree(false, s), x, 0.2, z)));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.1, 0.2), new THREE.MeshBasicMaterial({ map: makeSignTex('阿里山 祝山站', 'ALISHAN SUNRISE', '#7f1d1d', '#ffe082') })), -6.8, 2.6, 8.6));

  // 🍵 따뜻한 아리산 우롱차 찻집 (미션!)
  const teaShop = new THREE.Group();
  teaShop.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.0, 1.7), new THREE.MeshStandardMaterial({ color: 0x6e442b })), 0, 0.5, 0));
  teaShop.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.26, 2.3), new THREE.MeshStandardMaterial({ color: 0x9e2b21 })), 0, 2.55, 0));
  teaShop.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.78), new THREE.MeshBasicMaterial({ map: makeSignTex('阿里山 高山烏龍茶', '따뜻한 새해 차 한 잔!', '#2d5a43', '#ffe082') })), 0, 2.15, 0.88));
  const teaSteam = at(new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })), 0.5, 1.3, 0.1); teaShop.add(teaSteam);
  worldGroup.add(at(teaShop, 6.8, 0.2, 6.6));

  // 10m 축산 일출 전망대 & 붉은 홍등 계단!
  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0x7c5338, 0xb52b20);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.8, 10.2, 8.4), new THREE.MeshStandardMaterial({ map: makeTex('#5c4033','#4a3328','#38261d',5,4,'brick') })), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.35, 8.8), new THREE.MeshStandardMaterial({ color: 0x8f6241 })), 0, 10.0, -15.8));
  [-6.8, -3.4, 3.4, 6.8].forEach(lx => worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff4033 })), lx, 12.6, -18.8)));

  // 🏮 2027 소원 적은 붉은 천등(天燈) — 소원 빌면 하늘로 둥실 날아감!
  const skyLantern = new THREE.Group();
  skyLantern.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 1.15), new THREE.MeshBasicMaterial({ color: 0xff5a36 })), 0, 0.8, 0));
  skyLantern.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 1.2), new THREE.MeshBasicMaterial({ color: 0xffe066 })), 0, 0.1, 0));
  skyLantern.add(at(new THREE.PointLight(0xff9f43, 1.8, 10), 0, 0.8, 0));
  worldGroup.add(at(skyLantern, 0, 10.9, -17.8));
  ceremonyObjs.skyLantern = skyLantern;

  createNPC({ shirt: 0xe6d5b8, pants: 0x3a3430, hair: 0x1c1714 }, spot, new THREE.Vector3(-3.8, 0.2, 7.6), 0.7);
  addSpotInteractable({ id:'m_tw', type:'mission', btn:'🍵 따뜻한 아리산 우롱차 마시기 [E]', pos: new THREE.Vector3(6.8, 0.2, 7.8), radius: 2.9, doneMsg:'향긋한 우롱차로 몸이 사르르 녹았어요! (+100점)' });
  addSpotInteractable({ id:'w_tw', type:'wish', markerCol:0xffe066, markerY:2.4, btn:'🏮 소원 적은 천등(天燈) 날리기 [E]', pos: new THREE.Vector3(0, 10.0, -17.2), radius: 3.4 });

  PLACE_ANIMS.push((dt, t) => {
    alTrain.position.x += dt * 6.8; if (alTrain.position.x > 32) alTrain.position.x = -32;
    teaSteam.position.y = 1.3 + ((t * 0.7) % 1.1);
    clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.22 + i) * 0.012; });
  });
};

// =================================================
// 5. 🇨🇭 스위스 융프라우 알프스 (알펜글로우 설산·샬레·붉은 산악열차·눈사람·10m 스핑크스 전망대·촛불!)
// =================================================
PLACE_HEIGHT.ch = (x, z) => _climbY(z);
PLACE_BOUNDS.ch = (x, z) => _climbBounds(x, z);

PLACE_BUILDERS.ch = (spot) => {
  scene.fog = new THREE.FogExp2(0x889ec4, 0.0078);
  worldGroup.add(createSkyDome([[0,'#1f305e'],[0.36,'#6f7ab5'],[0.68,'#e5a4b8'],[0.88,'#fde2d2'],[1,'#cbd5e1']]));
  worldGroup.add(new THREE.HemisphereLight(0xffe8f0, 0x475569, 0.95));
  const sun = at(new THREE.DirectionalLight(0xffd6cc, 1.32), 20, 22, -20); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(-12, 13, -78, 0xffc6b8);
  createParticles(0xffffff, 220); // ❄️ 포근한 알프스 눈송이

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.8;

  // 순백 설원 + 웅장한 알프스 만년설 봉우리 5개!
  const snowGround = at(new THREE.Mesh(new THREE.BoxGeometry(36, 0.4, 30), new THREE.MeshStandardMaterial({ map: makeTex('#edf2f7','#dce5f0','#ffffff',10,10,'snow'), roughness: 0.9 })), 0, 0, 3.0); snowGround.receiveShadow = true; worldGroup.add(snowGround);
  const rockM = new THREE.MeshStandardMaterial({ color: 0x4f5d75, roughness: 0.9 }), capM = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 });
  [[-26,-52,18,36],[0,-58,22,42],[28,-50,18,34],[-42,-42,16,28],[42,-44,16,30]].forEach(([mx,mz,mr,mh]) => {
    worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 7), rockM), mx, mh/2 - 2, mz));
    worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(mr*0.52, mh*0.5, 7), capM), mx, mh*0.76 - 2, mz));
  });

  // 아늑한 스위스 나무 샬레 (Chalet — 따뜻한 노란 창문 + 눈 덮인 경사 지붕!)
  const chalet = new THREE.Group();
  chalet.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 4.4), new THREE.MeshStandardMaterial({ color: 0x73492e })), 0, 1.6, 0));
  chalet.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 5.4), capM), 0, 3.45, 0));
  [-1.4, 1.4].forEach(wx => chalet.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), new THREE.MeshBasicMaterial({ color: 0xffe082 })), wx, 1.85, 2.24)));
  chalet.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x5c5c5c })), 1.6, 4.1, -0.8));
  worldGroup.add(at(chalet, -8.2, 0.2, 6.2));

  // 🚂 빨간 스위스 융프라우 산악열차 (Jungfraubahn!)
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(64, 0.14, 2.3), new THREE.MeshStandardMaterial({ color: 0x475569 })), 0, 0.08, -1.6));
  const swTrain = new THREE.Group();
  for (let i = 0; i < 2; i++) {
    const car = at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.3, 2.0), new THREE.MeshStandardMaterial({ color: 0xd62828 })), i * 7.4 - 3.7, 1.38, 0); car.castShadow = true; swTrain.add(car);
    swTrain.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.84, 0.4, 2.04), new THREE.MeshStandardMaterial({ color: 0xfacc15 })), i * 7.4 - 3.7, 0.9, 0));
    swTrain.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 2.04), new THREE.MeshBasicMaterial({ color: 0xffe9b8 })), i * 7.4 - 3.7, 1.72, 0));
  }
  worldGroup.add(at(swTrain, -14, 0.12, -1.6));

  // 눈 쌓인 알프스 전나무 숲 + 스위스 국기!
  [[-11.2, 1.2, 1.2],[10.8, 8.8, 1.3],[9.4, 2.8, 1.1],[-5.5, -3.5, 1.15],[6.0, -3.6, 1.2]].forEach(([x,z,s]) => worldGroup.add(at(createPineTree(true, s), x, 0.2, z)));

  // 10m 융프라우 스핑크스 전망대 & 스위스 십자 깃발 & 촛불 3개!
  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0x94a3b8, 0xd62828);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.6, 10.2, 8.4), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 })), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.35, 8.8), capM), 0, 10.0, -15.8));
  // 스위스 국기 (빨간 배경 + 하얀 십자가)
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })), 5.6, 12.2, -18.2));
  const flag = at(new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.2, 0.08), new THREE.MeshBasicMaterial({ color: 0xd62828 })), 6.45, 13.7, -18.2); worldGroup.add(flag);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.11), new THREE.MeshBasicMaterial({ color: 0xffffff })), 6.45, 13.7, -18.2));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.11), new THREE.MeshBasicMaterial({ color: 0xffffff })), 6.45, 13.7, -18.2));

  ceremonyObjs.candles = [-1.6, 0, 1.6].map(cx => {
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.65, 10), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })), cx, 10.52, -18.2));
    const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd166 })), cx, 11.0, -18.2); fl.visible = false; worldGroup.add(fl); return fl;
  });

  createNPC({ shirt: 0x1d3557, pants: 0x262930, hair: 0x8c6d46 }, spot, new THREE.Vector3(-3.4, 0.2, 7.6), 0.7);
  const snowman = at(createAnimal('snowman'), 5.8, 0.2, 7.8); worldGroup.add(snowman);
  addSpotInteractable({ id:'m_ch', type:'mission', btn:'⛄ 알프스 눈사람 완성하기 [E]', pos: new THREE.Vector3(5.8, 0.2, 7.8), radius: 2.9, doneMsg:'귀여운 알프스 눈사람이 완성됐어요! (+100점)' });
  addSpotInteractable({ id:'w_ch', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🕯️ 설산 촛불 켜고 2027 메아리 소원 [E]', pos: new THREE.Vector3(0, 10.0, -17.2), radius: 3.4 });

  PLACE_ANIMS.push((dt, t) => {
    swTrain.position.x += dt * 6.4; if (swTrain.position.x > 30) swTrain.position.x = -30;
    flag.rotation.y = Math.sin(t * 2.8) * 0.18;
  });
};

// =================================================
// 6. 🇫🇷 프랑스 파리 몽마르트르 (에펠탑 새벽빛·파리 카페·거리화가 이젤·10m 사크레쾨르 대성당·봉헌초!)
// =================================================
PLACE_HEIGHT.fr = (x, z) => _climbY(z);
PLACE_BOUNDS.fr = (x, z) => _climbBounds(x, z);

PLACE_BUILDERS.fr = (spot) => {
  scene.fog = new THREE.FogExp2(0x6e536b, 0.008);
  worldGroup.add(createSkyDome([[0,'#1e2347'],[0.38,'#684b7a'],[0.7,'#df8c96'],[0.9,'#ffdcb8'],[1,'#3a2f3d']]));
  worldGroup.add(new THREE.HemisphereLight(0xffdce0, 0x3b3038, 0.9));
  const sun = at(new THREE.DirectionalLight(0xffcb9c, 1.3), -16, 20, -24); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(-18, 12, -82, 0xffc6a8);

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.8;

  // 몽마르트르 파리 석판 광장
  const plaza = at(new THREE.Mesh(new THREE.BoxGeometry(28, 0.4, 24), new THREE.MeshStandardMaterial({ map: makeTex('#b5a89c','#a39588','#8c7e71',10,8,'tile'), roughness: 0.9 })), 0, 0, 4.2); plaza.receiveShadow = true; worldGroup.add(plaza);

  // 저 멀리 새벽빛 속 반짝이는 파리 에펠탑(Eiffel Tower)!
  const efM = new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.55, roughness: 0.35 });
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(5.5, 22, 4), efM), -24, 11, -56));
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(2.6, 16, 4), efM), -24, 25, -56));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.9, 7.2), efM), -24, 10, -56));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.8, 4.2), efM), -24, 20, -56));
  const efLight = at(new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe066 })), -24, 33.5, -56); worldGroup.add(efLight);

  // 양옆 파리 오스만풍 크림색 카페 건물 + 버건디 차양 + 노천 테이블 + 빈티지 가로등!
  [-10.2, 10.2].forEach((bx, si) => {
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 8.6, 9.2), new THREE.MeshStandardMaterial({ color: 0xeadfc8 })), bx, 4.5, 5.4));
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.8, 9.6), new THREE.MeshStandardMaterial({ color: 0x3b4252 })), bx, 9.1, 5.4));
    const awn = at(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.16, 8.0), new THREE.MeshStandardMaterial({ color: si === 0 ? 0x7a1c28 : 0x1e40af })), bx + (si === 0 ? 3.2 : -3.2), 3.1, 5.4); awn.rotation.z = si === 0 ? -0.22 : 0.22; worldGroup.add(awn);
    const s = at(new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.9), new THREE.MeshBasicMaterial({ map: makeSignTex(si === 0 ? 'CAFÉ DE PARIS' : 'MONTMARTRE', 'BONJOUR 2027', '#2b181c', '#ffe082') })), bx + (si === 0 ? 2.86 : -2.86), 4.4, 5.4);
    s.rotation.y = si === 0 ? Math.PI / 2 : -Math.PI / 2; worldGroup.add(s);
  });
  [[-5.8, 7.6], [-5.8, 4.2]].forEach(([tx, tz]) => {
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 14), new THREE.MeshStandardMaterial({ color: 0xf8fafc })), tx, 0.92, tz));
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.72, 8), new THREE.MeshStandardMaterial({ color: 0x262930 })), tx, 0.54, tz));
  });
  // 가로등 4개
  [[-3.6, 8.2],[3.6, 8.2],[-3.6, 2.8],[3.6, 2.8]].forEach(([lx, lz]) => {
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.6, 8), new THREE.MeshStandardMaterial({ color: 0x1f2937 })), lx, 2.0, lz));
    worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe4a3 })), lx, 3.9, lz));
  });
  // 🎨 거리 화가 이젤 (파리 미션!)
  const easel = new THREE.Group();
  easel.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 6), new THREE.MeshStandardMaterial({ color: 0x6e442b })), -0.35, 1.0, 0)).rotation.z = -0.18;
  easel.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 6), new THREE.MeshStandardMaterial({ color: 0x6e442b })), 0.35, 1.0, 0)).rotation.z = 0.18;
  easel.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.08), new THREE.MeshBasicMaterial({ map: makeSignTex('PARIS', 'PORTRAIT', '#fce7f3', '#7a1c28', 256, 256) })), 0, 1.45, 0.08));
  worldGroup.add(at(easel, 5.8, 0.2, 6.2));

  // 10m 몽마르트르 대계단 & 하얀 사크레쾨르 대성당(Sacré-Cœur) 돔 + 봉헌초!
  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0xd6cfc4, 0x3b4252);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.8, 10.2, 8.4), new THREE.MeshStandardMaterial({ color: 0xe5ddd0, roughness: 0.8 })), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.35, 8.8), new THREE.MeshStandardMaterial({ color: 0xf4efe6 })), 0, 10.0, -15.8));
  const domeMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.5 });
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.2, 3.0), domeMat), 0, 12.1, -19.2));
  worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(2.6, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), domeMat), 0, 14.2, -19.2));
  [-3.8, 3.8].forEach(dx => worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(1.3, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), domeMat), dx, 14.2, -19.2)));

  // 소원 봉헌초 3개!
  ceremonyObjs.candles = [-1.4, 0, 1.4].map(cx => {
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.6, 10), new THREE.MeshStandardMaterial({ color: 0xfff3d4 })), cx, 10.48, -17.6));
    const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffc857 })), cx, 10.95, -17.6); fl.visible = false; worldGroup.add(fl); return fl;
  });

  createNPC({ shirt: 0x7a1c28, pants: 0x1f2937, hair: 0x473326 }, spot, new THREE.Vector3(-3.4, 0.2, 7.6), 0.7);
  addSpotInteractable({ id:'m_fr', type:'mission', btn:'🎨 거리 화가에게 초상화 선물 받기 [E]', pos: new THREE.Vector3(5.8, 0.2, 7.2), radius: 2.9, doneMsg:'파리 감성 초상화가 완성됐어요! (+100점)' });
  addSpotInteractable({ id:'w_fr', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🕯️ 사크레쾨르 봉헌초 켜고 2027 소원 [E]', pos: new THREE.Vector3(0, 10.0, -17.0), radius: 3.4 });

  PLACE_ANIMS.push((dt, t) => {
    efLight.scale.setScalar(0.85 + Math.sin(t * 4) * 0.25);
  });
};