// Maintenance minigame: a few quick tasks depending on the machine (MAINTENANCE_TASKS):
//   wipe: rub the dirt spots off the glass        rollers: rub the smudges off the turning rollers
//   jam:  pull the stuck sheet out of the rollers  chad:  empty the tray of punched bits
import { fill, panel, contains, drawText, textWidth } from '../ui/draw.js'

const HEIGHT = 300
const HINTS = {
  wipe: 'Limpie las manchas del vidrio.',
  rollers: 'Limpie los rodillos mientras giran.',
  jam: 'Jale el papel trabado hacia abajo.',
  chad: 'Vacíe la bandeja en la basura.',
  done: '¡Quedó como nueva!',
}

// tasks: list of task names; name: the machine (shown on top).
export function createMaintenanceGame(screen, { tasks, name, onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const glass = { x: 26, y: oy + 50, w: W - 52, h: 110 }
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
  let smudges = [] // on the turning rollers: { at (0..1 along), row }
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
    } else if (task === 'rollers') {
      step = 'rollers'
      smudges = [[0.1, 0], [0.45, 0], [0.8, 0], [0.25, 1], [0.6, 1], [0.95, 1]].map(([at, row]) => ({ at, row }))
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

  // The rollers turn, so the smudges slide along them and wrap around.
  const ROLL_SPEED = 0.12 // of the width per second
  const turning = { x: 26, y: oy + 90, w: W - 52 }
  const rowY = (row) => turning.y + row * 40
  const smudgeAt = (s) => ({ x: turning.x + 4 + (((s.at + time * ROLL_SPEED) % 1) * (turning.w - 16)), y: rowY(s.row) + 4 })

  function pointer(e) {
    if (e.type === 'down') {
      if (step === 'wipe') drag = { what: 'rag' }
      else if (step === 'rollers') drag = { what: 'cloth' }
      else if (step === 'jam' && contains({ x: rollers.x + 20, y: rollers.y + rollers.h, w: rollers.w - 40, h: 50 + jamPull }, e.x, e.y)) drag = { what: 'jam', y0: e.y, start: jamPull }
      else if (step === 'chad' && contains({ ...tray, ...TRAY }, e.x, e.y)) drag = { what: 'tray', ox: e.x - tray.x, oy: e.y - tray.y }
    }
    if ((e.type === 'move' || e.type === 'down') && drag) {
      if (drag.what === 'rag') spots = spots.filter((s) => Math.hypot(s.x - e.x, s.y - e.y) > 10)
      else if (drag.what === 'cloth') smudges = smudges.filter((s) => {
        const p = smudgeAt(s)
        return Math.hypot(p.x + 4 - e.x, p.y + 4 - e.y) > 11
      })
      else if (drag.what === 'jam') jamPull = Math.max(drag.start, drag.start + (e.y - drag.y0))
      else if (drag.what === 'tray') tray = { ...tray, x: e.x - drag.ox, y: e.y - drag.oy }
    }
    if (e.type === 'up' && drag) {
      if (drag.what === 'rag' && !spots.length) next()
      else if (drag.what === 'cloth' && !smudges.length) next()
      else if (drag.what === 'jam') {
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

    // Trash bin (used by chad).
    if (step === 'chad') {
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

    if (step === 'rollers') {
      panel(ctx, turning.x - 6, turning.y - 8, turning.w + 12, 72, 'G')
      for (const row of [0, 1]) {
        const y = rowY(row)
        panel(ctx, turning.x, y, turning.w, 16, 'K')
        // Light lines that slide along: the roller turning.
        const shift = Math.floor(time * ROLL_SPEED * (turning.w - 16)) % 10
        for (let x = turning.x + 2 + shift; x < turning.x + turning.w - 2; x += 10) fill(ctx, x, y + 2, 2, 12, 'g')
        fill(ctx, turning.x - 4, y + 6, 4, 4, 'k') // axle ends
        fill(ctx, turning.x + turning.w, y + 6, 4, 4, 'k')
      }
      for (const s of smudges) {
        const p = smudgeAt(s)
        fill(ctx, p.x, p.y + 1, 8, 6, 'D')
        fill(ctx, p.x + 1, p.y, 6, 8, 'D')
        fill(ctx, p.x + 2, p.y + 2, 3, 2, 'd')
      }
      drawText(ctx, `${smudges.length}`, turning.x + turning.w - 12, rowY(1) + 24, 'G', { bold: true })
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
    if (step === 'rollers') {
      const left = smudges.map((s) => ({ ...smudgeAt(s), w: 8, h: 8 }))
      return { touch: left, goal: dragging ? left : [], dragging }
    }
    if (step === 'jam') {
      const top = rollers.y + rollers.h
      return { touch: [{ x: rollers.x + 24, y: top + 1, w: rollers.w - 51, h: 37 + jamPull }], goal: [{ x: rollers.x + 24, y: top + 100, w: rollers.w - 51, h: 8 }], dragging, over: jamPull > 60, arrow: 'down' }
    }
    if (step === 'chad') return { touch: [{ ...tray, ...TRAY }], goal: [bin], dragging, over: inBin(tray, TRAY) }
    return { busy: true }
  }

  return { pointer, update, draw, guide, inspect: () => ({ step, glass, spots, bin, smudges: smudges.map(smudgeAt), rollers, tray, TRAY }) }
}
