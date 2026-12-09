import * as THREE from './vendor/three.module.js';

// Sân trường chữ U dùng lại cho mọi tập. Hệ trục cục bộ: cổng ở z = +14, dãy A bên x = +9, dãy B bên x = -9,
// cầu nối tầng 2 ở z = -8 nối hai dãy. Tầng 2 cao y = 4. Lớp 11A2 nằm ở tầng 2 dãy A.
export const EXT = { gateZ: 14, faceA: 9, faceB: -9, bridgeZ: -8, floorH: 4, blockLen: [-12, 12], gateHalf: 3.6 };

function facadeTexture(flip) {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 768;
  const g = c.getContext('2d');
  g.fillStyle = '#efe0b4'; g.fillRect(0, 0, c.width, c.height);
  for (let f = 0; f < 3; f++) {
    const y0 = c.height - (f + 1) * 256;
    g.fillStyle = '#d9c88f'; g.fillRect(0, y0, c.width, 14);           // gờ sàn
    g.fillStyle = '#9a8f6a'; g.fillRect(0, y0 + 150, c.width, 100);      // lan can hành lang
    g.fillStyle = '#c9bd8f'; for (let x = 0; x < c.width; x += 24) g.fillRect(x, y0 + 156, 8, 92);
    for (let i = 0; i < 10; i++) {
      const x = 90 + i * 196;
      g.fillStyle = '#5b3d25'; g.fillRect(x - 8, y0 + 28, 136, 130);
      g.fillStyle = '#9ec7e6'; g.fillRect(x, y0 + 36, 120, 114);
      g.fillStyle = '#5b3d25'; g.fillRect(x + 58, y0 + 36, 4, 114); g.fillRect(x, y0 + 90, 120, 4);
    }
  }
  g.fillStyle = '#c0b27c'; g.fillRect(0, 0, c.width, 22);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (flip) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; }
  return t;
}
function flagTexture() {
  const c = document.createElement('canvas'); c.width = 192; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#d4202a'; g.fillRect(0, 0, 192, 128);
  g.fillStyle = '#ffd83a'; g.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 14 : 36, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(96 + Math.cos(a) * r, 64 + Math.sin(a) * r); }
  g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function makeExterior(scene, { offset = [0, 0, 0] } = {}) {
  const group = new THREE.Group();
  group.position.set(...offset);
  scene.add(group);
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...extra });
  const box = (sx, sy, sz, mat, x, y, z, parent = group, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
  };
  const cyl = (r, h, mat, x, y, z, parent = group) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 14), mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
  };
  // Mặt đất: sân lát, bãi cỏ giữa.
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), std('#b8b199'));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; group.add(ground);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(10, 14), std('#6fa150'));
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, .02, 2); lawn.receiveShadow = true; group.add(lawn);
  for (const x of [-9, 9]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2, 30), std('#cfc8ad')); p.rotation.x = -Math.PI / 2; p.position.set(x * .78, .015, 0); group.add(p); }

  // Hai dãy nhà: mặt hướng sân có họa tiết cửa sổ.
  const [z0, z1] = EXT.blockLen, len = z1 - z0, H = EXT.floorH * 3, plain = std('#e8d9ab'), roof = std('#8a5a3c');
  const blockA = new THREE.Group(), blockB = new THREE.Group(), facadeA = new THREE.Group();
  group.add(blockA, blockB, facadeA);
  const mkBlock = (parent, sign) => {
    const faces = sign > 0 ? [plain, new THREE.MeshStandardMaterial({ map: facadeTexture(false), roughness: .9 })] : [new THREE.MeshStandardMaterial({ map: facadeTexture(true), roughness: .9 }), plain];
    const m = new THREE.Mesh(new THREE.BoxGeometry(7, H, len), [faces[0], faces[1], plain, plain, plain, plain]);
    m.position.set(sign * (9 + 3.5), H / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; parent.add(m);
    box(8.4, .6, len + 1.2, roof, sign * (9 + 3.2), H + .3, (z0 + z1) / 2, parent);
  };
  mkBlock(blockA, 1); mkBlock(blockB, -1);
  // Lớp vỏ mặt tiền mỏng của dãy A khi nhìn từ ban công (dãy A đầy đủ bị ẩn vì trùng với lớp học).
  const fa = new THREE.Mesh(new THREE.PlaneGeometry(len, H), new THREE.MeshStandardMaterial({ map: facadeTexture(false), roughness: .9 }));
  fa.rotation.y = -Math.PI / 2; fa.position.set(9, H / 2, (z0 + z1) / 2); fa.receiveShadow = true; facadeA.add(fa);
  fa.material.map.wrapS = THREE.RepeatWrapping; fa.material.map.repeat.x = -1;

  // Ban công tầng 2 dọc mặt tiền dãy A (chỉ hiện ở chế độ 'facade').
  const balconyA = new THREE.Group(); group.add(balconyA);
  box(1.2, .15, 22, std('#b5ad98'), 8.4, EXT.floorH - .075, 2, balconyA);
  box(.1, .95, 22, std('#a79f88'), 7.85, EXT.floorH + .475, 2, balconyA);
  // Cầu nối tầng 2.
  const bridge = new THREE.Group(); group.add(bridge);
  const bz = EXT.bridgeZ, by = EXT.floorH;
  box(18, .4, 2.6, std('#b5ad98'), 0, by - .2, bz, bridge);
  for (const s of [-1, 1]) { box(18, 1, .12, std('#a79f88'), 0, by + .5, bz + s * 1.25, bridge); }
  box(18, .3, 3, roof, 0, by + 3.6, bz, bridge);
  for (const x of [-8, -4, 0, 4, 8]) for (const s of [-1, 1]) box(.25, 3.4, .25, std('#cfc6a6'), x, by + 1.8, bz + s * 1.25, bridge);
  for (const x of [-6, 0, 6]) box(.8, by, .8, std('#cfc6a6'), x, by / 2, bz, bridge);

  // Cổng và tường rào.
  const wallMat = std('#d9d2bb'), barMat = std('#2c2f38');
  const gz = EXT.gateZ, gh = EXT.gateHalf;
  for (const s of [-1, 1]) {
    box(14 - 0, .9, .4, wallMat, s * (gh + 7), .45, gz);
    for (let x = gh + .3; x < 14 + gh; x += .5) box(.07, 1.2, .07, barMat, s * x, 1.5, gz);
    box(.5, 2.6, .5, wallMat, s * (gh + .1), 1.3, gz);
  }
  const makeLeaf = side => {
    const pivot = new THREE.Group(); pivot.position.set(side * gh, 0, gz); group.add(pivot);
    box(gh, .1, .1, barMat, -side * gh / 2, 2.0, 0, pivot); box(gh, .1, .1, barMat, -side * gh / 2, .4, 0, pivot);
    for (let i = 0; i < 9; i++) box(.07, 1.8, .07, barMat, -side * (i + .5) * gh / 9, 1.2, 0, pivot);
    return pivot;
  };
  const gateL = makeLeaf(-1), gateR = makeLeaf(1);
  const booth = new THREE.Group(); booth.position.set(6.2, 0, gz - 1.6); group.add(booth);
  box(2.2, 2.4, 2.0, std('#c9b98a'), 0, 1.2, 0, booth); box(2.6, .2, 2.4, roof, 0, 2.5, 0, booth);
  box(.02, .9, 1.2, new THREE.MeshBasicMaterial({ color: '#9ec7e6' }), -1.11, 1.5, 0, booth, false);

  // Cột cờ.
  const poleBase = std('#c9c2a8');
  box(1.2, .4, 1.2, poleBase, 0, .2, 0); cyl(.08, 9, std('#d7d7d7'), 0, 4.7, 0);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.45), new THREE.MeshBasicMaterial({ map: flagTexture(), side: THREE.DoubleSide }));
  flag.position.set(1.2, 8, 0); group.add(flag);

  // Cây phượng.
  const trunk = std('#6b4a2b'), leaf = std('#4f9d3f'), bloom = new THREE.MeshBasicMaterial({ color: '#e5392b' });
  const tree = (x, z, s = 1) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); group.add(t);
    cyl(.28, 3, trunk, 0, 1.5, 0, t);
    for (const [dx, dy, dz, r] of [[0, 4.2, 0, 2.2], [1.4, 3.6, .5, 1.6], [-1.3, 3.8, -.4, 1.7], [.2, 5.4, .3, 1.4]]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), leaf); m.position.set(dx, dy, dz); m.castShadow = true; t.add(m);
    }
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.17, 6, 6), bloom); const a = i * 2.4; m.position.set(Math.cos(a) * 2, 4 + Math.sin(i * 1.7) * 1.2, Math.sin(a) * 2); t.add(m); }
    return t;
  };
  const windowTrees = [];
  for (const z of [-5, 1, 7]) { windowTrees.push(tree(4.6, z)); tree(-4.6, z + 1.5, 1.1); }

  // Xe tải đen.
  const truck = new THREE.Group(); group.add(truck);
  const black = std('#15161a', { roughness: .6 }), tire = std('#0a0a0a');
  box(2.4, 2.7, 5.8, black, 0, 2.0, 2.6, truck); box(2.3, 2.1, 2.0, black, 0, 1.6, -1.2, truck);
  box(2.0, .8, .05, new THREE.MeshBasicMaterial({ color: '#2a3a4a' }), 0, 2.0, -2.22, truck, false);
  for (const s of [-1, 1]) {
    cyl(.5, .35, tire, s * 1.2, .5, -1.2, truck).rotation.z = Math.PI / 2; cyl(.5, .35, tire, s * 1.2, .5, 3.6, truck).rotation.z = Math.PI / 2;
    box(.3, .25, .08, new THREE.MeshBasicMaterial({ color: '#fff3c4' }), s * .8, 1.0, -2.2, truck, false);
  }
  box(.12, 2.4, 2.3, black, 0, 2.0, 5.55, truck);
  truck.visible = false;
  // Ánh sáng ngày.
  group.add(new THREE.HemisphereLight('#fff6e0', '#8a8a70', 1.5));
  const sun = new THREE.DirectionalLight('#fff0d2', 2.6);
  sun.position.set(-18, 28, 20); sun.target.position.set(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 90 });
  sun.shadow.bias = -.0005;
  group.add(sun, sun.target);

  const setBlockA = mode => { blockA.visible = mode === 'full'; facadeA.visible = mode === 'facade'; balconyA.visible = mode === 'facade'; };
  setBlockA('full');
  return { group, gateL, gateR, truck, blockA, blockB, bridge, setBlockA, flag, windowTrees };
}
