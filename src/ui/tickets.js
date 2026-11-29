// Ticket bar under the top bar: one chip per open job (icon, customer, status color).
// Tapping a chip sends the clerk to where that job needs him next.
import { fill, panel, contains, drawText, textWidth } from './draw.js'
import { drawSprite } from '../engine/sprite.js'
import { JOB_ICONS } from '../art/items.js'
import { BAR_H } from './hud.js'

const CHIP_W = 62
const CHIP_H = 13
// status → chip color: to start (grey), working (blue), ready (green), in the clerk's hands (yellow)
const COLORS = { todo: 'G', queued: 'c', working: 'c', ready: 'v', held: 'y' }

export function createTickets() {
  let chips = [] // { rect, job }
  return {
    // Returns the job whose chip was tapped, or null.
    tap: (px, py) => chips.find((c) => contains(c.rect, px, py))?.job ?? null,
    draw(ctx, jobs) {
      chips = []
      jobs.forEach((job, i) => {
        const r = { x: 2 + i * (CHIP_W + 2), y: BAR_H + 3, w: CHIP_W, h: CHIP_H }
        panel(ctx, r.x, r.y, r.w, r.h, COLORS[job.status] ?? 'G')
        drawSprite(ctx, JOB_ICONS[job.kind], r.x + 3, r.y + 3)
        let name = job.customer.name.split(' ').at(-1)
        while (textWidth(name) > CHIP_W - 16 && name.length > 2) name = name.slice(0, -1)
        drawText(ctx, name, r.x + 13, r.y + 1, 'k')
        if (job.status === 'held') fill(ctx, r.x + r.w - 4, r.y + 2, 2, r.h - 4, 'O')
        chips.push({ rect: r, job })
      })
    },
  }
}
