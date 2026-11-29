// Speech bubble that follows a character's head.
import { drawText, wrapText, textWidth } from '../engine/text.js'
import { PALETTE } from '../art/palette.js'

const MAX_TEXT_WIDTH = 112
const LINE_HEIGHT = 10
const PAD_X = 4
const TAIL = 3

export function createBubble() {
  let lines = null
  let textW = 0
  let timeLeft = null // null = stays until cleared

  return {
    get visible() {
      return lines !== null
    },

    // Show text; duration in seconds, or null to keep it up.
    say(text, duration = null) {
      lines = wrapText(text, MAX_TEXT_WIDTH)
      textW = Math.max(...lines.map((l) => textWidth(l)))
      timeLeft = duration
    },

    clear() {
      lines = null
    },

    update(dt) {
      if (lines && timeLeft !== null && (timeLeft -= dt) <= 0) lines = null
    },

    // (cx, headY): screen point above the head that the tail points at.
    draw(ctx, cx, headY, screenWidth) {
      if (!lines) return
      const w = textW + PAD_X * 2
      const h = lines.length * LINE_HEIGHT + 3
      const x = Math.round(Math.min(Math.max(cx - w / 2, 1), screenWidth - w - 1))
      const y = Math.round(headY - h - TAIL)
      const tx = Math.round(Math.min(Math.max(cx, x + 4), x + w - 5))
      const fill = (px, py, pw, ph, c) => {
        ctx.fillStyle = PALETTE[c]
        ctx.fillRect(px, py, pw, ph)
      }

      // Box with rounded corners.
      fill(x + 1, y, w - 2, h, 'k')
      fill(x, y + 1, w, h - 2, 'k')
      fill(x + 1, y + 1, w - 2, h - 2, 'w')
      // Tail pointing down at the head.
      fill(tx - 1, y + h - 1, 3, 1, 'w')
      fill(tx - 2, y + h, 1, 1, 'k')
      fill(tx - 1, y + h, 3, 1, 'w')
      fill(tx + 2, y + h, 1, 1, 'k')
      fill(tx - 1, y + h + 1, 1, 1, 'k')
      fill(tx, y + h + 1, 1, 1, 'w')
      fill(tx + 1, y + h + 1, 1, 1, 'k')
      fill(tx, y + h + 2, 1, 1, 'k')

      lines.forEach((line, i) => drawText(ctx, line, x + PAD_X, y + i * LINE_HEIGHT, 'k'))
    },
  }
}
