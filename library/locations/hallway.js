import * as THREE from './vendor/three.module.js';

// Hành lang tầng 2 dùng lại cho mọi tập. Chạy dọc trục x. Tường trong (z = -1.4) có cửa các lớp, phía ngoài (z = +1.4) mở ra sân.
export const HALL = { x0: -7, x1: 7, halfWidth: 1.4, height: 3.3, doors: [['11A1', -4.5], ['11A2', -.5], ['11A3', 3.5]] };

const loader = new THREE.TextureLoader();
async function tiles(rx, ry) {
  const [diff, nor] = await Promise.all(['./assets/dirty_tiles_diff.jpg', './assets/dirty_tiles_nor_gl.jpg'].map(u => loader.loadAsync(u)));
  diff.colorSpace = THREE.SRGBColorSpace;
  for (const t of [diff, nor]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; }
  return new THREE.MeshStandardMaterial({ color: '#b8b2a2', normalMap: nor, normalScale: new THREE.Vector2(.5, .5), roughness: .75 });
}
function sign(text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#1f4e8c'; g.fillRect(0, 0, 256, 96);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (text.length > 6) { const i = text.lastIndexOf(' ', Math.floor(text.length / 2) + 4); g.font = '700 30px Aptos, "Segoe UI", Arial'; g.fillText(text.slice(0, i), 128, 30, 244); g.fillText(text.slice(i + 1), 128, 66, 244); }
  else { g.font = '700 58px Aptos, "Segoe UI", Arial'; g.fillText(text, 128, 50); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: t });
}

// doors: [[tên, x]]. stairs: mở cầu thang đi xuống ở đầu x1. locks: gắn ổ khóa ngoài lên các cửa (trừ cửa tên bắt đầu bằng PHÒNG).
export async function makeHallway(scene, { offset = [60, 0, 0], doors = HALL.doors, stairs = false, locks = false, openingDoor } = {}) {
  const group = new THREE.Group();
  group.position.set(...offset);
  scene.add(group);
  const { x0, x1, halfWidth: hw, height: H } = HALL, L = x1 - x0, cx = (x0 + x1) / 2;
  const floorMat = await tiles(7, 1.5);
  const wall = new THREE.MeshStandardMaterial({ color: '#e8e2cf', roughness: .95 });
  const dado = new THREE.MeshStandardMaterial({ color: '#4d7a6a', roughness: .8 });
  const frame = new THREE.MeshStandardMaterial({ color: '#a9825a', roughness: .7 });
  const doorWood = new THREE.MeshStandardMaterial({ color: '#8a6038', roughness: .6 });
  const concrete = new THREE.MeshStandardMaterial({ color: '#cfc9b8', roughness: .9 });
  const box = (sx, sy, sz, mat, x, y, z, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; group.add(m); return m;
  };
  const gap = stairs ? 2.4 : 0;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(L - gap, hw * 2), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(cx - gap / 2, 0, 0); floor.receiveShadow = true; group.add(floor);
  box(L, .1, hw * 2 + .4, new THREE.MeshStandardMaterial({ color: '#ddd8c8' }), cx, H, 0, false);
  box(.2, H, hw * 2 + .4, wall, x0 - .1, H / 2, 0, false);
  box(.2, H, hw * 2 + .4, wall, x1 + .1, H / 2, 0, false);
  // Tường trong.
  const wallSpan = (from, to) => {
    box(to - from, H, .2, wall, (from + to) / 2, H / 2, -hw - .1, false);
    box(to - from, .9, .06, dado, (from + to) / 2, .45, -hw + .02, false);
  };
  if (openingDoor == null) wallSpan(x0, x1);
  else {
    wallSpan(x0, openingDoor - .55);
    wallSpan(openingDoor + .55, x1);
    box(1.1, H - 2.1, .2, wall, openingDoor, (H + 2.1) / 2, -hw - .1, false);
    box(1.4, .1, 1.25, floorMat, openingDoor, -.05, -hw - .56, false);
    box(1.4, 2.3, .12, wall, openingDoor, 1.15, -hw - 1.15, false);
  }
  const doorGlass = new THREE.MeshBasicMaterial({ color: '#9fb4c4' });
  let doorPivot;
  for (const [name, x] of doors) {
    const slab = box(1.1, 2.1, .08, doorWood, x, 1.05, -hw + .04);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(.7, .9), doorGlass);
    g.position.set(x, 1.5, -hw + .09); group.add(g);
    if (x === openingDoor) {
      doorPivot = new THREE.Group();
      doorPivot.position.set(x - .55, 0, -hw + .04);
      group.add(doorPivot);
      const handle = box(.10, .07, .04, frame, x + .40, .99, -hw + .105, false);
      group.updateMatrixWorld(true);
      for (const part of [slab, g, handle]) doorPivot.attach(part);
    }
    box(.1, 2.2, .1, frame, x - .6, 1.1, -hw + .05, false); box(.1, 2.2, .1, frame, x + .6, 1.1, -hw + .05, false); box(1.3, .1, .1, frame, x, 2.2, -hw + .05, false);
    const wideSign = name.length > 6;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(wideSign ? .78 : .5, wideSign ? .29 : .19), sign(name));
    plate.position.set(x + (wideSign ? 1.06 : .85), 2.0, -hw + .02); group.add(plate);
    if (locks && !name.startsWith('PHÒNG')) box(.1, .14, .05, new THREE.MeshStandardMaterial({ color: '#b9a14a', metalness: .6, roughness: .4 }), x + .35, 1.0, -hw + .12, true);
  }
  // Camera quả cầu trên trần với đèn đỏ.
  const dome = new THREE.Group(); dome.position.set(-1.2, H - .15, -hw + .5); group.add(dome);
  const dm = new THREE.Mesh(new THREE.SphereGeometry(.14, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#202428' })); dm.rotation.x = Math.PI; dome.add(dm);
  const led = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 8), new THREE.MeshBasicMaterial({ color: '#ff2a1a' })); led.position.set(0, -.1, .08); dome.add(led);
  if (stairs) {
    // Cầu thang xuống ở đầu x1: 8 bậc, mỗi bậc .28 m.
    const stepMat = new THREE.MeshStandardMaterial({ color: '#bdb6a0', roughness: .9 });
    for (let i = 0; i < 8; i++) box(.3, 3, hw * 2, stepMat, x1 - gap + (i + .5) * (gap / 8), -(i + 1) * .28 - 1.5, 0);
  }
  // Lan can phía sân và các cột.
  box(L, .95, .12, concrete, cx, .475, hw);
  box(L, .06, .2, frame, cx, .98, hw, false);
  for (let x = x0 + .5; x <= x1; x += 3.5) box(.3, H, .3, concrete, x, H / 2, hw);
  // Bầu trời và sân trường phía ngoài.
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(L + 8, 8), new THREE.MeshBasicMaterial({ color: '#cfe4f2' }));
  sky.position.set(cx, 3, hw + 4); sky.rotation.y = Math.PI; group.add(sky);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(L + 8, 8), new THREE.MeshStandardMaterial({ color: '#a8a28f' }));
  yard.rotation.x = -Math.PI / 2; yard.position.set(cx, -2.6, hw + 4); group.add(yard);
  // Đèn trần.
  const tube = new THREE.MeshBasicMaterial({ color: '#f4fbff' });
  for (let x = x0 + 1.5; x < x1; x += 3.5) box(1.2, .05, .2, tube, x, H - .06, 0, false);
  group.add(new THREE.HemisphereLight('#f2f6ff', '#a79f8e', 2.4));
  const key = new THREE.DirectionalLight('#ffffff', 1.4);
  key.position.set(-3, 6, 4); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 5, bottom: -5, near: .5, far: 16 });
  key.shadow.bias = -.0005;
  group.add(key, key.target);
  return { group, dome, doorPivot, stairTop: x1 - gap, stairDrop: .28 * 8 };
}
