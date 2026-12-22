// Plotter minigame: press Imprimir, watch the long sheet come out, then roll it up by dragging
// it upward. Its rolls are loaded by feeding (minigames/paperFeed.js); their gauges show here.
import { fill, panel, button, buttonRect, contains, drawText, textWidth } from '../ui/draw.js'
import { drawPaperGauge } from '../ui/paperGauge.js'
import { drawInkGauge } from '../ui/inkGauge.js'

const HEIGHT = 300
const PRINT_TIME = 2.5
const SHEET_MAX = 130
const HINTS = {
  press: 'Presione Imprimir.',
  printing: 'Imprimiendo...',
  roll: 'Enrolle el papel hacia arriba.',
  done: '¡Listo!',
}

// kind: 'plano' | 'lona'; qty: how many.
// mode: 'load' (Imprimir, then the plotter prints by itself), 'roll' (roll up the finished
// sheet when collecting), or 'full' (everything). paper: its rolls ({ plano, lona }), for the gauges.
export function createPlotGame(screen, { kind, qty, mode = 'full', paper = null, ink = null, onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const body = { x: 10, y: oy + 30, w: W - 20, h: ink ? 54 : 44 } // a row more for the ink gauges
  const holder = { x: 30, y: body.y + body.h + 4, w: W - 60, h: 14 }
  const ROLL = { w: W - 60, h: 14 }
  const sheetX = 22, sheetW = W - 44, sheetTop = body.y + body.h - 4

  let step = mode === 'roll' ? 'roll' : 'press'
  const roll = { x: holder.x, y: holder.y } // the loaded roll, on its holder
  let sheet = mode === 'roll' ? SHEET_MAX : 0 // length out of the machine
  let rolled = 0 // how much is rolled back up (0..1)
  let drag = null
  let t = 0
  let time = 0
  let printBtn = null

  function pointer(e) {
    if (e.type === 'down') {
      if (step === 'press' && printBtn && contains(printBtn, e.x, e.y)) {
        step = 'printing'
        if (mode === 'load') {
          step = 'finished'
          onDone()
        }
      }
      else if (step === 'roll' && contains({ x: sheetX, y: sheetTop, w: sheetW, h: sheet + 10 }, e.x, e.y)) drag = { what: 'sheet', y0: e.y, start: rolled }
    } else if (e.type === 'move' && drag) {
      // Wherever you grab it, pulling it up to the holder (or a good pull) rolls it all.
      rolled = Math.min(1, Math.max(drag.start, drag.start + ((1 - drag.start) * (drag.y0 - e.y)) / Math.min(60, Math.max(30, drag.y0 - sheetTop - 5))))
    } else if (e.type === 'up' && drag) {
      if (rolled > 0.9) {
        rolled = 1
        step = 'done'
        t = 0
      }
      drag = null
    }
  }

  function update(dt) {
    time += dt
    if (step === 'printing') {
      t += dt
      sheet = Math.round(SHEET_MAX * Math.min(1, t / PRINT_TIME))
      if (t >= PRINT_TIME) step = 'roll'
    }
    if (step === 'done' && (t += dt) > 0.6) {
      step = 'finished'
      onDone()
    }
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    const hint = HINTS[step] ?? ''
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 6, 'w')

    // Plotter body, holder and panel.
    panel(ctx, body.x, body.y, body.w, body.h, 'K')
    fill(ctx, body.x + 1, body.y + 1, body.w - 2, 3, 'g')
    fill(ctx, body.x + 12, body.y + body.h - 8, body.w - 24, 3, 'k')
    panel(ctx, holder.x - 4, holder.y - 2, holder.w + 8, holder.h + 4, 'g')
    printBtn = null
    if (step === 'press') {
      printBtn = buttonRect('Imprimir', 0, body.y + 10)
      printBtn.x = body.x + body.w - printBtn.w - 8
      button(ctx, printBtn, 'v')
    }
    if (paper) {
      const half = Math.floor((body.w - 24) / 2)
      drawPaperGauge(ctx, body.x + 8, body.y + 24, half - 4, 'plano', paper.plano ?? 0, 'w')
      drawPaperGauge(ctx, body.x + 16 + half, body.y + 24, half - 4, 'lona', paper.lona ?? 0, 'w')
    }
    if (ink) drawInkGauge(ctx, body.x + 8, body.y + 34, body.w - 16, ink.label, ink.levels, ink.colors, 'w')
    drawText(ctx, `${qty} ${kind === 'plano' ? (qty === 1 ? 'plano' : 'planos') : 'lona'}`, body.x + 8, body.y + 10, 'w', { bold: true })

    // The paper roll (on the floor, then on the holder; a tube once rolled up).
    if (step !== 'done' && step !== 'finished') {
      panel(ctx, roll.x, roll.y, ROLL.w, ROLL.h, 'w')
      fill(ctx, roll.x + 2, roll.y + 3, ROLL.w - 4, 2, 'G')
    } else {
      panel(ctx, sheetX, sheetTop, sheetW, 10, kind === 'plano' ? 'B' : 'w')
      fill(ctx, sheetX + 2, sheetTop + 3, sheetW - 4, 2, kind === 'plano' ? 'c' : 'r')
    }

    // The printed sheet coming out in front of the roll (shorter as it's rolled up).
    const out = Math.round(sheet * (1 - rolled))
    if (out > 0) {
      const sy = sheetTop
      fill(ctx, sheetX, sy, sheetW, out, kind === 'plano' ? 'B' : 'w')
      if (kind === 'plano') {
        // blueprint lines
        for (let y = 6; y < out; y += 12) fill(ctx, sheetX + 8, sy + y, sheetW - 16, 1, 'c')
        for (let x = 20; x < sheetW - 10; x += 30) fill(ctx, sheetX + x, sy, 1, out, 'c')
      } else {
        fill(ctx, sheetX, sy, sheetW, Math.min(out, 6), 'r')
        if (out > 40) drawText(ctx, '¡Felicidades!', sheetX + Math.floor((sheetW - textWidth('¡Felicidades!', { bold: true })) / 2), sy + 26, 'r', { bold: true })
        for (let x = 10; x < sheetW - 12; x += 22) if (out > 60) fill(ctx, sheetX + x, sy + 46, 8, 10, ['y', 'b', 'v', 'P'][(x / 22) % 4 | 0])
      }
      fill(ctx, sheetX, sy + out - 1, sheetW, 1, 'G')
    }

  }

  // What to touch now and where it goes (see guide.js).
  function guide() {
    const dragging = drag !== null
    if (step === 'press') return { touch: printBtn ? [printBtn] : [] }
    if (step === 'roll') return { touch: [{ x: sheetX, y: sheetTop, w: sheetW, h: Math.max(10, Math.round(sheet * (1 - rolled))) }], goal: [{ x: sheetX, y: sheetTop, w: sheetW, h: 10 }], dragging, over: rolled > 0.9, arrow: 'up' }
    return { busy: true }
  }

  return { pointer, update, draw, guide, inspect: () => ({ step, roll, holder, printBtn, sheetTop, sheetX, sheetW }) }
}
