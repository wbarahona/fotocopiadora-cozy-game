// Recargas art (original): the carriers' logos (parodies: Tigro, a blue square with "tigro" in
// white; Clarito, a red circle with a C), their stickers on the shop's front, and the little
// "Motoral" phone (one per carrier) that sits on the register counter. The big phone of the
// minigame is drawn in minigames/recarga.js.
import { paint } from '../engine/sprite.js'
import { textSprite } from '../engine/text.js'

const tigroText = textSprite('tigro', 'w', { trim: true, bold: true })
export const LOGOS = {
  tigro: paint(tigroText[0].length + 6, 12, (g) => {
    g.box(0, 0, tigroText[0].length + 6, 12, 'b', 'B')
    g.stamp(tigroText, 3, Math.floor((12 - tigroText.length) / 2))
  }),
  clarito: paint(12, 12, (g) => {
    g.disc(5, 5, 5, 'R')
    g.disc(5, 5, 4, 'r')
    // a C
    g.rect(4, 2, 4, 1, 'w')
    g.rect(3, 3, 1, 5, 'w')
    g.rect(2, 4, 1, 3, 'w')
    g.rect(4, 8, 4, 1, 'w')
  }),
}

// Tiny stickers stuck on the shop's front, by the door (street view).
export const STICKERS = {
  tigro: paint(7, 7, (g) => {
    g.box(0, 0, 7, 7, 'b', 'B')
    g.hline(1, 3, 5, 'w') // the word, too small to read
    g.px(2, 2, 'w')
  }),
  clarito: paint(7, 7, (g) => {
    g.disc(3, 3, 3, 'r')
    g.vline(2, 2, 3, 'w') // the C
    g.px(3, 1, 'w')
    g.px(4, 1, 'w')
    g.px(3, 5, 'w')
    g.px(4, 5, 'w')
  }),
}

// The phone on the counter (8×13): silver, a round screen, the keypad, the carrier's color on
// the screen so you can tell them apart.
export function smallPhone(carrier) {
  const color = carrier === 'tigro' ? 'b' : 'r'
  return paint(8, 13, (g) => {
    g.box(0, 0, 8, 13, 'G', 'k')
    g.px(0, 0, '.')
    g.px(7, 0, '.')
    g.px(0, 12, '.')
    g.px(7, 12, '.')
    g.rect(2, 2, 4, 3, color)
    g.px(2, 2, 'K')
    g.px(5, 2, 'K')
    for (let y = 7; y <= 10; y += 1) for (let x = 2; x <= 5; x += 2) g.px(x, y, 'g')
  })
}
export const SMALL_PHONES = { tigro: smallPhone('tigro'), clarito: smallPhone('clarito') }
