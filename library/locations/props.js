import * as THREE from './vendor/three.module.js';

// Đạo cụ dùng lại: điện thoại, phòng phát thanh với bàn tay đeo găng.
export function makePhone() {
  const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 512;
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(.075, .155, .009), new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: .4 }));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.068, .146), new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.z = .0051; g.add(body, screen);
  // bars: số vạch sóng 0..4. time: chuỗi giờ.
  const draw = (bars, time, label) => {
    const c = canvas.getContext('2d');
    c.fillStyle = '#0b1220'; c.fillRect(0, 0, 256, 512);
    c.fillStyle = '#fff'; c.font = '700 22px Aptos, "Segoe UI", Arial'; c.textAlign = 'left'; c.fillText(time, 18, 36);
    c.textAlign = 'right'; c.fillText(bars > 0 ? '4G' : '', 190, 36);
    for (let i = 0; i < 4; i++) { c.fillStyle = i < bars ? '#fff' : '#3a4150'; c.fillRect(196 + i * 11, 36 - (i + 1) * 6, 7, (i + 1) * 6); }
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 64px Aptos, "Segoe UI", Arial'; c.fillText(time, 128, 210);
    if (label) { c.font = '700 30px Aptos, "Segoe UI", Arial'; c.fillStyle = bars > 0 ? '#9fe3ff' : '#ff8a7a'; c.fillText(label, 128, 300); }
    tex.needsUpdate = true;
  };
  return { group: g, draw };
}

export function makeBroadcast(scene, { offset = [120, 0, 0] } = {}) {
  const group = new THREE.Group(); group.position.set(...offset); scene.add(group);
  const std = (c, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...e });
  const box = (sx, sy, sz, mat, x, y, z, parent = group) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  box(6, .1, 6, std('#555a60'), 0, -.05, 0); box(6, 3, .2, std('#6f7a80'), 0, 1.5, -2.2);
  box(2.4, .12, .9, std('#2b2f36'), 0, .9, -1.6); box(2.4, .9, .8, std('#1f2228'), 0, .45, -1.6);
  // Bảng công tắc tổng: một cần gạt.
  const panel = box(.7, .08, .5, std('#3a3f48'), .3, .98, -1.55);
  const lever = new THREE.Group(); lever.position.set(.3, 1.02, -1.55); group.add(lever);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .22, 8), std('#c9c9c9', { metalness: .5 })); stick.position.y = .11; lever.add(stick);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.04, 10, 8), std('#d4202a')); knob.position.y = .23; lever.add(knob);
  for (let i = 0; i < 5; i++) box(.06, .02, .06, new THREE.MeshBasicMaterial({ color: i === 2 ? '#5df08a' : '#e5a43a' }), -.1 + i * .1, 1.0, -1.35);
  // Micro trên chân đế.
  const mic = new THREE.Mesh(new THREE.CapsuleGeometry(.035, .08, 4, 8), std('#2a2a2a')); mic.position.set(-.6, 1.27, -1.5); group.add(mic);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .3, 6), std('#888')); stand.position.set(-.6, 1.1, -1.5); group.add(stand);
  // Bàn tay đeo găng đen.
  const hand = new THREE.Group(); group.add(hand);
  const glove = std('#0c0c0c', { roughness: .5 });
  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .5, 6, 10), glove); arm.rotation.x = Math.PI / 2 - .5; arm.position.set(0, .35, .55); hand.add(arm);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), glove); palm.scale.set(1, .7, 1.2); palm.position.set(0, 0, 0); hand.add(palm);
  const lamp = new THREE.SpotLight('#ffe2b0', 40, 8, .8, .6, 1.4); lamp.position.set(.3, 2.8, -.2); lamp.target.position.set(.3, 1, -1.6); group.add(lamp, lamp.target);
  group.add(new THREE.HemisphereLight('#4a5a70', '#1a1c20', .8));
  return { group, lever, hand };
}
