// =================================================
// places_3.js · 초고밀도 명소 7~10 (산토리니 · 카파도키아 · 후지산 오층탑 · 발리 천국의 문)
// =================================================

// =================================================
// 7. 🇬🇷 그리스 산토리니 이아 (파란 돔·하얀 절벽마을·부겐빌레아·10m 종탑·에게해 실제 수영!)
// =================================================
PLACE_HEIGHT.gr = (x, z) => _climbY(z);
PLACE_BOUNDS.gr = (x, z) => _climbBounds(x, z) || (x >= 4.0 && x <= 14.5 && z >= 2.0 && z <= 12.2);
PLACE_SWIM.gr = (x, z) => x >= 7.6 && z >= 2.0 && z <= 12.2;

PLACE_BUILDERS.gr = (spot) => {
  scene.fog = new THREE.FogExp2(0xa6ddf0, 0.006);
  worldGroup.add(createSkyDome([[0,'#1b76ba'],[0.45,'#64c0e6'],[0.8,'#c8effa'],[1,'#fff2db']]));
  worldGroup.add(new THREE.HemisphereLight(0xf2fcff, 0x3b7899, 1.0));
  const sun = at(new THREE.DirectionalLight(0xfff4d4, 1.4), 22, 28, -14); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(16, 13, -78, 0xffe49e);

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.8;

  // 하얀 석회암 광장 + 오른쪽 직접 수영 가능한 에메랄드빛 에게해!
  const plaza = at(new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.4, 24), new THREE.MeshStandardMaterial({ map: makeTex('#f2eee6','#e6e0d5','#d6cfc2',8,8,'tile'), roughness: 0.85 })), -2.2, 0, 4.2); plaza.receiveShadow = true; worldGroup.add(plaza);
  const sea = at(new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.14, metalness: 0.35 })), 48, -0.1, -18); sea.rotation.x = -Math.PI / 2; worldGroup.add(sea);
  // 물가로 내려가는 나무 계단 부두
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 3.6), new THREE.MeshStandardMaterial({ color: 0x9c6e4b })), 7.4, 0.08, 7.2));

  // 산토리니 상징 하얀 절벽 집들 + 코발트 블루 돔 + 핑크 부겐빌레아 꽃!
  const whM = new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.6 }), blM = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 });
  [[-8.6, 7.4, 5.2, 4.4], [-9.2, 1.8, 4.8, 5.0]].forEach(([bx, bz, bw, bh]) => {
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 4.8), whM), bx, bh/2 + 0.2, bz));
    worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(bw*0.38, 16, 12, 0, Math.PI*2, 0, Math.PI*0.5), blM), bx, bh + 0.2, bz));
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.2, 0.9), blM), bx + bw/2 + 0.04, 1.8, bz));
  });
  [[-5.8, 8.2],[-5.8, 3.2]].forEach(([fx, fz]) => {
    const bush = at(createLushTree(0xe63980, 0.55), fx, -0.9, fz); worldGroup.add(bush);
  });

  // 10m 하얀 이아(Oia) 계단 & 3개의 종이 달린 산토리니 종탑!
  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0xf2eee6, 0x1d4ed8);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.6, 10.2, 8.4), whM), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.35, 8.8), whM), 0, 10.0, -15.8));
  // 블루 돔 교회 + 종탑 아치 + 흔들리는 황금 종!
  worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(2.2, 18, 14, 0, Math.PI*2, 0, Math.PI*0.5), blM), -4.8, 10.2, -18.5));
  [-1.6, 1.6].forEach(bx => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.2, 0.8), whM), bx, 12.1, -18.2)));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 0.9), whM), 0, 14.3, -18.2));
  const bell = at(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 1.0, 14), new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.78, roughness: 0.25 })), 0, 13.0, -18.2); worldGroup.add(bell);
  ceremonyObjs.bell = bell;

  createNPC({ shirt: 0xf8fafc, pants: 0x1d4ed8, hair: 0x3b2a22 }, spot, new THREE.Vector3(-3.4, 0.2, 7.6), 0.7);
  addSpotInteractable({ id:'m_gr', type:'mission', btn:'🏊 에게해 절벽 바다 수영하기 [E]', pos: new THREE.Vector3(8.8, 0.0, 7.2), radius: 3.1, doneMsg:'청량한 에게해 바다에서 신나게 수영했어요! (+100점)' });
  addSpotInteractable({ id:'w_gr', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🔔 산토리니 종 울리고 2027 소원 [E]', pos: new THREE.Vector3(0, 10.0, -17.0), radius: 3.4 });
};

// =================================================
// 8. 🇹🇷 튀르키예 카파도키아 (열기구 떼·버섯 바위·터키 카펫·악마의 눈·고양이·10m 언덕!)
// =================================================
PLACE_HEIGHT.tr = (x, z) => _climbY(z);
PLACE_BOUNDS.tr = (x, z) => _climbBounds(x, z);

PLACE_BUILDERS.tr = (spot) => {
  scene.fog = new THREE.FogExp2(0x9c6e5c, 0.0075);
  worldGroup.add(createSkyDome([[0,'#24204a'],[0.36,'#7d4864'],[0.68,'#e07a5f'],[0.88,'#f8c88c'],[1,'#8c5c46']]));
  worldGroup.add(new THREE.HemisphereLight(0xffdab8, 0x4d3428, 0.92));
  const sun = at(new THREE.DirectionalLight(0xffb470, 1.35), 22, 18, -22); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(12, 11, -78, 0xffaa5c);

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.8;

  // 테라코타 계곡 바닥 + 아나톨리아 전통 카펫 테라스!
  const ground = at(new THREE.Mesh(new THREE.BoxGeometry(36, 0.4, 30), new THREE.MeshStandardMaterial({ map: makeTex('#c79672','#b5825e','#a36f4d',10,10,'sand'), roughness: 0.95 })), 0, 0, 3.0); ground.receiveShadow = true; worldGroup.add(ground);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.08, 4.6), new THREE.MeshStandardMaterial({ map: makeSignTex('CAPADOCIA', 'KILIM', '#8f2424', '#f4c95d', 256, 256) })), -5.8, 0.23, 6.2));

  // 카파도키아 상징 버섯 바위 (요정의 굴뚝 Fairy Chimneys)!
  const rkM = new THREE.MeshStandardMaterial({ color: 0xd4a684, roughness: 0.95 }), capM = new THREE.MeshStandardMaterial({ color: 0x8f5d42, roughness: 0.92 });
  [[-12.5, 4, 1.2],[-10.5, -6, 1.5],[11.5, 3, 1.3],[10.8, -7, 1.45],[-18, -20, 2.2],[18, -22, 2.4],[0, -34, 2.0]].forEach(([x, z, s]) => {
    const fc = new THREE.Group();
    fc.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.75, 5.2, 10), rkM), 0, 2.6, 0));
    fc.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.2, 10), capM), 0, 6.0, 0));
    fc.scale.setScalar(s); worldGroup.add(at(fc, x, 0.1, z));
  });

  // 🎈 새벽 하늘 가득 떠 있는 카파도키아 열기구 7개!
  const balloons = [];
  const bCols = [0xe63946, 0xf4a261, 0x4cc9f0, 0xfacc15, 0xc084fc, 0x2a9d8f, 0xff6b6b];
  [[-18,16,-36],[-8,20,-42],[2,14,-32],[12,18,-40],[22,15,-34],[-14,24,-50],[16,23,-52]].forEach(([bx,by,bz], i) => {
    const bl = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: bCols[i] });
    const env = at(new THREE.Mesh(new THREE.SphereGeometry(2.3, 14, 12), m), 0, 3.4, 0); env.scale.set(1, 1.15, 1); bl.add(env);
    bl.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.95), new THREE.MeshStandardMaterial({ color: 0x7c5338 })), 0, 0.4, 0));
    worldGroup.add(at(bl, bx, by, bz)); balloons.push({ mesh: bl, baseY: by, ph: i });
  });

  // 10m 바위 전망대 & 파란 악마의 눈(Nazar Boncuğu) 부적!
  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0xb5825e, 0x5c3a21);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.6, 10.2, 8.4), rkM), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.35, 8.8), new THREE.MeshStandardMaterial({ color: 0xc29270 })), 0, 10.0, -15.8));
  // 파란 악마의 눈 조형물
  worldGroup.add(at(new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.32, 10, 24), new THREE.MeshBasicMaterial({ color: 0x1d4ed8 })), 0, 12.6, -18.8));
  worldGroup.add(at(new THREE.Mesh(new THREE.CircleGeometry(1.15, 20), new THREE.MeshBasicMaterial({ color: 0xf8fafc })), 0, 12.6, -18.72));
  worldGroup.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.68, 16), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })), 0, 12.6, -18.66));
  worldGroup.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.32, 14), new THREE.MeshBasicMaterial({ color: 0x111827 })), 0, 12.6, -18.6));

  ceremonyObjs.candles = [-2.2, 2.2].map(cx => { const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd166 })), cx, 11.2, -18.0); fl.visible = false; worldGroup.add(fl); return fl; });
  [-2.2, 2.2].forEach(cx => worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.9, 10), capM), cx, 10.6, -18.0)));

  createNPC({ shirt: 0xc25934, pants: 0x3d2b24, hair: 0x1c1714 }, spot, new THREE.Vector3(-3.4, 0.2, 7.6), 0.7);
  const cat = at(createAnimal('cat'), 5.4, 0.2, 8.2); worldGroup.add(cat);
  addSpotInteractable({ id:'m_tr', type:'mission', btn:'🐈 카파도키아 길고양이 쓰다듬기 [E]', pos: new THREE.Vector3(5.4, 0.2, 8.2), radius: 2.8, doneMsg:'고양이가 골골거리며 행운을 빌어줬어요! (+100점)' });
  addSpotInteractable({ id:'w_tr', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🧿 악마의 눈 부적 걸고 2027 소원 [E]', pos: new THREE.Vector3(0, 10.0, -17.2), radius: 3.4 });

  PLACE_ANIMS.push((dt, t) => {
    balloons.forEach(b => { b.mesh.position.y = b.baseY + Math.sin(t * 0.9 + b.ph) * 1.1; });
    cat.position.y = 0.2 + Math.abs(Math.sin(t * 3.5)) * 0.05;
  });
};

// =================================================
// 9. 🇯🇵 일본 후지산 오층탑 (후지산 설산·붉은 도리이·오층탑·벚꽃나무·시바견·10m 에마전망대!)
// =================================================
PLACE_HEIGHT.jp = (x, z) => _climbY(z);
PLACE_BOUNDS.jp = (x, z) => _climbBounds(x, z);

PLACE_BUILDERS.jp = (spot) => {
  scene.fog = new THREE.FogExp2(0xe6bcc6, 0.0068);
  worldGroup.add(createSkyDome([[0,'#264073'],[0.42,'#8292c4'],[0.74,'#f2bac9'],[0.92,'#ffe8cc'],[1,'#e8d5d5']]));
  worldGroup.add(new THREE.HemisphereLight(0xffeef2, 0x3b3540, 0.96));
  const sun = at(new THREE.DirectionalLight(0xffe0c4, 1.35), 22, 22, -20); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(22, 13, -84, 0xff8a65);

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.8;

  // 신사 석판 바닥 + 거대한 눈 덮인 후지산(富士山)!
  const ground = at(new THREE.Mesh(new THREE.BoxGeometry(30, 0.4, 26), new THREE.MeshStandardMaterial({ map: makeTex('#a89f96','#948b82','#7d756d',9,8,'tile') })), 0, 0, 3.5); ground.receiveShadow = true; worldGroup.add(ground);
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(34, 34, 24), new THREE.MeshStandardMaterial({ color: 0x3b4d70, roughness: 0.9 })), 0, 15, -66));
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(13.5, 13.5, 24), new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.7 })), 0, 25.4, -66));

  // 입구 붉은 도리이(鳥居) 문 & 양옆 벚꽃나무(桜)!
  const redM = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.45 }), blkM = new THREE.MeshStandardMaterial({ color: 0x1e2024 });
  [-2.6, 2.6].forEach(tx => worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 5.2, 12), redM), tx, 2.8, 3.2)));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.48, 0.65), redM), 0, 5.5, 3.2));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.26, 0.72), blkM), 0, 5.82, 3.2));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.32, 0.45), redM), 0, 4.4, 3.2));
  [[-7.8, 8.2, 1.1],[-8.5, 2.6, 1.2],[7.8, 8.2, 1.15],[8.5, 2.6, 1.2]].forEach(([x,z,s]) => worldGroup.add(at(createLushTree(0xf9a8d4, s), x, 0.2, z)));

  // 10m 신사 계단 & 상징적인 5층 추레이토 오층탑(五重塔)!
  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0x8c8279, 0xd62828);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.6, 10.2, 8.4), new THREE.MeshStandardMaterial({ map: makeTex('#7a726a','#6b635c','#544d47',5,4,'brick') })), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.35, 8.8), new THREE.MeshStandardMaterial({ color: 0xa3988e })), 0, 10.0, -15.8));

  // 오층탑 (5개 빨간 기둥 층 + 검은 기와 지붕 + 황금 상륜!)
  const pagoda = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const w = 3.2 - i * 0.35, y = i * 2.15;
    pagoda.add(at(new THREE.Mesh(new THREE.BoxGeometry(w, 1.4, w), redM), 0, y + 0.7, 0));
    pagoda.add(at(new THREE.Mesh(new THREE.BoxGeometry(w + 1.5, 0.38, w + 1.5), blkM), 0, y + 1.55, 0));
  }
  pagoda.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 3.2, 8), new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.8 })), 0, 12.2, 0));
  worldGroup.add(at(pagoda, -5.2, 10.1, -17.4));

  // 에마(소원패) 거치대 & 신사 종!
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.9, 0.25), new THREE.MeshStandardMaterial({ color: 0x8c5a3c })), 4.8, 11.15, -17.8));
  for (let i = 0; i < 5; i++) worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.08), new THREE.MeshStandardMaterial({ color: 0xfde68a })), 3.6 + i * 0.6, 11.4, -17.6));
  const bell = at(new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.8 })), 0, 12.8, -17.8); worldGroup.add(bell);
  ceremonyObjs.bell = bell;

  createNPC({ shirt: 0x1e2d4f, pants: 0xc93b4b, hair: 0x1c1714 }, spot, new THREE.Vector3(-3.4, 0.2, 7.6), 0.7);
  const shiba = at(createAnimal('shiba'), 5.2, 0.2, 8.0); worldGroup.add(shiba);
  addSpotInteractable({ id:'m_jp', type:'mission', btn:'🐕 귀여운 시바견 쓰다듬기 [E]', pos: new THREE.Vector3(5.2, 0.2, 8.0), radius: 2.8, doneMsg:'시바견이 방긋 웃으며 앞발을 주었어요! (+100점)' });
  addSpotInteractable({ id:'w_jp', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'👏 박수 짝짝! 에마 소원패 걸기 [E]', pos: new THREE.Vector3(0, 10.0, -17.0), radius: 3.4 });

  PLACE_ANIMS.push((dt, t) => { shiba.position.y = 0.2 + Math.abs(Math.sin(t * 4.2)) * 0.07; });
};

// =================================================
// 10. 🇮🇩 발리 천국의 문 (갈라진 렘푸양 사원 문·아궁산·거울연못·꽃잎촛불·열대바다 실제 수영!)
// =================================================
PLACE_HEIGHT.id = (x, z) => _climbY(z);
PLACE_BOUNDS.id = (x, z) => _climbBounds(x, z) || (x >= 4.0 && x <= 14.5 && z >= 2.0 && z <= 12.2);
PLACE_SWIM.id = (x, z) => x >= 7.6 && z >= 2.0 && z <= 12.2;

PLACE_BUILDERS.id = (spot) => {
  scene.fog = new THREE.FogExp2(0xd8a898, 0.0068);
  worldGroup.add(createSkyDome([[0,'#2b3a67'],[0.36,'#8c5870'],[0.68,'#e69668'],[0.88,'#ffe3a3'],[1,'#4d9eb5']]));
  worldGroup.add(new THREE.HemisphereLight(0xffe8cc, 0x3b6e6c, 0.96));
  const sun = at(new THREE.DirectionalLight(0xffcb80, 1.38), 0, 16, -24); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(0, 14, -76, 0xffd166); // 천국의 문 한가운데로 떠오르는 태양!

  playerPos.set(0, 0.2, 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 6.8;

  // 발리 열대 모래 + 오른쪽 수영 가능한 에메랄드빛 열대 바다!
  const ground = at(new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.4, 24), new THREE.MeshStandardMaterial({ map: makeTex('#e6cfa1','#d6bd8d','#f0dcb4',8,8,'sand') })), -2.2, 0, 4.2); ground.receiveShadow = true; worldGroup.add(ground);
  const sea = at(new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ color: 0x10b9b1, roughness: 0.14, metalness: 0.35 })), 48, -0.1, -18); sea.rotation.x = -Math.PI / 2; worldGroup.add(sea);
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(22, 24, 14), new THREE.MeshStandardMaterial({ color: 0x3b5954 })), 0, 10, -64));

  // 열대 야자수 숲 & 파라솔
  [[-9.5, 8.8],[-8.8, 2.2],[-6.2, -3.5],[6.0, 2.4]].forEach(([x, z]) => worldGroup.add(at(createPalmTree(), x, 0.2, z)));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), new THREE.MeshStandardMaterial({ color: 0x6e442b })), -5.2, 1.5, 6.2));
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.75, 12), new THREE.MeshStandardMaterial({ color: 0xf4a261 })), -5.2, 2.9, 6.2));

  // 10m 발리 사원 계단 & 상징적인 갈라진 「천국의 문 (Candi Bentar)」 + 거울 연못 꽃잎 촛불!
  createClimbStairs(0, 2, -12, 4.4, 0.2, 10.0, 24, 0x8f857b, 0xd4a359);
  const deckBase = at(new THREE.Mesh(new THREE.BoxGeometry(16.6, 10.2, 8.4), new THREE.MeshStandardMaterial({ map: makeTex('#6e655c','#5e564e','#4a433c',5,4,'brick') })), 0, 4.9, -15.8); deckBase.receiveShadow = true; worldGroup.add(deckBase);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.35, 8.8), new THREE.MeshStandardMaterial({ color: 0x8f8479 })), 0, 10.0, -15.8));

  // 거울 연못 (Mirror Pool)
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 4.6), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.08, metalness: 0.7 })), 0, 10.16, -15.4));
  // 천국의 문 (좌우 대칭으로 갈라진 발리 전통 석문!)
  const gateM = new THREE.MeshStandardMaterial({ color: 0x4f4944, roughness: 0.9 });
  [-3.2, 3.2].forEach(gx => {
    for (let k = 0; k < 5; k++) worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.2 - k * 0.28, 1.35, 1.8 - k * 0.2), gateM), gx + (gx < 0 ? k * 0.12 : -k * 0.12), 10.8 + k * 1.3, -18.5));
  });

  // 연못 위 꽃잎과 소원 촛불(Canang Sari) 3개!
  ceremonyObjs.candles = [-1.6, 0, 1.6].map(cx => {
    worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.08, 10), new THREE.MeshStandardMaterial({ color: 0xf472b6 })), cx, 10.26, -15.2));
    const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 })), cx, 10.48, -15.2); fl.visible = false; worldGroup.add(fl); return fl;
  });

  createNPC({ shirt: 0xf27457, pants: 0x2a9d8f, hair: 0x1c1714 }, spot, new THREE.Vector3(-3.4, 0.2, 7.6), 0.7);
  addSpotInteractable({ id:'m_id', type:'mission', btn:'🏊 열대 에메랄드 바다 수영하기 [E]', pos: new THREE.Vector3(8.8, 0.0, 7.2), radius: 3.1, doneMsg:'따뜻한 발리 열대 바다에서 힐링 수영 완료! (+100점)' });
  addSpotInteractable({ id:'w_id', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🪷 물 위 꽃잎 촛불 띄우고 2027 소원 [E]', pos: new THREE.Vector3(0, 10.0, -16.8), radius: 3.4 });
};