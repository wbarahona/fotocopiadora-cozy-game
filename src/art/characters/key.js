// Key palette for character layer PNGs (art-src/characters/*.png).
// Draw with exactly these colors; the converter turns each one into a role letter,
// and the game recolors roles per character (skin tone, hair color, clothes colors).
// Any semi-transparent pixel becomes the shadow role.
export const KEY = {
  k: { hex: '#171717', name: 'outline / eyes' },
  w: { hex: '#f8f8f8', name: 'white (fixed)' },
  m: { hex: '#c55552', name: 'mouth (fixed)' },
  y: { hex: '#eee29c', name: 'gold: buckle, name tag (fixed)' },
  s: { hex: '#e8d4b2', name: 'skin' },
  S: { hex: '#bfa787', name: 'skin shadow' },
  g: { hex: '#8a6248', name: 'hair highlight' },
  h: { hex: '#6a4834', name: 'hair' },
  j: { hex: '#553a2c', name: 'hair mid shadow' },
  H: { hex: '#432e27', name: 'hair shadow' },
  t: { hex: '#c43c3c', name: 'top' },
  T: { hex: '#882e2e', name: 'top shadow' },
  U: { hex: '#681c1c', name: 'top dark' },
  c: { hex: '#f2e6d0', name: 'top collar / trim' },
  b: { hex: '#5586b9', name: 'bottom light' },
  B: { hex: '#65659b', name: 'bottom' },
  n: { hex: '#3d3d6b', name: 'bottom shadow' },
  l: { hex: '#946939', name: 'belt' },
  L: { hex: '#6b4a26', name: 'belt shadow' },
  z: { hex: '#e0e0e0', name: 'shoes' },
  Z: { hex: '#9a9a9a', name: 'shoes shadow' },
}
export const SHADOW = 'x'
