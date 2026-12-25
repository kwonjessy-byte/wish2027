// =================================================
// places_3.js (v3) · 산토리니(또렷한 하얀석조) · 카파도키아(붉은협곡) · 후지산(여우비+젖은돌길) · 발리(열대스콜+연못파문)
// =================================================

// =================================================
// 7. 🇬🇷 그리스 산토리니 이아 (화창한 아침 · 또렷한 하얀 벽돌 · 절벽 골목+에게해 · NPC 3명)
// =================================================
PLACE_HEIGHT.gr = (x, z) => {
  if (x >= 5.2) return 0.12;
  const u = _clamp((9.5 - z) / 22.5, 0, 1), cliff = 0.25 + u * 3.1;
  const drop = x > 2.2 ? (1 - _clamp((x - 2.2) / 3.0, 0, 1)) : 1;
  return 0.12 + (cliff - 0.12) * drop;
};
PLACE_BOUNDS.gr = (x, z) => (x >= -10.8 && x <= 14.2 && z >= -15.2 && z <= 11.8);
PLACE_SWIM.gr = (x, z) => x >= 7.6 && z >= -5.5 && z <= 11.5;

PLACE_BUILDERS.gr = (spot) => {
  const H = PLACE_HEIGHT.gr;
  scene.fog = new THREE.FogExp2(0xa6ddf0, 0.0052);
  worldGroup.add(createSkyDome([[0,'#1b76ba'],[0.45,'#64c0e6'],[0.8,'#c8effa'],[1,'#fff2db']]));
  worldGroup.add(new THREE.HemisphereLight(0xf2fcff, 0x3b7899, 1.04));
  const sun = at(new THREE.DirectionalLight(0xfff4d4, 1.45), 22, 28, -14); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(18, 13, -80, 0xffe49e);

  playerPos.set(-1.5, H(-1.5, 9.6), 9.6); playerYaw = Math.PI; camYaw = 0; camDist = 7.0;

  // 거친 석회암 돌길 범프맵 + 해변 & 에게해
  const clGeo = new THREE.PlaneGeometry(18, 30, 16, 22); clGeo.rotateX(-Math.PI / 2);
  const pa = clGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const vx = pa.getX(i) - 3.2, vz = pa.getZ(i) - 1.6; pa.setX(i, vx); pa.setZ(i, vz); pa.setY(i, H(vx, vz) - 0.08); }
  clGeo.computeVertexNormals();
  const cliff = new THREE.Mesh(clGeo, makeSurfaceMat('#f2eee6','#e2dcd0','#9c9488',8,10,'cobble')); cliff.receiveShadow = true; worldGroup.add(cliff);

  const sea = at(new THREE.Mesh(new THREE.PlaneGeometry(160, 150), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.14, metalness: 0.35 })), 54, -0.06, -16); sea.rotation.x = -Math.PI / 2; worldGroup.add(sea);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 14.0), makeSurfaceMat('#f0e1c4','#e0caa0','#f7ecd7',3,8,'sand')), 6.1, 0.04, 3.0));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 2.4), makeSurfaceMat('#9c6e4b','#875c3c','#4d311c',2,2,'wood')), 7.6, 0.18, 4.4));

  const makeYacht = (x, z) => {
    const y = new THREE.Group();
    y.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 3.8), new THREE.MeshStandardMaterial({ color: 0xffffff })), 0, 0.25, 0));
    y.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 6), new THREE.MeshStandardMaterial({ color: 0xd1d5db })), 0, 2.0, 0));
    y.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.6, 3), new THREE.MeshStandardMaterial({ color: 0xf8fafc })), 0, 2.2, 0.2));
    worldGroup.add(at(y, x, 0.0, z)); return y;
  };
  const yacht1 = makeYacht(18, -8), yacht2 = makeYacht(24, 4);

  // 또렷한 512px 하얀 석조 벽돌 외벽 + 코발트 블루 돔 + 풍차!
  const whBrick = makeSurfaceMat('#faf8f2','#ebe5d8','#9e9689',4,3,'brick'), blM = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 });
  [[-9.2, 7.6, 5.2, 4.4], [-9.4, 0.8, 5.0, 5.0], [-9.2, -6.8, 4.8, 5.4]].forEach(([bx, bz, bw, bh]) => {
    const by = H(bx, bz);
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 4.8), whBrick), bx, by + bh / 2, bz));
    worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(bw * 0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), blM), bx, by + bh, bz));
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.3, 0.95), blM), bx + bw / 2 + 0.04, by + 1.8, bz));
  });

  const wmY = H(-7.8, -13.5);
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 5.6, 14), whBrick), -7.8, wmY + 2.8, -13.5));
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.6, 14), new THREE.MeshStandardMaterial({ color: 0xb88652 })), -7.8, wmY + 6.3, -13.5));
  const blades = new THREE.Group(); blades.position.set(-7.8, wmY + 4.4, -11.9);
  for (let i = 0; i < 4; i++) { const b = at(new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.4, 0.06), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })), 0, 0, 0); b.rotation.z = (Math.PI / 4) * i; blades.add(b); }
  worldGroup.add(blades);

  const topY = H(-1.6, -13.2);
  [-3.2, 0.0].forEach(bx => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.2, 0.8), whBrick), bx, topY + 2.1, -14.8)));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 0.9), whBrick), -1.6, topY + 4.3, -14.8));
  const bell = at(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 1.0, 14), new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.78 })), -1.6, topY + 3.0, -14.8); worldGroup.add(bell);
  ceremonyObjs.bell = bell;

  createBench(-5.4, H(-5.4, 0.6), 0.6, Math.PI / 2, 0xfaf8f2); createBench(1.8, H(1.8, -8.8), -8.8, -0.7, 0xfaf8f2);
  [[-6.2,8.4],[-6.2,3.0],[-5.8,-4.2],[-5.6,-10.4]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('bougainvillea', i + 61), x, H(x, z), z)));
  [[2.4,9.8],[2.6,-2.4],[-4.6,-14.6]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('olive', i + 67), x, H(x, z), z)));

  // 🗣️ 3명의 서로 다른 토픽 NPC 배치!
  createNPC({ shirt: 0xf8fafc, pants: 0x1d4ed8, hair: 0x3b2a22, coat: false }, spot, new THREE.Vector3(-5.8, H(-5.8, 5.2), 5.2), 0.95, 0);
  createNPC({ shirt: 0x0284c7, pants: 0xf8fafc, hair: 0x4a3228, coat: false }, spot, new THREE.Vector3(5.4, H(5.4, 6.2), 6.2), -1.0, 1);
  createNPC({ shirt: 0xe9c46a, pants: 0x334155, hair: 0x1c1714, coat: false }, spot, new THREE.Vector3(-4.2, H(-4.2, -10.8), -10.8), 0.7, 2);

  addSpotInteractable({ id:'m_gr', type:'mission', btn:'🏊 에게해 절벽 부두에서 다이빙 수영하기 [E]', pos: new THREE.Vector3(8.6, 0.12, 4.4), radius: 3.3, onMission: () => { playerPos.set(10.2, -0.3, 4.4); spawnConfettiBurst(10.2, 1.2, 4.4, 35); return '첨벙!! 투명한 에메랄드빛 에게해로 다이빙해 시원하게 수영했어요! (+100점)'; } });
  addSpotInteractable({ id:'w_gr', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🔔 산토리니 종 울리고 2027 소원 [E]', pos: new THREE.Vector3(-1.6, topY, -13.2), radius: 3.6 });

  PLACE_CROWD_CFG.gr = {
    benches: [{ x: -5.4, z: 0.6, rotY: Math.PI / 2 }, { x: 1.8, z: -8.8, rotY: -0.7 }],
    gazeTarget: new THREE.Vector3(16, 8, -25),
    spots: [{x:-2.2,z:6.6},{x:1.4,z:7.2},{x:5.2,z:8.6},{x:-3.2,z:2.4},{x:1.2,z:1.2},{x:5.6,z:-0.5},{x:-2.6,z:-4.2},{x:0.8,z:-6.2},{x:0.6,z:-12.4},{x:-1.2,z:-9.8},{x:4.8,z:2.4},{x:-4.4,z:8.6},{x:2.2,z:-11.8},{x:-0.4,z:4.4}]
  };

  PLACE_ANIMS.push((dt, t) => { blades.rotation.z -= dt * 0.65; yacht1.position.y = Math.sin(t * 1.4) * 0.12; yacht2.position.y = Math.cos(t * 1.2) * 0.12; });
};

// =================================================
// 8. 🇹🇷 튀르키예 카파도키아 (동틀 녘 · 붉은 협곡 흙길 질감 · 카펫/차이 매대 · NPC 3명)
// =================================================
PLACE_HEIGHT.tr = (x, z) => 0.25 + Math.sin(x * 0.12) * 0.35 + Math.cos(z * 0.11) * 0.35 + _clamp((-z) / 24, 0, 1) * 1.1;
PLACE_BOUNDS.tr = (x, z) => Math.abs(x) <= 13.6 && z >= -15.0 && z <= 12.2;

PLACE_BUILDERS.tr = (spot) => {
  const H = PLACE_HEIGHT.tr;
  scene.fog = new THREE.FogExp2(0x9c6e5c, 0.0066);
  worldGroup.add(createSkyDome([[0,'#24204a'],[0.36,'#7d4864'],[0.68,'#e07a5f'],[0.88,'#f8c88c'],[1,'#8c5c46']]));
  worldGroup.add(new THREE.HemisphereLight(0xffdab8, 0x4d3428, 0.94));
  const sun = at(new THREE.DirectionalLight(0xffb470, 1.4), 22, 18, -22); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(12, 11, -80, 0xffaa5c);

  playerPos.set(0, H(0, 10.2), 10.2); playerYaw = Math.PI; camYaw = 0; camDist = 7.0;

  const cGeo = new THREE.PlaneGeometry(40, 38, 28, 28); cGeo.rotateX(-Math.PI / 2);
  const pa = cGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const vx = pa.getX(i), vz = pa.getZ(i) - 1.5; pa.setZ(i, vz); pa.setY(i, H(vx, vz) - 0.12); }
  cGeo.computeVertexNormals();
  const ground = new THREE.Mesh(cGeo, makeSurfaceMat('#c79672','#b37c54','#7a4e32',12,12,'sand')); ground.receiveShadow = true; worldGroup.add(ground);

  // 아나톨리아 카펫 & 홍차(차이) 쟁반 매대!
  const cpY = H(-7.4, 5.4);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 4.6), new THREE.MeshStandardMaterial({ map: makeSignTex('CAPPADOCIA', 'ANATOLIA KILIM', '#8f2424', '#f4c95d', 256, 256) })), -7.4, cpY + 0.05, 5.4));
  [[-9.2,4.2,0xe9c46a],[-8.4,6.6,0x2a9d8f],[-5.6,6.8,0xd97706]].forEach(([cx,cz,cc]) => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.32, 0.9), new THREE.MeshStandardMaterial({ color: cc })), cx, cpY + 0.24, cz)));
  // 황동 쟁반 위 터키 홍차(차이) 잔 3개 + 주전자
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.52, 0.06, 16), new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.7 })), -7.2, cpY + 0.2, 5.2));
  [-0.22, 0, 0.22].forEach(ox => worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 10), new THREE.MeshStandardMaterial({ color: 0xb91c1c, transparent: true, opacity: 0.85 })), -7.2 + ox, cpY + 0.31, 5.2)));

  const rkM = makeSurfaceMat('#d4a684','#be8e6b','#7d573d',2,3,'brick'), capM = new THREE.MeshStandardMaterial({ color: 0x8f5d42, roughness: 0.92 });
  [[-14.5,6,1.2],[-13.0,-5,1.5],[14.2,5,1.3],[13.5,-6,1.45],[-18,-20,2.2],[18,-22,2.4],[0,-36,2.1],[-9,-26,1.7],[10,-28,1.8]].forEach(([x,z,s]) => {
    const fc = new THREE.Group();
    fc.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.75, 5.2, 10), rkM), 0, 2.6, 0));
    fc.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.2, 10), capM), 0, 6.0, 0));
    fc.scale.setScalar(s); worldGroup.add(at(fc, x, 0.0, z));
  });

  const balloons = [], bCols = [0xe63946, 0xf4a261, 0x4cc9f0, 0xfacc15, 0xc084fc, 0x2a9d8f, 0xff6b6b, 0x38bdf8];
  [[-18,16,-36],[-8,20,-42],[2,14,-32],[12,18,-40],[22,15,-34],[-14,24,-50],[16,23,-52],[0,22,-46]].forEach(([bx,by,bz], i) => {
    const bl = new THREE.Group();
    const env = at(new THREE.Mesh(new THREE.SphereGeometry(2.3, 14, 12), new THREE.MeshStandardMaterial({ color: bCols[i] })), 0, 3.4, 0); env.scale.set(1, 1.15, 1); bl.add(env);
    bl.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.95), new THREE.MeshStandardMaterial({ color: 0x7c5338 })), 0, 0.4, 0));
    worldGroup.add(at(bl, bx, by, bz)); balloons.push({ mesh: bl, baseY: by, ph: i });
  });

  const hbX = 6.8, hbZ = 1.6, hbY = H(hbX, hbZ), heroBalloon = new THREE.Group();
  heroBalloon.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.25, 1.8), new THREE.MeshStandardMaterial({ color: 0x7c5338 })), 0, 0.65, 0));
  const hEnv = at(new THREE.Mesh(new THREE.SphereGeometry(3.1, 18, 14), new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.6 })), 0, 5.4, 0); hEnv.scale.set(1, 1.18, 1); heroBalloon.add(hEnv);
  heroBalloon.add(at(new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.16, 8, 24), new THREE.MeshBasicMaterial({ color: 0xfacc15 })), 0, 5.4, 0)).rotation.x = Math.PI / 2;
  const burnerFlame = at(new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.4, 10), new THREE.MeshBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.35 })), 0, 2.0, 0); heroBalloon.add(burnerFlame);
  const burnerLight = at(new THREE.PointLight(0xff9f1c, 0.8, 14), 0, 2.3, 0); heroBalloon.add(burnerLight);
  worldGroup.add(at(heroBalloon, hbX, hbY, hbZ));

  const topY = H(0, -12.6);
  worldGroup.add(at(new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.34, 10, 24), new THREE.MeshBasicMaterial({ color: 0x1d4ed8 })), 0, topY + 2.6, -14.6));
  worldGroup.add(at(new THREE.Mesh(new THREE.CircleGeometry(1.2, 20), new THREE.MeshBasicMaterial({ color: 0xf8fafc })), 0, topY + 2.6, -14.52));
  worldGroup.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.7, 16), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })), 0, topY + 2.6, -14.46));
  worldGroup.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.32, 14), new THREE.MeshBasicMaterial({ color: 0x111827 })), 0, topY + 2.6, -14.4));
  ceremonyObjs.candles = [-2.2, 2.2].map(cx => { worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.9, 10), capM), cx, topY + 0.45, -13.8)); const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd166 })), cx, topY + 1.05, -13.8); fl.visible = false; worldGroup.add(fl); return fl; });

  const cat = at(createAnimal('cat'), -3.6, H(-3.6, 7.6), 7.6); worldGroup.add(cat);
  createBench(-3.2, H(-3.2, 1.4), 1.4, 0.4, 0x7c5338); createBench(4.6, H(4.6, -8.2), -8.2, -0.5, 0x7c5338);
  [[-12.2,10.2],[12.0,9.8],[-11.6,-10.2],[11.4,-10.4]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('olive', i + 71), x, H(x, z), z)));

  // 🗣️ 3명의 서로 다른 토픽 NPC 배치!
  createNPC({ shirt: 0xc25934, pants: 0x3d2b24, hair: 0x1c1714 }, spot, new THREE.Vector3(3.8, H(3.8, 3.8), 3.8), -0.8, 0);
  createNPC({ shirt: 0x8f2424, pants: 0x1f2937, hair: 0x1c1714, scarf: 0xf4c95d, apron: 0xe9c46a, coat: false }, spot, new THREE.Vector3(-4.6, H(-4.6, 4.8), 4.8), 0.85, 1);
  createNPC({ shirt: 0x264653, pants: 0x1e293b, hair: 0x3b2820, scarf: 0x2a9d8f }, spot, new THREE.Vector3(-3.8, topY, -11.4), 0.6, 2);

  let burnerIgnited = false;
  addSpotInteractable({ id:'m_tr', type:'mission', btn:'🔥 카파도키아 열기구 버너 점화하기 [E]', pos: new THREE.Vector3(hbX - 1.8, hbY, hbZ + 1.2), radius: 3.3, onMission: () => { burnerIgnited = true; burnerFlame.material.opacity = 0.98; burnerLight.intensity = 3.2; spawnConfettiBurst(hbX, hbY + 3.2, hbZ, 45); return '화르륵!! 황금 불꽃이 치솟으며 초대형 열기구가 새벽 하늘로 두둥실 떠올랐어요! (+100점)'; } });
  addSpotInteractable({ id:'w_tr', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🧿 악마의 눈 부적 걸고 2027 소원 [E]', pos: new THREE.Vector3(0, topY, -12.4), radius: 3.6 });

  PLACE_CROWD_CFG.tr = {
    benches: [{ x: -3.2, z: 1.4, rotY: 0.4 }, { x: 4.6, z: -8.2, rotY: -0.5 }],
    gazeTarget: new THREE.Vector3(4, 18, -40),
    spots: [{x:1.4,z:7.2},{x:5.2,z:7.8},{x:-1.8,z:3.8},{x:-5.8,z:-2.4},{x:1.4,z:-4.2},{x:-2.8,z:-8.4},{x:2.4,z:-10.8},{x:3.8,z:-12.0},{x:-8.4,z:1.2},{x:8.6,z:6.8},{x:0.4,z:-1.6},{x:-6.2,z:-7.6},{x:2.2,z:0.4},{x:-1.2,z:-10.4}]
  };

  PLACE_ANIMS.push((dt, t) => {
    balloons.forEach(b => { b.mesh.position.y = b.baseY + Math.sin(t * 0.9 + b.ph) * 1.1; });
    cat.position.y = H(-3.6, 7.6) + Math.abs(Math.sin(t * 3.5)) * 0.05;
    if (burnerIgnited) { heroBalloon.position.y = hbY + 1.4 + Math.sin(t * 1.6) * 0.45; burnerFlame.scale.set(1.2, 1.3 + Math.sin(t * 16) * 0.3, 1.2); }
  });
};

// =================================================
// 9. 🇯🇵 일본 후지산 오층탑 (새벽 촉촉한 여우비 · 젖은 참배 돌길 · 파문 · 오미쿠지 매대 · NPC 3명)
// =================================================
PLACE_HEIGHT.jp = (x, z) => 0.2 + _clamp((10.0 - z) / 23.0, 0, 1) * 2.6;
PLACE_BOUNDS.jp = (x, z) => x >= -7.8 && x <= 12.6 && z >= -15.0 && z <= 12.0;

PLACE_BUILDERS.jp = (spot) => {
  const H = PLACE_HEIGHT.jp;
  scene.fog = new THREE.FogExp2(0xc4b0bd, 0.0092);
  worldGroup.add(createSkyDome([[0,'#2d416b'],[0.42,'#7c8bb5'],[0.74,'#e3b5c4'],[0.92,'#f7dfcc'],[1,'#d4c5ca']]));
  worldGroup.add(new THREE.HemisphereLight(0xf5e8ee, 0x3b3540, 0.94));
  const sun = at(new THREE.DirectionalLight(0xffe0c4, 1.3), 22, 22, -20); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(22, 14, -84, 0xff8a65);
  createRainWeather(250, H); // 🌧️ 촉촉한 새벽 여우비 + 돌길 파문!

  playerPos.set(1.2, H(1.2, 10.2), 10.2); playerYaw = Math.PI; camYaw = 0; camDist = 7.0;

  // 비에 젖어 은은히 반사되는 거친 신사 참배 돌길 (wet: true!)
  const gGeo = new THREE.PlaneGeometry(24, 32, 16, 22); gGeo.rotateX(-Math.PI / 2);
  const pa = gGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const vx = pa.getX(i) + 2.4, vz = pa.getZ(i) - 1.4; pa.setX(i, vx); pa.setZ(i, vz); pa.setY(i, H(vx, vz) - 0.08); }
  gGeo.computeVertexNormals();
  const ground = new THREE.Mesh(gGeo, makeSurfaceMat('#9e958d','#857c74','#38332f',9,11,'cobble',{ wet:true })); ground.receiveShadow = true; worldGroup.add(ground);

  const lake = at(new THREE.Mesh(new THREE.PlaneGeometry(110, 120), new THREE.MeshStandardMaterial({ color: 0x3b82a6, roughness: 0.12, metalness: 0.5 })), -64, -0.05, -14); lake.rotation.x = -Math.PI / 2; worldGroup.add(lake);
  const boat = at(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 3.6), new THREE.MeshStandardMaterial({ color: 0x7c5338 })), -13.5, 0.1, 2.0); worldGroup.add(boat);

  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(36, 36, 24), new THREE.MeshStandardMaterial({ color: 0x3b4d70, roughness: 0.9 })), 0, 15, -68));
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(14.2, 14.2, 24), new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.7 })), 0, 26.2, -68));

  const redM = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.4 }), blkM = new THREE.MeshStandardMaterial({ color: 0x1e2024 });
  [6.4, 0.2, -6.0].forEach(tz => {
    const ty = H(1.2, tz);
    [-2.4, 2.4].forEach(ox => worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 4.8, 10), redM), 1.2 + ox, ty + 2.4, tz)));
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.44, 0.6), redM), 1.2, ty + 4.9, tz));
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 0.68), blkM), 1.2, ty + 5.2, tz));
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.28, 0.42), redM), 1.2, ty + 3.9, tz));
  });

  // 🎋 풍성한 오미쿠지 & 에마 매대 (운세 통 + 에마 나무패 더미 + 붉은 부적!)
  const omX = -4.6, omZ = -1.8, omY = H(omX, omZ), omBooth = new THREE.Group();
  omBooth.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.05, 1.8), makeSurfaceMat('#8c5a3c','#75492f','#3d2213',2,1,'wood')), 0, 0.52, 0));
  omBooth.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.32, 2.4), blkM), 0, 2.65, 0));
  omBooth.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.78), new THREE.MeshBasicMaterial({ map: makeSignTex('おみくじ 2027', 'NEW YEAR FORTUNE', '#7f1d1d', '#fde047') })), 0, 2.15, 0.92));
  const omBox = at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.62, 6), new THREE.MeshStandardMaterial({ color: 0xd4a359 })), 0, 1.38, 0.3); omBooth.add(omBox);
  [-1.1, -0.7, 0.7, 1.1].forEach((ex, i) => omBooth.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.22), new THREE.MeshStandardMaterial({ color: i < 2 ? 0xfde68a : 0xdc2626 })), ex, 1.12, 0.38)));
  omBooth.rotation.y = 0.55; worldGroup.add(at(omBooth, omX, omY, omZ));

  const topY = H(0, -13.0), pagoda = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const w = 3.2 - i * 0.35, y = i * 2.15;
    pagoda.add(at(new THREE.Mesh(new THREE.BoxGeometry(w, 1.4, w), redM), 0, y + 0.7, 0));
    pagoda.add(at(new THREE.Mesh(new THREE.BoxGeometry(w + 1.5, 0.38, w + 1.5), blkM), 0, y + 1.55, 0));
  }
  pagoda.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 3.2, 8), new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.8 })), 0, 12.2, 0));
  worldGroup.add(at(pagoda, -4.8, topY, -14.8));

  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.9, 0.25), new THREE.MeshStandardMaterial({ color: 0x8c5a3c })), 5.4, topY + 1.15, -14.2));
  for (let i = 0; i < 5; i++) worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.08), new THREE.MeshStandardMaterial({ color: 0xfde68a })), 4.2 + i * 0.6, topY + 1.4, -14.0));
  const bell = at(new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.8 })), 1.2, topY + 2.8, -14.2); worldGroup.add(bell);
  ceremonyObjs.bell = bell;

  const shiba = at(createAnimal('shiba'), 6.2, H(6.2, 2.2), 2.2); worldGroup.add(shiba);
  createBench(-5.8, H(-5.8, 5.2), 5.2, Math.PI / 2, 0x8c5a3c); createBench(7.4, H(7.4, -7.8), -7.8, -Math.PI / 2, 0x8c5a3c);
  [[-6.8,9.4],[9.8,9.2],[10.4,2.8],[10.2,-3.8],[-6.6,-8.6],[9.6,-12.2]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('sakura', i + 81), x, H(x, z), z)));

  // 🗣️ 3명의 서로 다른 토픽 NPC 배치!
  createNPC({ shirt: 0x1e2d4f, pants: 0xc93b4b, hair: 0x1c1714, scarf: 0xf9a8d4 }, spot, new THREE.Vector3(5.2, H(5.2, 6.8), 6.8), -0.8, 0);
  createNPC({ shirt: 0xf8fafc, pants: 0xd62828, hair: 0x261c18, apron: 0xd62828, coat: false }, spot, new THREE.Vector3(-3.0, H(-3.0, -0.6), -0.6), 0.75, 1);
  createNPC({ shirt: 0x475569, pants: 0x1e293b, hair: 0x3b2820, scarf: 0xfde68a }, spot, new THREE.Vector3(4.6, topY, -11.6), -0.65, 2);

  const fortunes = ['🎊 대길(大吉)! 2027년 모든 도전이 빛나는 성공으로 이어집니다!', '✨ 대길(大吉)! 뜻밖의 행운과 멋진 인연이 찾아올 거예요!', '🌸 길(吉)! 건강과 평안 속에서 소원이 차근차근 이루어집니다!'];
  let omShake = 0;
  addSpotInteractable({ id:'m_jp', type:'mission', btn:'🎋 신사 오미쿠지(2027 운세) 뽑기 [E]', pos: new THREE.Vector3(omX + 1.4, omY, omZ + 1.0), radius: 3.1, onMission: () => { omShake = 1.6; spawnConfettiBurst(omX, omY + 2.2, omZ, 45); return fortunes[Math.floor(Math.random() * fortunes.length)] + ' (+100점)'; } });
  addSpotInteractable({ id:'w_jp', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'👏 박수 짝짝! 에마 소원패 걸기 [E]', pos: new THREE.Vector3(1.2, topY, -12.8), radius: 3.6 });

  PLACE_CROWD_CFG.jp = {
    benches: [{ x: -5.8, z: 5.2, rotY: Math.PI / 2 }, { x: 7.4, z: -7.8, rotY: -Math.PI / 2 }],
    gazeTarget: new THREE.Vector3(0, 22, -66),
    spots: [{x:-1.8,z:8.2},{x:3.6,z:8.6},{x:-3.2,z:2.8},{x:4.4,z:3.2},{x:1.6,z:-2.4},{x:5.2,z:-3.2},{x:-2.4,z:-6.8},{x:3.8,z:-8.6},{x:-0.8,z:-11.4},{x:7.8,z:5.6},{x:-4.2,z:7.4},{x:1.2,z:4.4},{x:6.8,z:-11.4},{x:-1.4,z:-4.8}]
  };

  PLACE_ANIMS.push((dt, t) => {
    shiba.position.y = H(6.2, 2.2) + Math.abs(Math.sin(t * 4.2)) * 0.07;
    boat.position.y = 0.08 + Math.sin(t * 1.5) * 0.08;
    if (omShake > 0) { omShake -= dt; omBox.rotation.z = Math.sin(t * 28) * 0.45; } else omBox.rotation.z = 0;
  });
};

// =================================================
// 10. 🇮🇩 발리 천국의 문 (열대 스콜 · 거울 연못 빗방울 파문 · 꽃잎 매대 · NPC 3명)
// =================================================
PLACE_HEIGHT.id = (x, z) => (x >= 6.4 ? 0.1 : 0.2 + _clamp((6.0 - z) / 20.0, 0, 1) * 2.0);
PLACE_BOUNDS.id = (x, z) => x >= -11.4 && x <= 14.4 && z >= -15.2 && z <= 12.0;
PLACE_SWIM.id = (x, z) => x >= 7.6 && z >= -5.5 && z <= 11.5;

PLACE_BUILDERS.id = (spot) => {
  const H = PLACE_HEIGHT.id;
  scene.fog = new THREE.FogExp2(0xc49c90, 0.0078);
  worldGroup.add(createSkyDome([[0,'#2b3a67'],[0.36,'#8c5870'],[0.68,'#e69668'],[0.88,'#ffe3a3'],[1,'#4d9eb5']]));
  worldGroup.add(new THREE.HemisphereLight(0xffe8cc, 0x3b6e6c, 0.96));
  const sun = at(new THREE.DirectionalLight(0xffcb80, 1.38), 0, 16, -24); sun.castShadow = true; worldGroup.add(sun);
  createSunriseSun(0, 13, -78, 0xffd166);
  createRainWeather(230, H); // 🌦️ 지나가는 열대 스콜 + 거울 연못/모래 파문!

  playerPos.set(-1.0, H(-1.0, 9.8), 9.8); playerYaw = Math.PI; camYaw = 0; camDist = 7.0;

  const gGeo = new THREE.PlaneGeometry(21, 30, 18, 22); gGeo.rotateX(-Math.PI / 2);
  const pa = gGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const vx = pa.getX(i) - 2.6, vz = pa.getZ(i) - 1.5; pa.setX(i, vx); pa.setZ(i, vz); pa.setY(i, H(vx, vz) - 0.08); }
  gGeo.computeVertexNormals();
  const ground = new THREE.Mesh(gGeo, makeSurfaceMat('#e0c696','#ccb07e','#efe0be',9,11,'sand',{ wet:true })); ground.receiveShadow = true; worldGroup.add(ground);

  const sea = at(new THREE.Mesh(new THREE.PlaneGeometry(160, 150), new THREE.MeshStandardMaterial({ color: 0x10b9b1, roughness: 0.14, metalness: 0.35 })), 54, -0.06, -16); sea.rotation.x = -Math.PI / 2; worldGroup.add(sea);
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(24, 26, 14), new THREE.MeshStandardMaterial({ color: 0x3b5954 })), 0, 10, -66));

  const pY = H(-6.4, 7.6);
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.7, 8), new THREE.MeshStandardMaterial({ color: 0x6e442b })), -6.4, pY + 1.35, 7.6));
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.8, 12), new THREE.MeshStandardMaterial({ color: 0xf4a261 })), -6.4, pY + 2.85, 7.6));
  [[-5.2, 2.2],[4.2, 2.2],[-5.2, -6.4],[4.2, -6.4]].forEach(([lx, lz]) => {
    const ly = H(lx, lz);
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.8, 0.55), new THREE.MeshStandardMaterial({ color: 0x57534e })), lx, ly + 0.9, lz));
    worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 })), lx, ly + 2.0, lz));
  });

  // 🪷 꽃잎 등불(차낭 사리) 매대 + 거울 연못 + 또렷한 화산석 벽돌 천국의 문!
  const flY = H(-6.6, -5.8);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 1.3), makeSurfaceMat('#7c5338','#66432b','#382213',2,1,'wood')), -6.6, flY + 0.42, -5.8));
  [-7.4, -6.9, -6.3, -5.8].forEach((fx, i) => worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.14, 10), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xf472b6 : 0xfacc15 })), fx, flY + 0.92, -5.8)));

  const topY = H(0, -11.4);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.16, 6.4), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.06, metalness: 0.72 })), -0.8, topY + 0.04, -10.8));
  const gateM = makeSurfaceMat('#524b45','#3f3934','#1f1c19',2,2,'brick');
  [-4.0, 2.4].forEach(gx => { for (let k = 0; k < 5; k++) worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.2 - k * 0.28, 1.4, 1.8 - k * 0.2), gateM), gx + (gx < -0.8 ? k * 0.12 : -k * 0.12), topY + 0.75 + k * 1.35, -15.0)); });

  const lotusLanterns = [];
  for (let i = 0; i < 6; i++) {
    const lx = -3.6 + (i % 3) * 2.8, lz = -9.2 - Math.floor(i / 3) * 2.4, lt = new THREE.Group();
    lt.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.09, 10), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xf472b6 : 0xfbbf24 })), 0, 0.05, 0));
    const fl = at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 })), 0, 0.24, 0); fl.visible = false; lt.add(fl);
    worldGroup.add(at(lt, lx, topY + 0.14, lz)); lotusLanterns.push({ mesh: lt, fl, bx: lx, bz: lz, ph: i * 1.2 });
  }
  ceremonyObjs.candles = lotusLanterns.map(x => x.fl);

  createBench(-5.8, H(-5.8, -1.8), -1.8, Math.PI / 2, 0x7c5338); createBench(4.6, H(4.6, 7.6), 7.6, -0.7, 0x7c5338);
  [[-10.2,9.2],[-9.6,1.6],[-9.4,-6.8],[-8.6,-13.6],[6.4,9.8],[6.0,-6.6]].forEach(([x,z], i) => worldGroup.add(at(createDiverseTree('palm', i + 91), x, H(x, z), z)));

  // 🗣️ 3명의 서로 다른 토픽 NPC 배치!
  createNPC({ shirt: 0xf27457, pants: 0x2a9d8f, hair: 0x1c1714, coat: false }, spot, new THREE.Vector3(-4.8, H(-4.8, 6.2), 6.2), 0.9, 0);
  createNPC({ shirt: 0xec4899, pants: 0xfbbf24, hair: 0x1c1714, apron: 0xfef3c7, coat: false }, spot, new THREE.Vector3(-4.6, H(-4.6, -5.8), -5.8), 1.0, 1);
  createNPC({ shirt: 0x0ea5e9, pants: 0x1e293b, hair: 0x3b2820, coat: false }, spot, new THREE.Vector3(5.6, H(5.6, 4.6), 4.6), -1.1, 2);

  let lanternsFloating = false;
  addSpotInteractable({ id:'m_id', type:'mission', btn:'🪷 거울 연못 꽃잎 등불 띄우기 & 열대 수영 [E]', pos: new THREE.Vector3(4.6, H(4.6, -4.6), -4.6), radius: 3.3, onMission: () => { lanternsFloating = true; lotusLanterns.forEach(l => { l.fl.visible = true; }); spawnConfettiBurst(-0.8, topY + 1.8, -10.8, 45); return '거울 연못에 꽃잎 등불이 반짝이며 떠올랐어요! 오른쪽 열대 바다에서 수영도 즐겨보세요! (+100점)'; } });
  addSpotInteractable({ id:'w_id', type:'wish', markerCol:0xffe066, markerY:2.2, btn:'🪷 천국의 문 앞에서 2027 소원 빌기 [E]', pos: new THREE.Vector3(-0.8, topY, -13.4), radius: 3.6 });

  PLACE_CROWD_CFG.id = {
    benches: [{ x: -5.8, z: -1.8, rotY: Math.PI / 2 }, { x: 4.6, z: 7.6, rotY: -0.7 }],
    gazeTarget: new THREE.Vector3(0, 12, -50),
    spots: [{x:-1.8,z:6.8},{x:2.2,z:7.4},{x:-2.6,z:2.4},{x:2.4,z:1.2},{x:5.4,z:-1.4},{x:-3.2,z:-4.6},{x:2.6,z:-6.8},{x:-5.6,z:-10.6},{x:3.8,z:-10.8},{x:-0.6,z:-6.2},{x:1.4,z:4.2},{x:-6.8,z:2.2},{x:-4.4,z:-12.8},{x:2.8,z:4.8}]
  };

  PLACE_ANIMS.push((dt, t) => {
    if (lanternsFloating) lotusLanterns.forEach(l => { l.mesh.position.x = l.bx + Math.sin(t * 0.7 + l.ph) * 0.45; l.mesh.position.z = l.bz + Math.cos(t * 0.6 + l.ph) * 0.35; });
  });
};
