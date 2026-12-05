import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { canvasTexture, contactShadow } from './helpers.js';

export function buildKeyboard(m) {
  const group = new THREE.Group();
  group.position.set(0.09, 0.75, 0.0);
  group.rotation.set(0.05, -0.03, 0);

  const base = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.024, 0.17, 3, 0.006), m.plastic);
  base.position.y = 0.014;
  group.add(base);

  const u = 0.0186;
  const rows = [
    [1, -0.5, 1, 1, 1, 1, -0.5, 1, 1, 1, 1, -0.5, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
    [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
  ];
  const keys = [];
  const startX = -0.215;
  const startZ = -0.064;
  rows.forEach((row, r) => {
    let x = startX;
    const z = startZ + r * u + (r > 0 ? u * 0.35 : 0);
    row.forEach((w, i) => {
      const width = Math.abs(w) * u;
      if (w > 0) {
        const mod = w > 1.2 || (r === 0 && i === 0);
        keys.push({ x: x + width / 2, z, w: width - 0.0022, mod });
      }
      x += width;
    });
  });
  // Arrow cluster and numpad.
  for (let r = 1; r < 6; r++) {
    for (let c = 0; c < 4; c++) {
      keys.push({ x: 0.112 + c * u, z: startZ + r * u + u * 0.35, w: u - 0.0022, mod: c === 3 });
    }
  }
  [[0, 4], [-1, 5], [0, 5], [1, 5]].forEach(([c, r]) => {
    keys.push({ x: 0.075 + c * u, z: startZ + r * u + u * 0.35, w: u - 0.0022, mod: false });
  });

  const keyMesh = new THREE.InstancedMesh(
    new RoundedBoxGeometry(1, 1, 1, 1, 0.12),
    new THREE.MeshStandardMaterial({ roughness: 0.55 }),
    keys.length
  );
  const mat4 = new THREE.Matrix4();
  const light = new THREE.Color(0xddd5c1);
  const dark = new THREE.Color(0xa59c86);
  keys.forEach((k, i) => {
    mat4.compose(
      new THREE.Vector3(k.x, 0.031, k.z),
      new THREE.Quaternion(),
      new THREE.Vector3(k.w, 0.011, u - 0.0024)
    );
    keyMesh.setMatrixAt(i, mat4);
    keyMesh.setColorAt(i, k.mod ? dark : light);
  });
  group.add(keyMesh);

  const shadow = contactShadow(0.56, 0.24, 0.55);
  shadow.position.y = 0.001;
  group.add(shadow);
  return group;
}

export function buildMouse(m) {
  const group = new THREE.Group();
  const pad = new THREE.Mesh(new RoundedBoxGeometry(0.21, 0.004, 0.19, 2, 0.002), new THREE.MeshStandardMaterial({ color: 0x1b2430, roughness: 0.95 }));
  pad.position.set(0.43, 0.752, -0.02);
  group.add(pad);

  const mouse = new THREE.Mesh(new RoundedBoxGeometry(0.058, 0.03, 0.1, 4, 0.014), m.plastic);
  mouse.position.set(0.43, 0.769, -0.005);
  mouse.rotation.y = 0.12;
  group.add(mouse);
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.0012, 0.002, 0.04), m.plasticDark);
  seam.position.set(0, 0.015, -0.03);
  mouse.add(seam);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.425, 0.768, -0.058),
    new THREE.Vector3(0.4, 0.758, -0.16),
    new THREE.Vector3(0.33, 0.756, -0.36),
    new THREE.Vector3(0.18, 0.756, -0.56),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.0024, 6), m.cable));

  const shadow = contactShadow(0.09, 0.14, 0.6);
  shadow.position.set(0.43, 0.7545, -0.005);
  group.add(shadow);
  return group;
}

// ---------- tower PC ----------

export function buildTower(m) {
  const group = new THREE.Group();
  group.position.set(-0.5, 0.75, -0.32);
  group.rotation.y = 0.22;

  const W = 0.18;
  const H = 0.36;
  const D = 0.4;
  const px = (x, y) => [(x / 256 - 0.5) * W, H / 2 + (0.5 - y / 560) * H];

  const front = canvasTexture(256, 560, (g, w, h) => {
    g.fillStyle = '#cbbf9f';
    g.fillRect(0, 0, w, h);
    const bay = (y, height, slot) => {
      g.fillStyle = '#b9ad8d';
      g.fillRect(20, y, w - 40, height);
      g.fillStyle = 'rgba(0,0,0,0.25)';
      g.fillRect(20, y, w - 40, 2);
      if (slot) {
        g.fillStyle = '#2a2723';
        g.fillRect(44, y + height / 2 - 3, w - 110, 6);
        g.fillStyle = '#a89c7d';
        g.fillRect(w - 56, y + height / 2 - 7, 20, 14);
      }
    };
    bay(36, 70, true);
    bay(118, 70, false);
    bay(200, 46, true);
    g.fillStyle = 'rgba(60,52,40,0.9)';
    g.font = '700 22px Orbitron, sans-serif';
    g.textAlign = 'center';
    g.fillText('AM 486', w / 2, 300);
    g.font = '16px "Exo 2", sans-serif';
    g.fillText('TURBO', w / 2, 324);
    g.fillStyle = '#b2a687';
    g.fillRect(88, 380, 80, 44);
    g.strokeStyle = 'rgba(0,0,0,0.3)';
    g.strokeRect(88, 380, 80, 44);
    g.fillStyle = 'rgba(40,36,30,0.75)';
    g.font = '14px "Exo 2", sans-serif';
    g.textAlign = 'left';
    g.fillText('POWER', 76, 466);
    g.fillText('HDD', 76, 492);
    for (let y = 520; y < 552; y += 6) {
      g.fillStyle = 'rgba(0,0,0,0.2)';
      g.fillRect(24, y, w - 48, 2);
    }
  });
  const side = m.plastic;
  const box = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 2, 0.006), [side, side, side, side, new THREE.MeshStandardMaterial({ map: front, roughness: 0.6 }), side]);
  box.position.y = H / 2;
  group.add(box);

  const powerLed = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x46ff7a).multiplyScalar(2.4) });
  const hddLed = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffa529).multiplyScalar(2.4) });
  [[powerLed, 461], [hddLed, 487]].forEach(([mat, y]) => {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, 0.002), mat);
    const [lx, ly] = px(60, y);
    led.position.set(lx, ly, D / 2 + 0.001);
    group.add(led);
  });

  const shadow = contactShadow(0.3, 0.52, 0.75);
  shadow.position.y = 0.001;
  group.add(shadow);
  return { group, hddLed, powerLed };
}
