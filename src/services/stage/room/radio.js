import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { canvasTexture, contactShadow } from './helpers.js';

// A dark 90s portable stereo: two grilles, an amber dot-matrix display
// (vacuum-fluorescent style, period-correct), and three physical buttons.

// Backlit touch keys in the display's amber: dark glass, glowing pictogram.
export const RADIO_AMBER = '#ffb347';
export function digitalKey(draw) {
  return canvasTexture(120, 64, (g, w, h) => {
    g.fillStyle = '#140b03';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = RADIO_AMBER;
    g.lineWidth = 3;
    g.shadowColor = RADIO_AMBER;
    g.shadowBlur = 6;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = RADIO_AMBER;
    draw(g, w, h);
    g.shadowBlur = 0;
    // Same dot-matrix grain as the display.
    g.fillStyle = 'rgba(0, 0, 0, 0.3)';
    for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1);
    for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h);
  });
}

export const RADIO_ICONS = {
  play: (g, w, h) => {
    g.beginPath();
    g.moveTo(w / 2 - 11, h / 2 - 15);
    g.lineTo(w / 2 + 15, h / 2);
    g.lineTo(w / 2 - 11, h / 2 + 15);
    g.closePath();
    g.fill();
  },
  pause: (g, w, h) => {
    g.fillRect(w / 2 - 14, h / 2 - 14, 9, 28);
    g.fillRect(w / 2 + 5, h / 2 - 14, 9, 28);
  },
  next: (g, w, h) => {
    [-18, -3].forEach((dx) => {
      g.beginPath();
      g.moveTo(w / 2 + dx, h / 2 - 13);
      g.lineTo(w / 2 + dx + 15, h / 2);
      g.lineTo(w / 2 + dx, h / 2 + 13);
      g.closePath();
      g.fill();
    });
    g.fillRect(w / 2 + 13, h / 2 - 13, 5, 26);
  },
};

export function buildRadio(m) {
  const group = new THREE.Group();
  group.position.set(0.61, 0.75, -0.37);
  group.rotation.y = -0.36;
  const W = 0.31;
  const H = 0.14;
  const D = 0.085;
  const front = D / 2;

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: 0.48, metalness: 0.05 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 3, 0.014), bodyMat);
  body.position.y = H / 2;
  group.add(body);

  // Speaker grilles: punched metal over the cones.
  const grilleTex = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#26282c';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#060607';
    for (let y = 8; y < h; y += 14) {
      for (let x = (y / 14) % 2 ? 8 : 15; x < w; x += 14) {
        g.beginPath();
        g.arc(x, y, 4.2, 0, Math.PI * 2);
        g.fill();
      }
    }
  });
  const grilleMat = new THREE.MeshStandardMaterial({ map: grilleTex, roughness: 0.6, metalness: 0.5 });
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x9a9da3, roughness: 0.3, metalness: 0.85 });
  const grilles = [-1, 1].map((side) => {
    const holder = new THREE.Group();
    holder.position.set(side * 0.105, H / 2 - 0.004, front + 0.0012);
    const grille = new THREE.Mesh(new THREE.CircleGeometry(0.043, 40), grilleMat);
    holder.add(grille);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0445, 0.0028, 8, 40), ringMat);
    holder.add(ring);
    group.add(holder);
    return grille;
  });

  // Display window.
  const displayCanvas = document.createElement('canvas');
  displayCanvas.width = 512;
  displayCanvas.height = 192;
  const displayTex = new THREE.CanvasTexture(displayCanvas);
  displayTex.colorSpace = THREE.SRGBColorSpace;
  displayTex.anisotropy = 8;
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.05), new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.3 }));
  bezel.position.set(0, H / 2 + 0.024, front + 0.001);
  group.add(bezel);
  const displayMat = new THREE.MeshBasicMaterial({ map: displayTex, color: new THREE.Color(1.15, 1.15, 1.15) });
  const display = new THREE.Mesh(new THREE.PlaneGeometry(0.102, 0.038), displayMat);
  display.position.set(0, H / 2 + 0.024, front + 0.0016);
  group.add(display);

  // Small print above the display.
  const printTex = canvasTexture(256, 32, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(200, 200, 205, 0.75)';
    g.font = '600 20px "Exo 2", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('AM SOUND  ·  STEREO', w / 2, h / 2 + 1);
  });
  const print = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.009), new THREE.MeshBasicMaterial({ map: printTex, transparent: true }));
  print.position.set(0, H - 0.012, front + 0.0012);
  group.add(print);

  // Two digital keys under the display: play/pause, and next. Same size as
  // before, glowing in the display's amber so they read in the dark.
  const keyTextures = { play: digitalKey(RADIO_ICONS.play), pause: digitalKey(RADIO_ICONS.pause), next: digitalKey(RADIO_ICONS.next) };
  const keyBase = new THREE.Color(1.25, 1.25, 1.25);
  const buttons = ['toggle', 'next'].map((action, i) => {
    const face = new THREE.MeshBasicMaterial({ map: action === 'toggle' ? keyTextures.play : keyTextures.next, color: keyBase.clone() });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.016), face);
    mesh.position.set((i - 0.5) * 0.04, H / 2 - 0.026, front + 0.0016);
    mesh.userData = { radioAction: action };
    group.add(mesh);
    // Recessed bezel around each key.
    const bezelKey = new THREE.Mesh(new THREE.PlaneGeometry(0.034, 0.02), new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.3 }));
    bezelKey.position.set(mesh.position.x, mesh.position.y, front + 0.001);
    group.add(bezelKey);
    return mesh;
  });

  // Power LED.
  const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff3b2f).multiplyScalar(0.08) });
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.0022, 12), ledMat);
  led.position.set(-0.064, H / 2 + 0.024, front + 0.0014);
  group.add(led);

  // Carry handle.
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.125, H - 0.004, 0),
    new THREE.Vector3(-0.115, H + 0.036, 0),
    new THREE.Vector3(0.115, H + 0.036, 0),
    new THREE.Vector3(0.125, H - 0.004, 0),
  ], false, 'catmullrom', 0.2);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 40, 0.0055, 10), bodyMat));

  // Telescopic antenna.
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0026, 0.26, 8), ringMat);
  antenna.position.set(0.12, H + 0.11, -0.02);
  antenna.rotation.z = -0.42;
  antenna.rotation.x = -0.15;
  group.add(antenna);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 10, 8), ringMat);
  tip.position.set(0.12 + Math.sin(0.42) * 0.13, H + 0.11 + Math.cos(0.42) * 0.13, -0.04);
  group.add(tip);

  const shadow = contactShadow(0.4, 0.16, 0.7);
  shadow.position.y = 0.001;
  group.add(shadow);

  return { group, buttons, keyTextures, keyBase, grilles, ledMat, display: { canvas: displayCanvas, ctx: displayCanvas.getContext('2d'), texture: displayTex } };
}

// Amber dot-matrix: state + track number, the scrolling song, a VU meter.
export function drawRadioDisplay(radio, info, et) {
  const { ctx, canvas, texture } = radio.display;
  const w = canvas.width;
  const h = canvas.height;
  const AMBER = '#ffb347';
  const text = info.status === 'empty'
    ? info.emptyText
    : `${info.artist ? `${info.artist} - ` : ''}${info.title}`.toUpperCase();
  ctx.font = '78px VT323, monospace';
  const textW = ctx.measureText(text).width;
  const scrolls = textW > w - 40;
  const offset = scrolls ? Math.floor((et * 70) % (textW + 120)) : 0;
  const vu = Math.round((info.level || 0) * 10);
  const key = `${text}|${info.status}|${info.index}|${info.total}|${offset}|${vu}`;
  if (key === radio.lastKey) return;
  radio.lastKey = key;

  ctx.fillStyle = '#120902';
  ctx.fillRect(0, 0, w, h);
  ctx.shadowColor = AMBER;
  ctx.shadowBlur = 8;
  ctx.fillStyle = AMBER;

  // Row 1: state, track number.
  const on = info.status === 'playing' || info.status === 'pending';
  if (on) {
    ctx.beginPath();
    ctx.moveTo(22, 18);
    ctx.lineTo(46, 32);
    ctx.lineTo(22, 46);
    ctx.closePath();
    ctx.fill();
  } else if (info.status === 'paused') {
    ctx.fillRect(22, 19, 9, 26);
    ctx.fillRect(38, 19, 9, 26);
  }
  ctx.font = '44px VT323, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  if (info.total) ctx.fillText(`${String(info.index + 1).padStart(2, '0')}/${String(info.total).padStart(2, '0')}`, w - 20, 33);
  ctx.textAlign = 'left';
  ctx.fillText(on ? 'PLAY' : info.status === 'paused' ? 'PAUSE' : '', 62, 33);

  // Row 2: the song, scrolling when it does not fit.
  ctx.save();
  ctx.beginPath();
  ctx.rect(14, 62, w - 28, 76);
  ctx.clip();
  ctx.font = '78px VT323, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  if (scrolls) {
    ctx.fillText(text, 20 - offset, 100);
    ctx.fillText(text, 20 - offset + textW + 120, 100);
  } else {
    ctx.textAlign = 'center';
    ctx.fillText(text, w / 2, 100);
  }
  ctx.restore();

  // Row 3: VU bars.
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i < vu ? AMBER : '#3a2208';
    ctx.shadowBlur = i < vu ? 8 : 0;
    ctx.fillRect(22 + i * 30, 152, 22, 22);
  }
  ctx.shadowBlur = 0;

  // Dot-matrix grain and unlit cells.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
  for (let x = 0; x < w; x += 4) ctx.fillRect(x, 0, 1, h);
  texture.needsUpdate = true;
}
