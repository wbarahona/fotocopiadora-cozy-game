// Character template (16×24). Every character (clerk, customers) is built from
// these frames and recolored with a "look". Rows are written with spaces between
// groups for readability; spaces are removed.
import { rows, flipX } from '../engine/sprite.js'

// Template colors (replaced by a look):
// h/H hair, s/S/p skin, b/B shirt, w collar, y name tag, K pants, k outline.
const HEAD_DOWN = [
  '..... kkkkkk .....',
  '.... k hhhhhh k ....',
  '... k hh HH hhhh k ...',
  '.. k hh H hhhhhhh k ..',
  '.. k hhhhhhhhhh k ..',
  '.. k hh ss hh ss hh k ..',
  '.. k h ssssssss h k ..',
  '.. k ss k ssss k ss k ..',
  '.. k ss k ssss k ss k ..',
  '.. k s p ssssss p s k ..',
  '... k S ssssss S k ...',
]
const TORSO_DOWN = [
  '.... kk SSSS kk ....',
  '... k bb wwww bb k ...',
  '. k bbbbb ww bbbbb k .',
  '. k bb k bbbbbb k bb k .',
  '. k bb k bbbb y b k bb k .',
  '. k ss k BBBBBB k ss k .',
  '.. kkk KKKKKK kkk ..',
  '.... k KKKKKK k ....',
]
const HEAD_UP = [
  '..... kkkkkk .....',
  '.... k hhhhhh k ....',
  '... k hh HH hhhh k ...',
  '.. k hh H hhhhhhh k ..',
  '.. k hhhhhhhhhh k ..',
  '.. k hhhhhhhhhh k ..',
  '.. k hhhhhhhhhh k ..',
  '.. k hhhhhhhhhh k ..',
  '.. k hhhhhhhhhh k ..',
  '.. k s hhhhhhhh s k ..',
  '... k hhhhhhhh k ...',
]
const TORSO_UP = [
  '.... kk SSSS kk ....',
  '... k bbbbbbbb k ...',
  '. k bbbbbbbbbbbb k .',
  '. k bb k bbbbbb k bb k .',
  '. k bb k bbbbbb k bb k .',
  '. k ss k BBBBBB k ss k .',
  '.. kkk KKKKKK kkk ..',
  '.... k KKKKKK k ....',
]
const HEAD_LEFT = [
  '...... kkkkk .....',
  '..... k hhhhh k ....',
  '.... k hh HH hhh k ...',
  '... k hh H hhhhhh k ..',
  '... k hhhhhhhhhh k .',
  '... k ss hhhhhhhh k .',
  '.. k ssss hhhhhhh k .',
  '.. k s k ssss S hhhh k .',
  '.. k s k ssss SS hhh k .',
  '.. k s p sssss hhhh k .',
  '... k S sssss hhh k ..',
]
const TORSO_LEFT = [
  '..... kk SSS kk ....',
  '.... k bbbbbbb k ...',
  '... k bbbbbbbbb k ..',
  '... k bbb k bbbbb k ..',
  '... k bbb k bbbbb k ..',
  '... k ss k BBBBBB k ..',
  '... kkk KKKKKK k ...',
  '.... k KKKKKK k ....',
]
const LEGS_FRONT = [
  '.... k KK kk KK k ....',
  '.... k KK kk KK k ....',
  '.... k KK kk KK k ....',
  '.... k KK kk KK k ....',
  '... kkkk .. kkkk ...',
]
const LEGS_FRONT_STEP = [
  '.... k KK kk KK k ....',
  '.... k KK kk KK k ....',
  '... kkkk . k KK k ....',
  '........ k KK k ....',
  '......... kkkk ...',
]
const LEGS_SIDE = [
  '..... k KKKK k .....',
  '..... k KKKK k .....',
  '..... k KKKK k .....',
  '..... k KKKK k .....',
  '.... kkkkkk ......',
]
const LEGS_SIDE_STEP = [
  '..... k KKKK k .....',
  '..... k KKKK k .....',
  '.... k KK kk KK k ....',
  '... k KK k .. k KK k ...',
  '.. kkkk ... kkkk ...',
]

const frame = (name, ...parts) => rows(name, parts.flat().map((r) => r.replaceAll(' ', '')))

const TEMPLATE = {
  down: frame('down', HEAD_DOWN, TORSO_DOWN, LEGS_FRONT),
  downStep: frame('down step', HEAD_DOWN, TORSO_DOWN, LEGS_FRONT_STEP),
  up: frame('up', HEAD_UP, TORSO_UP, LEGS_FRONT),
  upStep: frame('up step', HEAD_UP, TORSO_UP, LEGS_FRONT_STEP),
  left: frame('left', HEAD_LEFT, TORSO_LEFT, LEGS_SIDE),
  leftStep: frame('left step', HEAD_LEFT, TORSO_LEFT, LEGS_SIDE_STEP),
}

// A look maps template colors to palette colors, e.g. { b: 'r', B: 'R' } for a red shirt.
const recolor = (grid, look) => grid.map((r) => [...r].map((ch) => look[ch] ?? ch).join(''))

// Builds every frame for a character: each direction has a standing frame
// and two walk frames (alternating steps).
export function makeCharacterSprites(look = {}) {
  const t = Object.fromEntries(Object.entries(TEMPLATE).map(([k, g]) => [k, recolor(g, look)]))
  return {
    down: { stand: t.down, walk: [t.downStep, flipX(t.downStep)] },
    up: { stand: t.up, walk: [t.upStep, flipX(t.upStep)] },
    left: { stand: t.left, walk: [t.leftStep, t.leftStep] },
    right: { stand: flipX(t.left), walk: [flipX(t.leftStep), flipX(t.leftStep)] },
  }
}
