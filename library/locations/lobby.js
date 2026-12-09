import * as THREE from './vendor/three.module.js';

// Sảnh tầng 1 dùng lại cho mọi tập. Hai cầu thang ở hai đầu (x = ±5.6), cửa chính ở z = +4.5.
export const LOBBY = { w: 14, d: 9, h: 4, stairsX: 5.6, spots: [[-1.8, -.8], [-.6, .2], [.7, -.4], [1.9, .5], [-1.2, 1.3], [.1, 1.6], [1.4, -1.5], [-2.2, .6]] };

export function makeLobby(scene, { offset = [0, 0, 0] } = {}) {
  const group = new THREE.Group(); group.position.set(...offset); scene.add(group);
  const std = (c, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...e });
  const box = (sx, sy, sz, mat, x, y, z, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; group.add(m); return m;
  };
  const { w, d, h } = LOBBY;
  box(w, .1, d, std('#cfc9b6'), 0, -.05, 0, false);
  box(w, .1, d, std('#e7e1d1'), 0, h, 0, false);
  const wall = std('#e8dfc2');
  box(w, h, .2, wall, 0, h / 2, -d / 2, false); box(w, h, .2, wall, 0, h / 2, d / 2, false);
  box(.2, h, d, wall, -w / 2, h / 2, 0, false); box(.2, h, d, wall, w / 2, h / 2, 0, false);
  box(w, .9, .06, std('#4d7a6a'), 0, .45, -d / 2 + .1, false);
  for (const x of [-3.5, 3.5]) for (const z of [-2.5, 2.5]) box(.6, h, .6, std('#d6cfb7'), x, h / 2, z);
  // Cửa kính chính.
  const glass = new THREE.MeshBasicMaterial({ color: '#cfe6f5' });
  box(3.4, 2.6, .1, std('#5b3d25'), 0, 1.3, d / 2 - .05); box(3.1, 2.3, .06, glass, 0, 1.3, d / 2 - .1, false);
  // Hai cầu thang lên tầng 2.
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) box(2.2, .17 * (i + 1), .35, std('#bdb6a0'), s * LOBBY.stairsX, .085 * (i + 1), -d / 2 + .5 + i * .35);
  for (const s of [-1, 1]) box(.12, 1, 4.4, std('#2c2f38'), s * LOBBY.stairsX + 1.2, .9, -d / 2 + 2.5, false);
  // Tủ truyền thống, ghế dài.
  box(2.2, 1.9, .5, std('#7a5230'), -1, .95, -d / 2 + .5); box(2, .08, .5, std('#9a6b3c'), 2.8, .45, d / 2 - 1);
  const tube = new THREE.MeshBasicMaterial({ color: '#f6fbff' });
  for (const x of [-4, 0, 4]) for (const z of [-2, 2]) box(1.3, .06, .2, tube, x, h - .06, z, false);
  group.add(new THREE.HemisphereLight('#f2f6ff', '#a79f8e', 2.2));
  const key = new THREE.DirectionalLight('#ffffff', 1.5); key.position.set(-4, 7, 5); key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 6, bottom: -6, near: 1, far: 18 }); key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0005;
  group.add(key, key.target);
  return { group };
}
