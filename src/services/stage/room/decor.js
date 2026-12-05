import * as THREE from 'three';
import { WALL_Z } from './constants.js';
import { seeded, canvasTexture, speckle, contactShadow } from './helpers.js';

export function buildFloppies() {
  const group = new THREE.Group();
  group.position.set(-0.27, 0.75, 0.05);
  group.rotation.y = 0.32;
  const disks = [
    { label: 'SOLAR.EXE', body: '#15171c' },
    { label: 'FINDSECURE', body: '#1f3d6b' },
    { label: 'MOODCAM', body: '#3b3f45' },
    { label: 'GEMINEAT', body: '#7a1f1a' },
  ];
  const rng = seeded(5);
  disks.reverse().forEach((disk, i) => {
    const top = canvasTexture(256, 266, (g, w, h) => {
      g.fillStyle = disk.body;
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#b8bcc2';
      g.fillRect(64, 0, 128, 92);
      g.fillStyle = '#7d8187';
      g.fillRect(150, 14, 26, 64);
      g.fillStyle = '#efe9d8';
      g.fillRect(22, 124, w - 44, h - 140);
      g.strokeStyle = 'rgba(30,60,140,0.25)';
      for (let y = 160; y < h - 20; y += 22) {
        g.beginPath();
        g.moveTo(30, y);
        g.lineTo(w - 30, y);
        g.stroke();
      }
      g.fillStyle = '#1a2340';
      g.font = '34px "Permanent Marker", "Exo 2", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.save();
      g.translate(w / 2, 186);
      g.rotate(-0.04 + rng() * 0.06);
      g.fillText(disk.label, 0, 0, w - 60);
      g.restore();
    });
    const sideMat = new THREE.MeshStandardMaterial({ color: disk.body, roughness: 0.45 });
    const topMat = new THREE.MeshStandardMaterial({ map: top, roughness: 0.5 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.0034, 0.094), [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
    mesh.position.set((rng() - 0.5) * 0.012, 0.0017 + i * 0.0036, (rng() - 0.5) * 0.012);
    mesh.rotation.y = (rng() - 0.5) * 0.3;
    group.add(mesh);
  });
  const shadow = contactShadow(0.14, 0.14, 0.6);
  shadow.position.y = 0.0008;
  group.add(shadow);
  return group;
}

// ---------- poster ----------

export function buildPoster() {
  const tex = canvasTexture(512, 728, (g, w, h) => {
    const rng = seeded(21);
    g.fillStyle = '#e6dcc3';
    g.fillRect(0, 0, w, h);
    const m = 26;
    const sky = g.createLinearGradient(0, m, 0, h - m);
    sky.addColorStop(0, '#0b1636');
    sky.addColorStop(1, '#1c1012');
    g.fillStyle = sky;
    g.fillRect(m, m, w - m * 2, h - m * 2);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(255,240,210,${0.3 + rng() * 0.6})`;
      const s = rng() > 0.92 ? 3 : 1.5;
      g.fillRect(m + rng() * (w - m * 2), m + rng() * (h - m * 2) * 0.7, s, s);
    }
    const cx = w * 0.58;
    const cy = h * 0.6;
    const r = 150;
    const ring = (front) => {
      g.save();
      g.translate(cx, cy);
      g.rotate(-0.32);
      g.beginPath();
      g.ellipse(0, 0, r * 1.95, r * 0.48, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
      g.strokeStyle = '#e8c48a';
      g.lineWidth = 22;
      g.stroke();
      g.strokeStyle = 'rgba(40,20,10,0.5)';
      g.lineWidth = 3;
      g.stroke();
      g.restore();
    };
    ring(false);
    const body = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    body.addColorStop(0, '#f6d49a');
    body.addColorStop(0.5, '#d98a3d');
    body.addColorStop(1, '#5a2414');
    g.fillStyle = body;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    g.save();
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.clip();
    for (let i = -6; i < 7; i++) {
      g.fillStyle = i % 2 ? 'rgba(120,50,20,0.18)' : 'rgba(255,230,180,0.12)';
      g.fillRect(cx - r, cy + i * 22, r * 2, 11);
    }
    g.restore();
    ring(true);
    g.fillStyle = '#f2e6c9';
    g.font = '900 86px Orbitron, sans-serif';
    g.textAlign = 'center';
    g.fillText('SATURN', w / 2, 140);
    g.font = '600 18px "Exo 2", sans-serif';
    g.letterSpacing = '6px';
    g.fillStyle = '#e8c48a';
    g.fillText('6TH PLANET FROM THE SUN', w / 2, 178);
    // Paper wear.
    speckle(g, w, h, 1800, rng, ['rgba(80,60,30,0.08)', 'rgba(255,255,255,0.05)'], 2);
  });
  const group = new THREE.Group();
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.6), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
  group.add(poster);
  const tapeMat = new THREE.MeshStandardMaterial({ color: 0xd9cfae, roughness: 0.6, transparent: true, opacity: 0.75 });
  [[-0.19, 0.28, 0.6], [0.19, 0.28, -0.6]].forEach(([x, y, r]) => {
    const tape = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.022), tapeMat);
    tape.position.set(x, y, 0.001);
    tape.rotation.z = r;
    group.add(tape);
  });
  group.position.set(-0.82, 1.03, WALL_Z + 0.004);
  group.rotation.z = 0.015;
  return group;
}
