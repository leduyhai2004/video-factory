import * as THREE from './vendor/three.module.js';

// Lớp 11A2 dùng lại cho mọi tập. Hệ trục: bảng ở z = -4.6, cửa lớp ở tường sau (z = +4.0), cửa sổ ở tường trái (x = -4.4).
// Học sinh quay mặt về -z. Bên trái của học sinh là -x (phía cửa sổ).
export const ROOM = { w: 8.8, front: -4.6, back: 4.0, height: 3.3, doorX: 0, deskCols: [-3.0, -1.0, 1.0, 3.0], deskRows: [-1.8, -.2, 1.4], deskTop: .6, seatY: .34 };
// Vị trí ngồi: col 0..3, side -1 (trái) hoặc 1 (phải), row 0..2 (0 là hàng đầu).
export const seat = (col, side, row) => ({ x: ROOM.deskCols[col] + side * .3, z: ROOM.deskRows[row] + .5 });

const loader = new THREE.TextureLoader();
async function map(id, rx, ry, tint, normal = .35) {
  const [diff, nor] = await Promise.all([`./assets/${id}_diff.jpg`, `./assets/${id}_nor_gl.jpg`].map(u => loader.loadAsync(u)));
  diff.colorSpace = THREE.SRGBColorSpace;
  for (const t of [diff, nor]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; }
  return new THREE.MeshStandardMaterial(tint ? { color: tint, normalMap: nor, normalScale: new THREE.Vector2(normal, normal), roughness: .95 } : { map: diff, normalMap: nor, roughness: .9 });
}

export function boardTexture(lines) {
  const c = document.createElement('canvas');
  c.width = 1536; c.height = 576;
  const g = c.getContext('2d');
  g.fillStyle = '#2f4f3f'; g.fillRect(0, 0, c.width, c.height);
  const grad = g.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, 'rgba(255,255,255,.10)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#f4f1e6'; g.textBaseline = 'middle';
  lines.forEach(([text, y, size, x = 70]) => { g.font = `${size >= 100 ? 700 : 600} ${size}px Aptos, "Segoe UI", Arial`; g.fillText(text, x, y); });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// omitChairs: danh sách 'col,side,row' của ghế bỏ trống (ví dụ chỗ ngồi của nhân vật POV).
export async function makeClassroom(scene, { offset = [0, 0, 0], omitChairs = [] } = {}) {
  const [floorMat, wallMat] = await Promise.all([map('dark_planks', 5, 4, null), map('yellow_plaster_02', 3, 1.4, '#efe2c2')]);
  const group = new THREE.Group();
  group.position.set(...offset);
  scene.add(group);
  const { w, front, back, height: H } = ROOM, hw = w / 2, depth = back - front, cz = (back + front) / 2;
  const std2 = c => new THREE.MeshStandardMaterial({ color: c, roughness: .6 });
  const frame = new THREE.MeshStandardMaterial({ color: '#6b4a2b', roughness: .7 });
  const wood = new THREE.MeshStandardMaterial({ color: '#b98a54', roughness: .6 });
  const doorWood = new THREE.MeshStandardMaterial({ color: '#8a6038', roughness: .6 });
  const box = (sx, sy, sz, mat, x, y, z, cast = true, parent = group) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(x, y, z);
    m.castShadow = cast; m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const plane = (pw, ph, mat, x, y, z, ry = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true;
    group.add(m);
    return m;
  };
  plane(w, depth, floorMat, 0, 0, cz, 0, -Math.PI / 2);
  plane(w, depth, new THREE.MeshStandardMaterial({ color: '#e7e1d1' }), 0, H, cz, 0, Math.PI / 2);
  plane(w, H, wallMat, 0, H / 2, front, 0);
  // Tường trái có cửa sổ (đặc, khoét bằng các tấm ghép).
  const winZ = [-2.8, -.4, 2.0], winW = 1.5, winY0 = 1.0, winY1 = 2.5;
  box(.2, winY0, depth, wallMat, -hw, winY0 / 2, cz, false);
  box(.2, H - winY1, depth, wallMat, -hw, (H + winY1) / 2, cz, false);
  let z0 = front;
  for (const z of winZ) { box(.2, winY1 - winY0, z - winW / 2 - z0, wallMat, -hw, (winY0 + winY1) / 2, (z0 + z - winW / 2) / 2, false); z0 = z + winW / 2; }
  box(.2, winY1 - winY0, back - z0, wallMat, -hw, (winY0 + winY1) / 2, (z0 + back) / 2, false);
  const glass = new THREE.MeshBasicMaterial({ color: '#dff0ff' });
  const panes = winZ.map(z => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(winW, winY1 - winY0), glass);
    p.position.set(-hw - .02, (winY0 + winY1) / 2, z); p.rotation.y = Math.PI / 2;
    group.add(p);
    box(.06, winY1 - winY0, .05, frame, -hw + .05, (winY0 + winY1) / 2, z, false);
    box(.06, .05, winW, frame, -hw + .05, (winY0 + winY1) / 2, z, false);
    return p;
  });
  // (Tường phải có cửa sau, xem bên dưới.)
  // Ban công hẹp ngoài cửa sổ.
  const balcony = new THREE.Group(); group.add(balcony);
  box(1.3, .15, 12, std2('#b5ad98'), -hw - .65, -.075, -2, true, balcony);
  box(.1, .95, 12, std2('#a79f88'), -hw - 1.25, .475, -2, true, balcony);
  // Tường phải kín. Cửa lớp nằm ở tường sau (z = +4.0), đối diện lối đi giữa hai dãy bàn.
  // Cửa sau ở tường phải (z = +2.4).
  const rz = 2.4, rw = 1.0, rh = 2.1;
  box(.2, H, rz - rw / 2 - front, wallMat, hw, H / 2, (front + rz - rw / 2) / 2, false);
  box(.2, H, back - (rz + rw / 2), wallMat, hw, H / 2, (back + rz + rw / 2) / 2, false);
  box(.2, H - rh, rw, wallMat, hw, (H + rh) / 2, rz, false);
  const rearDoor = new THREE.Group(); rearDoor.position.set(hw - .08, 0, rz); group.add(rearDoor);
  box(.05, .9, rw, doorWood, 0, .45, 0, true, rearDoor); box(.05, 1.2, rw, doorWood, 0, 1.5, 0, true, rearDoor);
  box(.02, .08, .14, frame, -.04, 1.0, rw / 2 - .1, false, rearDoor);
  const dx = ROOM.doorX, dw = 1.0, dh = 2.1;
  box(dx - dw / 2 + hw, H, .2, wallMat, (dx - dw / 2 - hw) / 2, H / 2, back + .1, false);
  box(hw - (dx + dw / 2), H, .2, wallMat, (hw + dx + dw / 2) / 2, H / 2, back + .1, false);
  box(dw, H - dh, .2, wallMat, dx, (H + dh) / 2, back + .1, false);
  box(dw + .12, .06, .3, frame, dx, dh, back + .02, false);
  box(.06, dh, .3, frame, dx - dw / 2 - .03, dh / 2, back + .02, false);
  box(.06, dh, .3, frame, dx + dw / 2 + .03, dh / 2, back + .02, false);
  const doorGroup = new THREE.Group();
  doorGroup.position.set(dx, 0, back + .08);
  group.add(doorGroup);
  box(dw, .9, .05, doorWood, 0, .45, 0, true, doorGroup);
  box(dw, .15, .05, doorWood, 0, 2.025, 0, true, doorGroup);
  for (const s of [-1, 1]) box(.12, 1.05, .05, doorWood, s * (dw / 2 - .06), 1.425, 0, true, doorGroup);
  // Ô kính mờ trên cánh cửa, ánh sáng hành lang hắt qua.
  const doorGlassMat = new THREE.MeshBasicMaterial({ color: '#c9deef', transparent: true, opacity: .55 });
  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(dw - .24, .95), doorGlassMat);
  doorGlass.position.set(0, 1.45, -.03); doorGlass.rotation.y = Math.PI;
  doorGroup.add(doorGlass);
  box(.14, .08, .02, frame, dw / 2 - .1, .95, -.04, false, doorGroup); // tay nắm
  // Phía sau cửa: nền sáng của hành lang để lộ bóng người.
  const corridorLight = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color: '#dcecf7' }));
  corridorLight.position.set(dx, 1.6, back + 1.6); corridorLight.rotation.y = Math.PI;
  group.add(corridorLight);

  // Bảng và bục giảng.
  const boardMat = new THREE.MeshStandardMaterial({ map: boardTexture([['', 0, 10]]), roughness: .9 });
  box(3.9, 1.45, .06, frame, 0, 1.7, front + .04, false);
  const board = plane(3.7, 1.24, boardMat, 0, 1.7, front + .075);
  box(3.7, .05, .1, frame, 0, 1.0, front + .1, false);
  box(1.3, .08, .6, wood, 2.8, .75, front + .6);
  box(.5, 1.6, .4, wood, hw - .4, .8, front + .5);
  box(.5, 1.6, .4, wood, -hw + .4, .8, back - .4);
  // Loa phát thanh trên góc tường trước.
  const speaker = new THREE.Group(); speaker.position.set(-3.8, 2.7, front + .2); group.add(speaker);
  box(.5, .35, .25, std2('#f1f1ec'), 0, 0, 0, true, speaker);
  const grille = new THREE.Mesh(new THREE.CircleGeometry(.13, 20), new THREE.MeshBasicMaterial({ color: '#8d8d88' })); grille.position.set(0, 0, .13); speaker.add(grille);
  // Đèn huỳnh quang.
  const tube = new THREE.MeshBasicMaterial({ color: '#f8fbff' });
  for (const z of [-3, -.5, 2]) for (const x of [-2, 2]) box(1.4, .06, .18, tube, x, H - .05, z, false);

  // Bàn ghế.
  const desk = (x, z, parent = group) => {
    box(1.1, .04, .5, wood, x, ROOM.deskTop, z, true, parent);
    for (const dx of [-.5, .5]) for (const dz2 of [-.2, .2]) box(.04, ROOM.deskTop, .04, frame, x + dx, ROOM.deskTop / 2, z + dz2, true, parent);
  };
  const chair = (x, z, parent = group) => {
    box(.38, .04, .38, wood, x, ROOM.seatY, z, true, parent);
    box(.38, .32, .04, wood, x, ROOM.seatY + .2, z + .2, true, parent);
    for (const dx of [-.16, .16]) for (const dz2 of [-.16, .16]) box(.03, ROOM.seatY, .03, frame, x + dx, ROOM.seatY / 2, z + dz2, true, parent);
  };
  ROOM.deskRows.forEach((row, ri) => ROOM.deskCols.forEach((col, ci) => {
    desk(col, row);
    for (const side of [-1, 1]) if (!omitChairs.includes(`${ci},${side},${ri}`)) chair(col + side * .3, row + .5);
  }));

  // Ánh sáng theo thời điểm: 'day' nắng qua cửa sổ, 'dark' đèn tắt, chỉ ánh lạnh hắt qua kính cửa.
  const day = new THREE.Group(), dark = new THREE.Group();
  day.add(new THREE.HemisphereLight('#fff3de', '#8c7a63', 1.2));
  const sun = new THREE.DirectionalLight('#fff0d2', 2.8);
  sun.position.set(-7, 5, 1.5); sun.target.position.set(0, 0, -.5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: .5, far: 18 });
  sun.shadow.bias = -.0004; sun.shadow.radius = 4;
  day.add(sun, sun.target);
  dark.add(new THREE.HemisphereLight('#5d7fb0', '#46587a', 2.0));
  const spot = new THREE.SpotLight('#bcdcf5', 900, 18, .62, .6, 1.4);
  spot.position.set(dx, 1.6, back - .4); spot.target.position.set(dx, .2, -2);
  spot.castShadow = true; spot.shadow.mapSize.set(1536, 1536); spot.shadow.bias = -.0006;
  dark.add(spot, spot.target);
  group.add(day, dark);

  const mood = m => {
    day.visible = m === 'day'; dark.visible = m === 'dark';
    glass.color.set(m === 'day' ? '#dff0ff' : '#0c1424');
    tube.color.set(m === 'day' ? '#f8fbff' : '#1a2230');
    corridorLight.visible = m === 'dark';
  };
  mood('day');
  return { group, mood, board, boardMat, panes, doorGlass, speaker, rearDoor, balcony, desk, chair, wood, frame, box };
}
