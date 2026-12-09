import * as THREE from './vendor/three.module.js';
import { inkMaterial, toon } from './toon-kit.js';

// Hai tay của nhân vật chính ở góc nhìn thứ nhất. Gắn vào camera; hands.left/right là nhóm để đặt tư thế.
export function makePovHands({ skin = '#e7bf9f', sleeve = '#f3f2ee' } = {}) {
  const ink = inkMaterial(.006);
  const skinM = toon(skin), sleeveM = toon(sleeve), penM = toon('#2a5fd0');
  const group = new THREE.Group();
  const mk = side => {
    const g = new THREE.Group();
    const part = (geo, mat, pos, scale = [1, 1, 1], rot = [0, 0, 0]) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.scale.set(...scale); m.rotation.set(...rot);
      m.add(new THREE.Mesh(geo, ink)); g.add(m); return m;
    };
    part(new THREE.SphereGeometry(.05, 20, 14), skinM, [0, 0, 0], [1, .55, 1.25]);               // bàn tay
    part(new THREE.CapsuleGeometry(.03, .22, 6, 12), skinM, [0, .005, .2], [1, 1, 1], [Math.PI / 2, 0, 0]); // cẳng tay
    part(new THREE.CapsuleGeometry(.04, .2, 6, 12), sleeveM, [0, .01, .42], [1, 1, 1], [Math.PI / 2, 0, 0]); // tay áo
    g.position.x = side * .16;
    group.add(g);
    return g;
  };
  const hands = { group, left: mk(-1), right: mk(1) };
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .16, 8), penM);
  pen.rotation.set(Math.PI / 2 - .5, 0, .3); pen.position.set(0, .01, -.07); pen.visible = false;
  hands.right.add(pen);
  hands.pen = pen;
  return hands;
}
