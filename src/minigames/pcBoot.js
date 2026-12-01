// The Chinese compu takes its time every time you use it: a boot screen, then onDone().
import { fill, panel, drawText, textWidth } from '../ui/draw.js'
import { drawLidBrand } from '../art/brands.js'

const BOOT_TIME = 1.6

export function createPcBoot(screen, { onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - 300) / 2))
  const m = { x: 14, y: oy + 40, w: W - 28, h: 130 }
  let t = 0
  let done = false
  return {
    pointer() {},
    guide: () => ({ busy: true }),
    update(dt) {
      t += dt
      if (t < BOOT_TIME || done) return
      done = true
      onDone()
    },
    draw(ctx) {
      fill(ctx, 0, 0, W, screen.height, 'k')
      const hint = 'Ya mero enciende...'
      drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 12, 'w')
      panel(ctx, m.x - 6, m.y - 6, m.w + 12, m.h + 16, 'f')
      fill(ctx, m.x, m.y, m.w, m.h, 'N')
      fill(ctx, m.x, m.y + ((t * 60) % m.h), m.w, 1, 'K') // an old tube's flicker
      drawLidBrand(ctx, 'barata', { x: m.x, y: m.y, w: m.w, h: m.h }, m.h - 30)
      panel(ctx, m.x + 22, m.y + m.h - 40, m.w - 44, 12, 'k', 'G')
      // It gets stuck halfway, like they do.
      const k = Math.min(1, t / BOOT_TIME)
      const shown = k < 0.35 ? k : k < 0.7 ? 0.35 : (k - 0.7) / 0.3 * 0.65 + 0.35
      const n = Math.floor(shown * ((m.w - 48) / 8))
      for (let i = 0; i < n; i++) fill(ctx, m.x + 25 + i * 8, m.y + m.h - 37, 6, 6, 'v')
      panel(ctx, W / 2 - 24, m.y + m.h + 10, 48, 12, 'e')
    },
  }
}
