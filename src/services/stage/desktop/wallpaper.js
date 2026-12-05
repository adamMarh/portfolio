import { W, H, NAVY, NAVY_DEEP, GOLD } from './constants.js';

export function buildWallpaper() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, NAVY);
  grad.addColorStop(1, NAVY_DEEP);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  g.fillStyle = 'rgba(120, 150, 210, 0.05)';
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      const threshold = bayer[((y / 2) % 4) * 4 + ((x / 2) % 4)] / 16;
      if ((y / H) * 0.9 > threshold + 0.35) g.fillRect(x, y, 2, 2);
    }
  }
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 140; i++) {
    const x = Math.floor((rnd() * W) / 2) * 2;
    const y = Math.floor((rnd() * H) / 2) * 2;
    const bright = rnd();
    g.fillStyle = bright > 0.85 ? GOLD : `rgba(220, 230, 255, ${0.25 + bright * 0.5})`;
    g.fillRect(x, y, 2, 2);
  }
  return c;
}
