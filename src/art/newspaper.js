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
  // Graduations and Christmas: a cap with its tassel, and a star.
  tesis: paint(W, H, (g) => {
    for (let i = 0; i < 10; i++) g.hline(10 + i, Math.round(14 - i / 2), 36 - i * 2, 'k') // the board, in perspective
    g.box(18, 16, 20, 10, 'K', 'k') // the cap
    g.line(28, 10, 44, 20, 'y') // tassel
    g.rect(43, 20, 2, 7, 'y')
    for (let r = 0; r < 4; r++) g.disc(58, 14, 4 - r, r % 2 ? 'y' : 'Y') // star
    for (const [dx, dy] of [[0, -9], [0, 9], [-9, 0], [9, 0]]) g.line(58, 14, 58 + dx, 14 + dy, 'y')
    g.box(10, 30, 30, 6, 'n', 'k') // a thesis
    g.box(42, 28, 28, 8, 'B', 'k') // and another, bound
  }),
}
