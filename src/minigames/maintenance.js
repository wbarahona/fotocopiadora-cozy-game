// Maintenance minigame: a few quick tasks depending on the machine (MAINTENANCE_TASKS):
//   wipe: rub the dirt spots off the glass        toner: old cartridge out, new one in
//   jam:  pull the stuck sheet out of the rollers  chad:  empty the tray of punched bits
import { fill, panel, contains, drawText, textWidth } from '../ui/draw.js'

const HEIGHT = 300
const HINTS = {
  wipe: 'Limpie las manchas del vidrio.',
  tonerOut: 'Saque el cartucho viejo.',
  tonerIn: 'Ponga el cartucho nuevo.',
  jam: 'Jale el papel trabado hacia abajo.',
  chad: 'Vacíe la bandeja en la basura.',
  done: '¡Quedó como nueva!',
}

// tasks: list of task names; name: the machine (shown on top).
export function createMaintenanceGame(screen, { tasks, name, onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const glass = { x: 26, y: oy + 50, w: W - 52, h: 110 }
  const slot = { x: 56, y: oy + 80, w: 80, h: 22 }
  const bin = { x: 14, y: oy + 220, w: 40, h: 46 }
  const rollers = { x: 26, y: oy + 80, w: W - 52, h: 16 }
  const trayHome = { x: 56, y: oy + 90 }
  const TRAY = { w: 80, h: 34 }

  let index = 0
  let step = null
  let drag = null
  let t = 0
  let time = 0
  let spots = []
  let oldCart = null
  let newCart = null
  let jamPull = 0
  let tray = null

  function startTask() {
    const task = tasks[index]
    if (!task) {
      step = 'done'
      t = 0
      return
    }
    if (task === 'wipe') {
      step = 'wipe'
      spots = [[0.2, 0.3], [0.5, 0.2], [0.75, 0.45], [0.35, 0.7], [0.65, 0.8], [0.15, 0.85]].map(([fx, fy]) => ({
        x: glass.x + fx * glass.w, y: glass.y + fy * glass.h,
      }))
    } else if (task === 'toner') {
      step = 'tonerOut'
      oldCart = { x: slot.x + 2, y: slot.y + 3 }
      newCart = { x: W - 96, y: oy + 232 }
    } else if (task === 'jam') {
      step = 'jam'
      jamPull = 0
    } else if (task === 'chad') {
      step = 'chad'
      tray = { ...trayHome, full: true }
    }
  }
  const next = () => {
    index++
    startTask()
  }
  startTask()

  const CART = { w: 76, h: 16 }

  function pointer(e) {
    if (e.type === 'down') {
      if (step === 'wipe') drag = { what: 'rag' }
      else if (step === 'tonerOut' && contains({ ...oldCart, ...CART }, e.x, e.y)) drag = { what: 'old', ox: e.x - oldCart.x, oy: e.y - oldCart.y }
      else if (step === 'tonerIn' && contains({ ...newCart, ...CART }, e.x, e.y)) drag = { what: 'new', ox: e.x - newCart.x, oy: e.y - newCart.y }
      else if (step === 'jam' && contains({ x: rollers.x + 20, y: rollers.y + rollers.h, w: rollers.w - 40, h: 50 + jamPull }, e.x, e.y)) drag = { what: 'jam', y0: e.y, start: jamPull }
      else if (step === 'chad' && contains({ ...tray, ...TRAY }, e.x, e.y)) drag = { what: 'tray', ox: e.x - tray.x, oy: e.y - tray.y }
    }
    if ((e.type === 'move' || e.type === 'down') && drag) {
      if (drag.what === 'rag') spots = spots.filter((s) => Math.hypot(s.x - e.x, s.y - e.y) > 10)
      else if (drag.what === 'old') oldCart = { x: e.x - drag.ox, y: e.y - drag.oy }
      else if (drag.what === 'new') newCart = { x: e.x - drag.ox, y: e.y - drag.oy }
      else if (drag.what === 'jam') jamPull = Math.max(drag.start, drag.start + (e.y - drag.y0))
      else if (drag.what === 'tray') tray = { ...tray, x: e.x - drag.ox, y: e.y - drag.oy }
    }
    if (e.type === 'up' && drag) {
      if (drag.what === 'rag' && !spots.length) next()
      else if (drag.what === 'old') {
        if (contains(bin, oldCart.x + CART.w / 2, oldCart.y + CART.h / 2) || oldCart.y > slot.y + 50) {
          oldCart = null
          step = 'tonerIn'
        } else oldCart = { x: slot.x + 2, y: slot.y + 3 }
      } else if (drag.what === 'new') {
        if (contains(slot, newCart.x + CART.w / 2, newCart.y + CART.h / 2)) {
          newCart = null
          next()
        } else newCart = { x: W - 96, y: oy + 232 }
      } else if (drag.what === 'jam') {
        if (jamPull > 60) next()
      } else if (drag.what === 'tray') {
        if (contains(bin, tray.x + TRAY.w / 2, tray.y + TRAY.h / 2)) tray.full = false
        if (!tray.full) next()
        else tray = { ...trayHome, full: true }
      }
      drag = null
    }
  }

  function update(dt) {
    time += dt
    if (step === 'done' && (t += dt) > 0.7) {
      step = 'finished'
      onDone()
    }
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    drawText(ctx, name, Math.floor((W - textWidth(name, { bold: true })) / 2), oy + 4, 'G', { bold: true })
    const hint = HINTS[step] ?? ''
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 16, 'w')

    // Trash bin (used by toner and chad).
    if (step === 'tonerOut' || step === 'chad') {
      panel(ctx, bin.x, bin.y, bin.w, bin.h, 'g')
      fill(ctx, bin.x - 2, bin.y, bin.w + 4, 4, 'G')
      for (let x = bin.x + 6; x < bin.x + bin.w - 4; x += 8) fill(ctx, x, bin.y + 8, 2, bin.h - 12, 'K')
    }

    if (step === 'wipe') {
      panel(ctx, glass.x - 3, glass.y - 3, glass.w + 6, glass.h + 6, 'K')
      fill(ctx, glass.x, glass.y, glass.w, glass.h, 'c')
      for (const s of spots) {
        fill(ctx, s.x - 5, s.y - 3, 10, 6, 'D')
        fill(ctx, s.x - 3, s.y - 5, 6, 10, 'D')
        fill(ctx, s.x - 2, s.y - 2, 3, 2, 'd')
      }
      drawText(ctx, `${spots.length}`, glass.x + glass.w - 12, glass.y + glass.h + 6, 'G', { bold: true })
    }

    if (step === 'tonerOut' || step === 'tonerIn') {
      panel(ctx, slot.x - 6, slot.y - 6, slot.w + 12, slot.h + 12, 'G')
      fill(ctx, slot.x, slot.y, slot.w, slot.h, 'k')
      if (oldCart) {
        panel(ctx, oldCart.x, oldCart.y, CART.w, CART.h, 'K')
        fill(ctx, oldCart.x + 4, oldCart.y + 4, 20, 3, 'D') // dusty
      }
      if (newCart) {
        panel(ctx, newCart.x, newCart.y, CART.w, CART.h, 'b')
        fill(ctx, newCart.x + 4, newCart.y + 4, 30, 3, 'c')
      }
    }

    if (step === 'jam') {
      panel(ctx, rollers.x - 4, rollers.y - 10, rollers.w + 8, rollers.h + 14, 'G')
      fill(ctx, rollers.x, rollers.y, rollers.w, 6, 'K')
      fill(ctx, rollers.x, rollers.y + 8, rollers.w, 6, 'K')
      // the crumpled sheet, pulled down as you drag
      const sy = rollers.y + rollers.h - 2 + jamPull
      for (let i = 0; i < 5; i++) fill(ctx, rollers.x + 24 + (i % 2) * 3, sy - 20 + i * 12, rollers.w - 54, 12, i % 2 ? 'G' : 'w')
    }

    if (step === 'chad') {
      panel(ctx, tray.x, tray.y, TRAY.w, TRAY.h, 'g')
      if (tray.full) for (let i = 0; i < 40; i++) fill(ctx, tray.x + 4 + ((i * 17) % (TRAY.w - 8)), tray.y + 4 + ((i * 7) % (TRAY.h - 8)), 2, 2, 'w')
    }
  }

  // What to touch now and where it goes (see guide.js).
  function guide() {
    const dragging = drag !== null
    const inBin = (p, size) => contains(bin, p.x + size.w / 2, p.y + size.h / 2)
    if (step === 'wipe') {
      const left = spots.map((s) => ({ x: s.x - 5, y: s.y - 5, w: 10, h: 10 }))
      return { touch: left, goal: dragging ? left : [], dragging }
    }
    if (step === 'tonerOut') return { touch: [{ ...oldCart, ...CART }], goal: [bin], dragging, over: inBin(oldCart, CART) || oldCart.y > slot.y + 50 }
    if (step === 'tonerIn') return { touch: [{ ...newCart, ...CART }], goal: [slot], dragging, over: contains(slot, newCart.x + CART.w / 2, newCart.y + CART.h / 2) }
    if (step === 'jam') {
      const top = rollers.y + rollers.h
      return { touch: [{ x: rollers.x + 24, y: top + 1, w: rollers.w - 51, h: 37 + jamPull }], goal: [{ x: rollers.x + 24, y: top + 100, w: rollers.w - 51, h: 8 }], dragging, over: jamPull > 60, arrow: 'down' }
    }
    if (step === 'chad') return { touch: [{ ...tray, ...TRAY }], goal: [bin], dragging, over: inBin(tray, TRAY) }
    return { busy: true }
  }

  return { pointer, update, draw, guide, inspect: () => ({ step, glass, spots, slot, bin, oldCart, newCart, rollers, tray, CART, TRAY }) }
}
