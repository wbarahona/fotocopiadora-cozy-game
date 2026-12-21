// El Heráldico's drawings (original pixel art, in the paper's ink): one per front page, 72×40.
// Newsprint is printed in black on grey paper, with one spot color for the drawing.
import { paint } from '../engine/sprite.js'

const W = 72, H = 40

export const PAPER_ART = {
  // Back to school: a backpack, two notebooks and a pencil.
  clases: paint(W, H, (g) => {
    g.box(10, 8, 22, 28, 'b', 'k') // backpack
    g.box(13, 4, 16, 6, 'B', 'k') // its handle
    g.box(13, 20, 16, 10, 'B', 'k') // pocket
    g.hline(14, 22, 14, 'C')
    g.box(38, 18, 14, 18, 'r', 'k') // notebook
    g.box(46, 14, 14, 22, 'v', 'k') // another
    for (let y = 18; y < 34; y += 3) g.hline(48, y, 10, 'V')
    g.line(30, 37, 62, 30, 'y') // pencil
    g.line(30, 38, 62, 31, 'Y')
    g.px(63, 30, 'k')
  }),
  // April's heat: a big sun over the city's rooftops, heat waves and a thermometer at its top.
  calor: paint(W, H, (g) => {
    g.disc(14, 11, 7, 'Y') // the sun
    g.disc(14, 11, 6, 'y')
    for (const [dx, dy] of [[10, 0], [-10, 0], [0, 10], [0, -10], [7, 7], [-7, -7], [7, -7], [-7, 7]]) g.line(14 + Math.sign(dx) * 8 * (dx ? 1 : 0) + (dx && dy ? -Math.sign(dx) * 2 : 0), 11 + Math.sign(dy) * 8 * (dy ? 1 : 0) + (dx && dy ? -Math.sign(dy) * 2 : 0), 14 + dx, 11 + dy, 'y')
    for (let i = 0; i < 3; i++) for (let x = 26; x < 50; x++) g.px(x, 8 + i * 5 + (Math.floor(x / 3) % 2), 'r') // heat waves
    for (const [x, w, h] of [[2, 12, 12], [14, 10, 18], [24, 14, 10], [38, 10, 16], [48, 10, 8]]) {
      g.box(x, H - h, w, h, 'G', 'k') // rooftops
      for (let y = H - h + 3; y < H - 2; y += 4) for (let wx = x + 2; wx < x + w - 2; wx += 4) g.rect(wx, y, 2, 2, 'K')
    }
    g.box(60, 2, 7, 30, 'w', 'k') // the thermometer
    g.disc(63, 33, 4, 'k')
    g.disc(63, 33, 3, 'r')
    g.rect(62, 5, 3, 27, 'r') // the red all the way up
    for (let y = 6; y < 30; y += 4) g.hline(66, y, 2, 'k')
  }),
  // The fair: a Ferris wheel and pennants.
  feria: paint(W, H, (g) => {
    for (let a = 0; a < 16; a++) {
      const t = (a / 16) * Math.PI * 2
      g.line(36, 20, Math.round(36 + Math.cos(t) * 15), Math.round(20 + Math.sin(t) * 15), 'g')
      g.box(Math.round(36 + Math.cos(t) * 16) - 2, Math.round(20 + Math.sin(t) * 16) - 2, 4, 4, ['r', 'y', 'b', 'v'][a % 4], 'k')
    }
    g.disc(36, 20, 3, 'k')
    g.line(30, 38, 36, 20, 'k')
    g.line(42, 38, 36, 20, 'k')
    for (let i = 0; i < 9; i++) {
      const x = 2 + i * 8
      g.line(x, 2, x + 8, 2, 'k')
      g.px(x + 3, 3, ['r', 'y', 'b'][i % 3]); g.px(x + 4, 3, ['r', 'y', 'b'][i % 3]); g.px(x + 4, 4, ['r', 'y', 'b'][i % 3])
    }
  }),
  // The parade: a drum and the flag on its pole.
  desfile: paint(W, H, (g) => {
    g.vline(48, 2, 36, 'k') // pole
    g.box(49, 3, 20, 14, 'w', 'k')
    g.rect(50, 4, 18, 4, 'b')
    g.rect(50, 12, 18, 4, 'b')
    for (const [x, y] of [[57, 9], [60, 9], [58, 10], [56, 11], [61, 11]]) g.px(x, y, 'b') // the five stars
    g.box(8, 18, 28, 18, 'r', 'k') // drum
    g.hline(9, 20, 26, 'y')
    g.hline(9, 33, 26, 'y')
    for (let x = 10; x < 34; x += 6) g.line(x, 21, x + 3, 32, 'y')
    g.line(14, 6, 22, 17, 'O') // sticks
    g.line(32, 6, 24, 17, 'O')
  }),
  // Día de Lempira: the cacique in profile (original), facing right, with his feathers, and a
  // school's banner.
  lempira: paint(W, H, (g) => {
    // The face's front edge, row by row from the forehead down: brow, nose, lips, chin.
    const edge = { 17: 29, 18: 30, 19: 30, 20: 30, 21: 31, 22: 32, 23: 33, 24: 33, 25: 31, 26: 31, 27: 32, 28: 30, 29: 30, 30: 29, 31: 27 }
    for (const [y, x] of Object.entries(edge)) {
      g.hline(14, +y, x - 13, 's')
      g.px(x + 1, +y, 'k')
    }
    g.hline(16, 32, 10, 'k') // under the jaw
    g.rect(17, 32, 8, 3, 's') // neck
    g.rect(8, 35, 28, 5, 'S') // shoulders
    g.hline(8, 35, 28, 'k')
    g.rect(12, 15, 7, 22, 'h') // long hair down the back
    g.rect(13, 20, 3, 15, 'H')
    g.px(20, 23, 'S'); g.px(20, 24, 'S'); g.px(21, 24, 'S') // ear
    g.hline(26, 20, 3, 'h') // brow
    g.px(28, 21, 'k') // eye
    g.hline(29, 27, 2, 'S') // mouth
    g.rect(12, 14, 20, 3, 'r') // headband
    g.hline(12, 16, 20, 'R')
    for (const [x, c] of [[14, 'y'], [17, 'v'], [20, 'r'], [23, 'b'], [26, 'y']]) { // feathers
      g.line(x, 13, x - 4, 1, c)
      g.line(x + 1, 13, x - 3, 1, c)
    }
    g.box(42, 6, 28, 18, 'w', 'k') // the school's banner
    g.rect(43, 7, 26, 3, 'b')
    for (let y = 12; y < 22; y += 3) g.hline(46, y, 20, 'g')
    g.vline(42, 6, 32, 'O') // its stick
    g.box(44, 28, 8, 10, 'y', 'k') // a book of his biography
    g.box(54, 30, 12, 8, 'n', 'k') // and a drawing
  }),
  // Graduations: a cap with its tassel, a diploma and the theses.
  tesis: paint(W, H, (g) => {
    for (let i = 0; i < 10; i++) g.hline(10 + i, Math.round(14 - i / 2), 36 - i * 2, 'k') // the board, in perspective
    g.box(18, 16, 20, 10, 'K', 'k') // the cap
    g.line(28, 10, 44, 20, 'y') // tassel
    g.rect(43, 20, 2, 7, 'y')
    g.box(50, 8, 20, 8, 'w', 'k') // a rolled diploma
    g.rect(51, 9, 2, 6, 'G')
    g.rect(58, 9, 3, 6, 'r') // its ribbon
    g.box(10, 30, 30, 6, 'n', 'k') // a thesis
    g.box(42, 28, 28, 8, 'B', 'k') // and another, bound
  }),
  // Nando's invento: a long tube on stands, a spark at its end, and a Swiss flag.
  nando: paint(W, H, (g) => {
    g.box(4, 20, 46, 8, 'G', 'k') // the tube
    for (let x = 8; x < 48; x += 8) g.vline(x, 21, 6, 'g') // its rings
    g.line(10, 28, 6, 36, 'k') // stands
    g.line(42, 28, 46, 36, 'k')
    for (const [dx, dy] of [[4, 0], [3, -3], [3, 3], [0, -4], [0, 4]]) g.line(52, 24, 52 + dx * 2, 24 + dy * 2, 'y') // the spark
    g.box(56, 4, 14, 14, 'r', 'k') // Switzerland
    g.rect(61, 7, 4, 8, 'w')
    g.rect(59, 9, 8, 4, 'w')
  }),
  // The year's last front page: the copy shop with a heart (good), a sun (so-so) or a lempira (bad).
  finBuena: shopWith('heart'),
  finNormal: shopWith('sun'),
  finMala: shopWith('coin'),
}

function shopWith(mark) {
  return paint(W, H, (g) => {
    g.box(14, 10, 40, 28, 'm', 'k') // the shop
    g.box(18, 13, 32, 6, 'w', 'k') // its sign
    g.hline(21, 15, 26, 'B')
    g.box(30, 24, 8, 14, 'K', 'k') // the door
    g.box(18, 24, 8, 8, 'c', 'k') // windows
    g.box(42, 24, 8, 8, 'c', 'k')
    if (mark === 'heart') {
      g.disc(61, 9, 3, 'r')
      g.disc(66, 9, 3, 'r')
      for (let i = 0; i < 6; i++) g.hline(58 + i, 11 + i, 11 - i * 2, 'r')
    } else if (mark === 'sun') {
      g.disc(62, 10, 5, 'y')
      for (const [dx, dy] of [[8, 0], [-8, 0], [0, 8], [0, -8], [6, 6], [-6, -6], [6, -6], [-6, 6]]) g.px(62 + dx, 10 + dy, 'Y')
    } else {
      g.disc(62, 10, 6, 'Y')
      g.disc(62, 10, 5, 'y')
      g.vline(62, 6, 9, 'Y') // an L for lempira
      g.hline(62, 14, 3, 'Y')
    }
  })
}
