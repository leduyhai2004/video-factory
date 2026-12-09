import * as THREE from './vendor/three.module.js';
import { blendPose, euler, expandBones } from './poses.js';

// Three-step ramp so light falls in flat bands instead of a smooth gradient.
const ramp = new THREE.DataTexture(new Uint8Array([90, 175, 255]), 3, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;
export const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra });

// Ink line: back faces pushed out along the normal, constant thickness in object space.
export function inkMaterial(thickness = .014, color = '#1c1410') {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${thickness.toFixed(4)};`);
  };
  return m;
}

const ink = inkMaterial();
const white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
const black = new THREE.MeshBasicMaterial({ color: '#1a1210' });
const blush = new THREE.MeshBasicMaterial({ color: '#f58a7c', transparent: true, opacity: .6 });

// Style knobs. Raise HEAD for cuter characters, LIMB for chunkier ones.
export const STYLE = { head: 1.55, limb: 1.25 };

// Cartoon character on the shared skeleton (people.json) so poses.json drives it unchanged.
export function makeToonHuman(spec, { people, poses }) {
  const s = spec.scale, h = spec.headScale * STYLE.head, k = STYLE.limb;
  const T = ([x, y, z]) => new THREE.Vector3(x * s, (y > 1.56 ? 1.56 + (y - 1.56) * spec.headScale : y) * s, z * s);
  const mat = { skin: toon(spec.skin), top: toon(spec.top), bottom: toon(spec.bottom), shoes: toon(spec.shoes), hair: toon(spec.hair), red: toon('#d4202a'), pack: toon(spec.pack ?? '#d9482f'), rim: toon('#1b1b1b'), white: toon('#ffffff') };
  const root = new THREE.Group();
  const bones = {};
  const list = expandBones(people);
  const byName = Object.fromEntries(list.map(b => [b.name, b]));

  const part = (parent, geometry, material, pos, scale = [1, 1, 1], rot = [0, 0, 0], outline = true) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(pos);
    mesh.scale.set(...scale);
    mesh.rotation.set(...rot);
    mesh.castShadow = mesh.receiveShadow = true;
    if (outline) mesh.add(new THREE.Mesh(geometry, ink));
    parent.add(mesh);
    return mesh;
  };
  const ball = (parent, material, pos, r, scale = [1, 1, 1]) => part(parent, new THREE.SphereGeometry(r, 24, 16), material, pos, scale);
  const limb = (parent, bone, radius, material, taper = 1) => {
    const a = T(bone.head), b = T(bone.tail), len = a.distanceTo(b), r = radius * s * k;
    const mesh = part(parent, new THREE.CapsuleGeometry(r, Math.max(.001, len - 2 * r * .6), 6, 14), material, b.clone().sub(a).multiplyScalar(.5), [1, 1, taper]);
    return mesh;
  };

  for (const b of list) {
    const g = new THREE.Group();
    const head = T(b.head);
    g.position.copy(b.parent ? head.clone().sub(T(byName[b.parent].head)) : head);
    (b.parent ? bones[b.parent] : root).add(g);
    bones[b.name] = g;
    const base = b.name.split('.')[0];
    const mid = T(b.tail).sub(head).multiplyScalar(.5);
    const sleeve = spec.sleeves === 'long' ? mat.top : mat.skin;
    if (base === 'Hips') ball(g, mat.bottom, new THREE.Vector3(0, .05 * s, 0), 1, [.15 * s * k, .11 * s, .11 * s * k]);
    else if (base === 'Spine') ball(g, mat.top, mid.clone().add(new THREE.Vector3(0, -.01 * s, 0)), 1, [.145 * s * k, .22 * s, .105 * s * k]);
    else if (base === 'Neck') limb(g, b, .035, mat.skin);
    else if (base === 'UpperArm') { limb(g, b, .043, mat.top); ball(g, mat.top, new THREE.Vector3(0, 0, 0), .05 * s * k); }
    else if (base === 'LowerArm') { limb(g, b, .036, sleeve); ball(g, sleeve, new THREE.Vector3(0, 0, 0), .04 * s * k); }
    else if (base === 'Hand') ball(g, mat.skin, mid.clone().add(new THREE.Vector3(0, -.01 * s, 0)), .052 * s * k, [1, 1.1, .85]);
    else if (base === 'UpperLeg') { limb(g, b, .068, mat.bottom); ball(g, mat.bottom, new THREE.Vector3(0, 0, 0), .07 * s * k); }
    else if (base === 'LowerLeg') { const m = spec.legs === 'long' ? mat.bottom : mat.skin; limb(g, b, .05, m); ball(g, m, new THREE.Vector3(0, 0, 0), .052 * s * k); }
    else if (base === 'Foot') ball(g, mat.shoes, new THREE.Vector3(0, -.015 * s, .06 * s), .06 * s * k, [1, .75, 1.7]);
  }

  // Head: big ellipsoid sitting on the neck, with hair, face and accessories.
  const accessories = spec.accessories ?? [];
  const masked = accessories.includes('mask');
  const hs = s * h;
  const rx = .085 * hs, ry = .125 * hs, rz = .095 * hs;
  const head = bones.Head, center = new THREE.Vector3(0, ry * .72, 0);
  ball(head, mat.skin, center, 1, [rx, ry, rz]);
  ball(head, mat.skin, center.clone().add(new THREE.Vector3(-rx * .98, -ry * .1, 0)), rx * .22, [.5, 1, .8]);
  ball(head, mat.skin, center.clone().add(new THREE.Vector3(rx * .98, -ry * .1, 0)), rx * .22, [.5, 1, .8]);
  const hairStyle = spec.hairStyle ?? 'bowl';
  const hairBase = center.clone().add(new THREE.Vector3(0, ry * .3, -rz * .22));
  if (hairStyle !== 'none') ball(head, mat.hair, hairBase, 1, [rx * 1.1, ry * .86, rz * 1.02]);
  if (hairStyle === 'bun') {
    ball(head, mat.hair, center.clone().add(new THREE.Vector3(0, ry * 1.02, -rz * .5)), rx * .55);
    ball(head, mat.hair, center.clone().add(new THREE.Vector3(0, ry * .8, rz * .38)), 1, [rx * .9, ry * .18, rz * .4]);
  } else if (hairStyle === 'ponytail') {
    ball(head, mat.hair, center.clone().add(new THREE.Vector3(0, ry * .8, rz * .34)), 1, [rx * .98, ry * .2, rz * .45]);
    ball(head, mat.hair, center.clone().add(new THREE.Vector3(0, ry * .55, -rz * 1.0)), rx * .3);
    const tail = ball(head, mat.hair, center.clone().add(new THREE.Vector3(0, ry * .05, -rz * 1.25)), 1, [rx * .26, ry * .62, rx * .26]);
    tail.rotation.x = -.25;
  } else if (hairStyle === 'short') {
    ball(head, mat.hair, center.clone().add(new THREE.Vector3(0, ry * .86, rz * .28)), 1, [rx * .98, ry * .17, rz * .5]);
  } else if (hairStyle === 'bowl') {
    ball(head, mat.hair, center.clone().add(new THREE.Vector3(0, ry * .8, rz * .34)), 1, [rx * .98, ry * .22, rz * .45]);
    ball(head, mat.hair, center.clone().add(new THREE.Vector3(0, ry * 1.1, rz * .05)), rx * .2, [.7, 1.5, .7]);
  }
  if (masked) {
    // Balaclava: black caps above and below a bare band across the eyes.
    ball(head, mat.hair, center.clone().add(new THREE.Vector3(0, ry * .68, -rz * .04)), 1, [rx * 1.06, ry * .5, rz * 1.06]);
    ball(head, mat.hair, center.clone().add(new THREE.Vector3(0, -ry * .62, rz * .02)), 1, [rx * 1.05, ry * .5, rz * 1.05]);
  }
  const face = makeFace(spec, head, center, [rx, ry, rz], mat);
  if (accessories.includes('glasses')) {
    for (const side of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rx * .36, rx * .045, 10, 28), mat.rim);
      ring.position.set(side * rx * .46, center.y + ry * .08, rz * .92);
      head.add(ring);
    }
  }
  if (accessories.includes('scarf')) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.06 * s * k, .02 * s * k, 10, 24), mat.red);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = .01 * s;
    bones.Neck.add(ring);
    part(bones.Neck, new THREE.SphereGeometry(.05 * s, 12, 10), mat.red, new THREE.Vector3(0, -.04 * s, .06 * s), [.7, 1.3, .35]);
  }
  if (accessories.includes('backpack')) part(bones.Spine, new THREE.CapsuleGeometry(.1 * s, .14 * s, 6, 14), mat.pack, new THREE.Vector3(0, .17 * s, -.12 * s * k), [1.2, 1, .8]);

  if (accessories.includes('radio')) {
    const radio = part(bones['Hand.L'], new THREE.BoxGeometry(.05 * s, .13 * s, .035 * s), mat.rim, new THREE.Vector3(0, -.02 * s, .05 * s));
    part(radio, new THREE.CylinderGeometry(.004 * s, .004 * s, .12 * s, 6), mat.rim, new THREE.Vector3(.015 * s, .12 * s, 0), [1, 1, 1], [0, 0, 0], false);
  }

  return {
    root,
    face,
    bones,
    update(weights, t, speaking) {
      const pose = blendPose(poses, weights, t);
      for (const [name, g] of Object.entries(bones)) g.quaternion.setFromEuler(euler(...(pose[name] ?? [0, 0, 0])));
      face.update(t, speaking);
    },
  };
}

// Big glossy eyes, brows, cheeks and a mouth that opens when speaking.
function makeFace(spec, head, c, [rx, ry, rz], mat) {
  const surface = (x, y) => rz * Math.sqrt(Math.max(.02, 1 - (x / rx) ** 2 - ((y - c.y) / ry) ** 2));
  const place = (obj, x, y, lift = 0) => { obj.position.set(x, y, surface(x, y) + lift); head.add(obj); return obj; };
  const big = spec.eyes === 'big';
  const slit = spec.eyes === 'slit';
  const er = rx * (big ? .30 : slit ? .14 : .2);
  const eyes = [-1, 1].map(side => {
    const x = side * rx * .42, y = c.y + ry * (slit ? .03 : .06);
    const g = new THREE.Group();
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(er, 20, 14), white);
    sclera.scale.set(1, 1.2, .35);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(er * .56, 16, 12), black);
    pupil.scale.set(1, 1.15, .3);
    pupil.position.set(-side * er * .08, 0, er * .26);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(er * .17, 8, 8), white);
    glint.position.set(side * er * .14 * -1 + er * .1, er * .24, er * .44);
    g.add(sclera, pupil, glint);
    const rim = new THREE.Mesh(sclera.geometry, ink);
    rim.scale.copy(sclera.scale).multiplyScalar(1.12);
    g.add(rim);
    place(g, x, y, er * .1);
    return g;
  });
  if (!slit) for (const side of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(rx * .035, rx * .26, 4, 8), black);
    brow.rotation.z = Math.PI / 2 + side * .12;
    place(brow, side * rx * .44, c.y + ry * (big ? .46 : .36), .004 * rx);
  }
  if (big) for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(rx * .17, 12, 8), blush);
    cheek.scale.set(1.3, .75, .2);
    place(cheek, side * rx * .66, c.y - ry * .3, .002);
  }
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(rx * .17, 14, 10), black);
  place(mouth, 0, c.y - ry * .5, .0);
  mouth.visible = !slit;
  mouth.scale.set(1, .25, .2);
  const offset = spec.skin.length * .37;
  return {
    update(t, speaking) {
      const blink = ((t + offset) % 2.8) < .12 ? .08 : 1;
      eyes.forEach(e => { e.scale.y = blink; });
      const open = speaking ? .35 + .9 * Math.abs(Math.sin(t * 13 + offset)) : .25;
      mouth.scale.set(speaking ? 1.1 : 1.5, open, .2);
    },
  };
}
