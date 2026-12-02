// Who runs the shop: the two clerks side by side (no text, just them), tap one to pick it.
// Used by Nueva partida (splash.js) and ☰ → Ajustes (settingsCard.js).
import { panel } from './draw.js'
import { drawSpriteScaled } from '../engine/sprite.js'
import { buildCharacter } from '../art/characters/index.js'
import { CLERK_LOOKS } from '../art/clerk.js'

const SCALE = 2
const PAD = 3
export const PICKER_H = 32 * SCALE + PAD * 2 // the portraits' height
const BOX_W = 16 * SCALE + PAD * 2
const GAP = 10

const portraits = Object.fromEntries(Object.entries(CLERK_LOOKS).map(([g, look]) => [g, buildCharacter(look)]))

// Draws them centered on cx at y, the picked one framed in blue; returns the tap areas.
export function drawClerkPicker(ctx, cx, y, picked) {
  const hits = []
  const left = Math.round(cx - BOX_W - GAP / 2)
  ;['m', 'f'].forEach((g, i) => {
    const x = left + i * (BOX_W + GAP)
    const on = g === picked
    if (on) panel(ctx, x - 1, y - 1, BOX_W + 2, PICKER_H + 2, 'B', 'B') // a thicker blue frame
    panel(ctx, x, y, BOX_W, PICKER_H, on ? 'c' : 'G', on ? 'B' : 'g')
    const { frames, palette } = portraits[g]
    drawSpriteScaled(ctx, frames.down[0], x + PAD, y + PAD, SCALE, palette)
    hits.push({ rect: { x, y, w: BOX_W, h: PICKER_H }, gender: g })
  })
  return hits
}
