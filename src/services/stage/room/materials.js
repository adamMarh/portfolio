import * as THREE from 'three';
import { PLASTIC } from './constants.js';
import { seeded, canvasTexture, speckle } from './helpers.js';

export function createMaterials() {
  const rng = seeded(11);

  const wall = canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#2a3533';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = x % 64 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.05)';
      g.fillRect(x, 0, 16, h);
    }
    speckle(g, w, h, 9000, rng, ['rgba(0,0,0,0.08)', 'rgba(255,255,255,0.03)', 'rgba(20,30,28,0.12)'], 3);
  }, { repeat: [1, 1] });

  const wallRough = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#d8d8d8';
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 4000, rng, ['#bdbdbd', '#f0f0f0'], 2);
  }, { srgb: false, repeat: [4, 4] });

  const wood = canvasTexture(1024, 512, (g, w, h) => {
    g.fillStyle = '#6a4329';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) {
      const y = rng() * h;
      const amp = 2 + rng() * 6;
      const freq = 0.004 + rng() * 0.01;
      g.strokeStyle = rng() > 0.5 ? 'rgba(28,14,6,0.42)' : 'rgba(170,110,62,0.3)';
      g.lineWidth = 0.6 + rng() * 2.2;
      g.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const yy = y + Math.sin(x * freq + i) * amp + Math.sin(x * 0.03 + i * 2) * 0.8;
        if (x === 0) g.moveTo(x, yy);
        else g.lineTo(x, yy);
      }
      g.stroke();
    }
    // Worn patch where hands rest.
    const wear = g.createRadialGradient(w * 0.55, h * 0.85, 10, w * 0.55, h * 0.85, w * 0.35);
    wear.addColorStop(0, 'rgba(150,100,60,0.18)');
    wear.addColorStop(1, 'rgba(150,100,60,0)');
    g.fillStyle = wear;
    g.fillRect(0, 0, w, h);
  });

  const carpet = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#14191c';
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 6000, rng, ['#1d2428', '#0c1012', '#22292c'], 2);
  }, { repeat: [6, 6] });

  const plastic = new THREE.MeshStandardMaterial({ color: PLASTIC, roughness: 0.62, metalness: 0 });
  const plasticDark = new THREE.MeshStandardMaterial({ color: 0x8f866f, roughness: 0.7 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.85 });

  return {
    wall: new THREE.MeshStandardMaterial({ map: wall, roughnessMap: wallRough, roughness: 0.95 }),
    wood: new THREE.MeshStandardMaterial({ map: wood, roughness: 0.55, metalness: 0 }),
    carpet: new THREE.MeshStandardMaterial({ map: carpet, roughness: 1 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0x0d1111, roughness: 1 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x231d1a, roughness: 0.6 }),
    plastic,
    plasticDark,
    rubber,
    cable: new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: 0.5 }),
  };
}

// ---------- contact shadows ----------
