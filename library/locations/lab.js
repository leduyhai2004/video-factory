import * as THREE from './vendor/three.module.js';

// Phòng thí nghiệm Hóa học dùng lại cho mọi tập. Cửa ở tường z = +3.6 (kính mờ), tủ đựng hóa chất ở góc xa (x = -3.2, z = -3.2).
export const LAB = { w: 8, d: 7.2, h: 3.4, benchTop: .92, benchXs: [-2.2, 1.0], benchZs: [-1.8, .6] };

export function makeLab(scene, { offset = [0, 0, 0] } = {}) {
  const group = new THREE.Group(); group.position.set(...offset); scene.add(group);
  const std = (c, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...e });
  const box = (sx, sy, sz, mat, x, y, z, parent = group, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
  };
  const { w, d, h } = LAB, hw = w / 2, hd = d / 2;
  box(w, .1, d, std('#8d9a98'), 0, -.05, 0, group, false); box(w, .1, d, std('#dcdcd0'), 0, h, 0, group, false);
  const wall = std('#cfd9d2');
  box(w, h, .2, wall, 0, h / 2, -hd, group, false); box(.2, h, d, wall, -hw, h / 2, 0, group, false); box(.2, h, d, wall, hw, h / 2, 0, group, false);
  const dx = 0, dw = 1.0, dh = 2.1;
  box(hw + dx - dw / 2, h, .2, wall, (-hw + dx - dw / 2) / 2, h / 2, hd, group, false);
  box(hw - dx - dw / 2, h, .2, wall, (hw + dx + dw / 2) / 2, h / 2, hd, group, false);
  box(dw, h - dh, .2, wall, dx, (h + dh) / 2, hd, group, false);
  // Cánh cửa với ô kính mờ.
  const door = new THREE.Group(); door.position.set(dx, 0, hd - .08); group.add(door);
  const doorWood = std('#8a6038');
  box(dw, .9, .05, doorWood, 0, .45, 0, door); box(dw, .15, .05, doorWood, 0, 2.025, 0, door);
  for (const s of [-1, 1]) box(.12, 1.05, .05, doorWood, s * (dw / 2 - .06), 1.425, 0, door);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(dw - .24, .95), new THREE.MeshBasicMaterial({ color: '#c9deef', transparent: true, opacity: .6 }));
  pane.position.set(0, 1.45, -.03); pane.rotation.y = Math.PI; door.add(pane);
  const light = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color: '#dcecf7' }));
  light.position.set(dx, 1.6, hd + 1.6); light.rotation.y = Math.PI; group.add(light);
  // Bàn đá đen, vòi nước, ghế đẩu.
  const stone = std('#1d1f24', { roughness: .4 }), steel = std('#b9bfc4', { metalness: .6, roughness: .35 });
  for (const x of LAB.benchXs) for (const z of LAB.benchZs) {
    box(2.6, .08, 1.0, stone, x, LAB.benchTop, z); box(2.4, LAB.benchTop - .08, .8, std('#3a3328'), x, (LAB.benchTop - .08) / 2, z);
    const tap = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .3, 8), steel); tap.position.set(x + .9, LAB.benchTop + .16, z); group.add(tap);
    for (const s of [-.6, .1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .5, 12), std('#7a5230')); st.position.set(x + s, .25, z + .85); st.castShadow = true; group.add(st); }
  }
  // Kệ hóa chất sát tường trái và tường sau.
  const bottle = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: .3, transparent: true, opacity: .85 });
  const colors = ['#46b36a', '#e0a63a', '#4a8fd6', '#c94b4b', '#9a6bd1'];
  for (const [sx, sz, ry] of [[-hw + .35, 0, 0], [0, -hd + .35, Math.PI / 2]]) {
    const shelf = new THREE.Group(); shelf.position.set(sx, 0, sz); shelf.rotation.y = ry; group.add(shelf);
    box(.5, 2.4, 5.6, std('#7a5230'), 0, 1.2, 0, shelf);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, .22, 8), bottle(colors[(r + i) % 5])); b.position.set(.28, .55 + r * .55, -2.5 + i * .45); shelf.add(b);
    }
  }
  // Tủ đựng hóa chất có cửa hé mở, trong tối có người nấp.
  const cab = new THREE.Group(); cab.position.set(-3.2, 0, -hd + .5); group.add(cab);
  box(1.2, 2.1, .6, std('#6b6b6b'), 0, 1.05, 0, cab);
  box(1.0, 1.9, .05, std('#101216'), 0, 1.05, .28, cab, false);          // bên trong tối
  const cabDoor = new THREE.Group(); cabDoor.position.set(-.6, 0, .32); cab.add(cabDoor);
  box(.58, 1.95, .04, std('#8a8a8a'), .29, 1.05, 0, cabDoor).castShadow = true;
  cabDoor.rotation.y = -.35;
  const eyes = new THREE.Group(); eyes.position.set(0, 1.55, .3); cab.add(eyes);
  const white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), blackM = new THREE.MeshBasicMaterial({ color: '#111111' });
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(.055, 14, 10), white); e.scale.set(1, 1.2, .4); e.position.set(s * .1, 0, 0);
    const p = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), blackM); p.position.set(s * .1, 0, .02); eyes.add(e, p);
  }
  const finger = new THREE.Mesh(new THREE.CapsuleGeometry(.022, .1, 4, 8), std('#e2b894')); finger.position.set(0, 1.38, .31); cab.add(finger);
  eyes.visible = finger.visible = false;
  // Ánh sáng tối, ánh lạnh hắt qua kính cửa.
  const hemi = new THREE.HemisphereLight('#5d7fb0', '#46587a', 1.7);
  const spot = new THREE.SpotLight('#bcdcf5', 800, 16, .62, .6, 1.4);
  spot.position.set(dx, 1.6, hd - .4); spot.target.position.set(0, .2, -1.5); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0006;
  group.add(hemi, spot, spot.target);
  return { group, door, pane, cab, cabDoor, eyes, finger, light };
}
