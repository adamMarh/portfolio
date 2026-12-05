import { GOLD, INK, PAPER } from './constants.js';

export const CURSOR = [
  '1...........',
  '11..........',
  '121.........',
  '1221........',
  '12221.......',
  '122221......',
  '1222221.....',
  '12222221....',
  '122222221...',
  '1222222221..',
  '12222222221.',
  '122222111111',
  '1221221.....',
  '121.1221....',
  '11..1221....',
  '1....1221...',
  '.....1221...',
  '......1221..',
  '......11....',
];

export const ICONS = {
  portfolio: [
    '................',
    '................',
    '................',
    '.......aa.....r.',
    '.....aabbaa.rrr.',
    '....abbbbbrrrr..',
    '....abbbbrrr....',
    '...abbbrrrrba...',
    '...abbrrrbbba...',
    '....rrrbbbba....',
    '..rrrrbbbbba....',
    '.rrr.aabbaa.....',
    '.r.....aa.......',
    '................',
    '................',
    '................',
  ],
  paint: [
    '................',
    '....aaaaaaa.....',
    '..aabbbbbbbaa...',
    '.abccbbddbbbba..',
    '.abccbbddbbbbba.',
    'abbbbbbbbbbbbba.',
    'abeebbbbbaaabba.',
    'abeebbbbba..aba.',
    'abbbbbbbba..aba.',
    'abffbbbbbbaabba.',
    '.abffbbggbbbbba.',
    '.abbbbbggbbbba..',
    '..aabbbbbbbaa...',
    '....aaaaaaa.....',
    '................',
    '................',
  ],
};
ICONS.encyclopedia = [
  '................',
  '...aaaaaaaaaaa..',
  '..abbbbbbbbbbba.',
  '..abccccccccbba.',
  '..abcaaaaaacbba.',
  '..abccccccccbba.',
  '..abbbbbbbbbbba.',
  '..abbbbffbbbbba.',
  '..abbbffffbbbba.',
  '..abbbbffbbbbba.',
  '..abbbbbbbbbbba.',
  '..abbbbbbbbbbba.',
  '..aeeeeeeeeeeea.',
  '..aaaaaaaaaaaaa.',
  '................',
  '................',
];

export const ICON_PALETTES = {
  portfolio: { a: INK, b: '#f2b13a', r: '#e8dcae' },
  paint: { a: INK, b: '#c79a62', c: '#e8402f', d: '#2f6bff', e: '#ffd23f', f: '#3cb84a', g: '#ff5fae' },
  encyclopedia: { a: INK, b: '#1f4f8f', c: GOLD, e: PAPER, f: '#f2b13a' },
};

export const TOOL_GLYPHS = {
  brush: [
    '.........aa.',
    '........abba',
    '.......abba.',
    '......abba..',
    '.....abba...',
    '....aaaa....',
    '...accca....',
    '..acccca....',
    '..acccaa....',
    '.acccaa.....',
    'acaaa.......',
    'aa..........',
  ],
  eraser: [
    '............',
    '......aaaa..',
    '.....abbbba.',
    '....abbbbba.',
    '...abbbbba..',
    '..aaabbba...',
    '.acccaaba...',
    'accccca.....',
    'acccca......',
    '.acca.......',
    '..aa........',
    '............',
  ],
  clear: [
    '....aaaa....',
    'aaaaaaaaaaaa',
    '.abbbbbbbba.',
    '.abababbaba.',
    '.abababbaba.',
    '.abababbaba.',
    '.abababbaba.',
    '.abababbaba.',
    '.abababbaba.',
    '.abbbbbbbba.',
    '..aaaaaaaa..',
    '............',
  ],
  // A floppy disk: saves the drawing as a PNG.
  save: [
    'aaaaaaaaaaa.',
    'addbbbbbbdda',
    'addbbbbabdda',
    'addbbbbabdda',
    'addbbbbbbdda',
    'adddddddddda',
    'adeeeeeeeeda',
    'adeaaaaaaeda',
    'adeeeeeeeeda',
    'adeaaaaaaeda',
    'adeeeeeeeeda',
    'aaaaaaaaaaaa',
  ],
};
export const TOOL_PALETTE = { a: INK, b: '#c9cdd4', c: '#ff5fae', d: '#2f6bff', e: PAPER };

export function drawPixels(ctx, rows, x, y, scale, palette) {
  rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const color = palette[row[c]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
    }
  });
}
