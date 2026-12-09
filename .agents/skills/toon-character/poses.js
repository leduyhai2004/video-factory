import * as THREE from './vendor/three.module.js';

export async function loadData() {
  const [people, poses] = await Promise.all(['./people.json', './poses.json'].map(u => fetch(u).then(r => r.json())));
  return { people, poses };
}

// Expand the bone table into named bones, mirroring flagged entries to .L (+x) and .R (-x).
export function expandBones(people) {
  const mirrorNames = new Set(people.bones.filter(b => b[4]).map(b => b[0]));
  const out = [];
  for (const [name, parent, head, tail, mirror] of people.bones) {
    for (const [suffix, sign] of mirror ? [['.L', 1], ['.R', -1]] : [['', 1]]) {
      out.push({
        name: name + suffix,
        parent: parent ? parent + (mirrorNames.has(parent) ? suffix : '') : null,
        head: [head[0] * sign, head[1], head[2]], tail: [tail[0] * sign, tail[1], tail[2]],
      });
    }
  }
  return out;
}

const ease = x => x * x * (3 - 2 * x);
function evalTrack(keys, time, duration) {
  const t = ((time % duration) + duration) % duration;
  let i = keys.findIndex(k => k[0] > t) - 1;
  if (i < 0) i = keys.length - 2;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const w = b[0] === a[0] ? 0 : ease((t - a[0]) / (b[0] - a[0]));
  return [1, 2, 3].map(c => a[c] + (b[c] - a[c]) * w);
}

// Weights sum to 1, so this is a plain weighted mix, the same as the normalised blend in the Blender clips.
export function blendPose(poses, weights, time) {
  const pose = {};
  for (const [clipName, weight] of Object.entries(weights)) {
    if (weight <= 0) continue;
    const clip = poses.clips[clipName];
    for (const [bone, keys] of Object.entries(clip.tracks)) {
      const v = evalTrack(keys, time, clip.duration);
      const p = pose[bone] ??= [0, 0, 0];
      for (let c = 0; c < 3; c++) p[c] += v[c] * weight;
    }
  }
  return pose;
}

export const euler = (rx, ry, rz) => new THREE.Euler(rx, ry, rz, 'YXZ');
