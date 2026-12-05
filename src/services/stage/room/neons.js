import * as THREE from 'three';
import { WALL_Z, NEON_PINK, NEON_CYAN } from './constants.js';
import { canvasTexture } from './helpers.js';

export function neonTextures(w, h, draw, color) {
  const hex = `#${color.getHexString()}`;
  const lit = canvasTexture(w, h, (g) => {
    g.clearRect(0, 0, w, h);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.shadowColor = hex;
    g.shadowBlur = w / 90;
    draw(g, hex, 1);
    g.shadowBlur = 0;
    g.globalAlpha = 0.8;
    draw(g, '#fff4ee', 0.45);
  });
  const off = canvasTexture(w, h, (g) => {
    g.clearRect(0, 0, w, h);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    draw(g, 'rgba(70, 64, 62, 0.9)', 1);
    g.globalAlpha = 0.5;
    draw(g, 'rgba(180, 170, 165, 0.6)', 0.25);
  });
  return { lit, off };
}

export function neonSign(width, height, textures, color) {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(width, height);
  const tube = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: textures.off, transparent: true, roughness: 0.35, depthWrite: false }));
  group.add(tube);
  const glowMat = new THREE.MeshBasicMaterial({
    map: textures.lit,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    color: color.clone().multiplyScalar(1.55),
  });
  const glow = new THREE.Mesh(geo, glowMat);
  glow.position.z = 0.002;
  group.add(glow);
  return { group, glowMat, base: color.clone().multiplyScalar(1.55) };
}

export function buildNeons() {
  const word = (text) => neonTextures(1024, 256, (g, fill, scale) => {
    g.font = '400 190px "Tilt Neon", "Exo 2", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = fill;
    g.fillText(text, 512, 138);
  }, NEON_PINK);

  const hello = neonSign(0.52, 0.13, word('HELLO'), NEON_PINK);
  hello.group.position.set(-0.42, 1.56, WALL_Z + 0.03);
  const world = neonSign(0.52, 0.13, word('WORLD'), NEON_PINK);
  world.group.position.set(-0.42, 1.42, WALL_Z + 0.03);

  // Saturn, drawn large and simple so it reads at a glance: a whole planet
  // outline broken only where the ring's front crosses it, and a flat ring
  // whose back half disappears behind the planet.
  const saturnTex = neonTextures(1024, 640, (g, stroke, scale) => {
    const cx = 512;
    const cy = 320;
    const r = 150;
    const rx = r * 2.05;
    const ry = r * 0.4;
    const tilt = -0.2;
    const gap = 0.2;
    // Where the ring ellipse meets the planet circle: x² + y² = r², x²/rx² + y²/ry² = 1.
    const crossX = Math.sqrt((r * r - ry * ry) / (1 - (ry * ry) / (rx * rx)));
    const crossY = Math.sqrt(Math.max(0, r * r - crossX * crossX));
    const alpha = Math.acos(crossX / rx);
    // Planet outline, broken where the ring's front passes over it.
    const a1 = Math.atan2(crossY, crossX) + tilt;
    const a2 = Math.atan2(crossY, -crossX) + tilt;
    g.strokeStyle = stroke;
    g.lineWidth = 26 * scale + 4;
    g.beginPath();
    g.arc(cx, cy, r, a1 + gap, a2 - gap);
    g.stroke();
    g.beginPath();
    g.arc(cx, cy, r, a2 + gap, a1 + Math.PI * 2 - gap);
    g.stroke();
    g.save();
    g.translate(cx, cy);
    g.rotate(tilt);
    // Front half of the ring (lower on the canvas) crosses in front of the planet.
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
    g.stroke();
    // Back half: only the two ends that stick out beyond the planet.
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI + alpha - 0.08);
    g.stroke();
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, Math.PI * 2 - alpha + 0.08, Math.PI * 2);
    g.stroke();
    g.restore();
  }, NEON_CYAN);
  const saturn = neonSign(0.52, 0.325, saturnTex, NEON_CYAN);
  saturn.group.position.set(0.7, 1.55, WALL_Z + 0.03);
  saturn.group.rotation.z = 0.04;

  // Mounting standoffs ride with each sign, so a sign can move as one object.
  const standoffMat = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8, roughness: 0.3 });
  const mount = (sign, points) => points.forEach(([x, y]) => {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.03, 8), standoffMat);
    st.rotation.x = Math.PI / 2;
    st.position.set(x, y, -0.015);
    sign.group.add(st);
  });
  mount(hello, [[-0.22, 0.05], [0.22, 0.05]]);
  mount(world, [[-0.22, -0.05], [0.22, -0.05]]);
  mount(saturn, [[-0.16, -0.06], [0.16, 0.06]]);
  const standoffs = new THREE.Group();

  return { hello, world, saturn, standoffs };
}
