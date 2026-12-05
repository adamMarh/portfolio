import { PROJECTS } from '../../../data/portfolio.js';

// Same colours as the 3D bodies (the Sun's core colour for the Sun).
export const BODY_COLORS = Object.fromEntries([
  ['Soleil', 0xffd768],
  ...PROJECTS.map((project) => [project.planet, project.hex]),
].map(([key, hex]) => [key, `#${hex.toString(16).padStart(6, '0')}`]));

export const W = 1024;
export const H = 768;
export const NAVY = '#07122a';
export const NAVY_DEEP = '#040a1a';
export const GOLD = '#f5c842';
export const INK = '#0a0f1d';
export const PAPER = '#e9e4d4';
export const MENU_H = 34;

export const BOOT_S = 1.9;
export const OPEN = { zoom: [0, 0.4], load: [0.4, 1.7], solar: 1.7, maximize: [2.3, 2.85] };
export const OPEN_FAST = { zoom: [0, 0.15], load: [0.15, 0.45], solar: 0.45, maximize: [0.55, 0.9] };

export const ICON_SCALE = 3;
export const ICON_SIZE = 16 * ICON_SCALE;
export const WIN = { x: 212, y: 118, w: 600, h: 450, bar: 30 };

// Paint window layout (canvas pixels).
export const PW = { x: 36, y: 46, w: 952, h: 694, bar: 30 };
export const AREA = { x: PW.x + 84, y: PW.y + PW.bar + 8, w: PW.w - 84 - 8, h: PW.h - PW.bar - 8 - 70 };
export const TOOLBAR_X = PW.x + 10;
export const PALETTE_Y = PW.y + PW.h - 58;
export const COLORS = [
  '#111111', '#ffffff', '#8a8f98', '#e8402f', '#ff8a1f', '#ffd23f',
  '#3cb84a', '#2ec4c4', '#2f6bff', '#8c4bd6', '#ff5fae', '#8a5a2b',
];
export const SIZES = [3, 8, 18];
// Off-white paper: pure white on a CRT blooms the whole screen and fades the strokes.
export const SHEET = '#e9e3d3';

export const SAVED_FLASH_S = 0.8;
