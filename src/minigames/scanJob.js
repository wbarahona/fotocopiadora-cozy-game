// Scanner minigame: paper to the glass corner, close the lid, press Escanear on the PC,
// then drag the file into the customer's USB.
import { sfx } from '../audio/audio.js'
import { fill, panel, button, buttonRect, contains, drawText, textWidth } from '../ui/draw.js'

const HEIGHT = 300
const SCAN_TIME = 1.2
const HINTS = {
  place: 'Ponga el papel en la esquina.',
  close: 'Toque la tapa para cerrarla.',
  press: 'Presione Escanear.',
  scanning: 'Escaneando...',
  save: 'Arrastre el archivo a la USB.',
  done: '¡Listo!',
}

export function createScanGame(screen, { pages, onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const body = { x: 22, y: oy + 22, w: W - 44, h: 88 }
  const glass = { x: 32, y: oy + 34, w: W - 64, h: 60 }
  const lid = { x: body.x, y: body.y, w: body.w, h: 10 }
  const monitor = { x: 22, y: oy + 124, w: W - 44, h: 96 }
  const PAPER = { w: 36, h: 46 }
  const home = { x: Math.floor((W - PAPER.w) / 2), y: oy + 236 }
  const corner = { x: glass.x + 2, y: glass.y + 2 }
  const usbFolder = { x: monitor.x + monitor.w - 44, y: monitor.y + 30, w: 34, h: 30 }

  let step = 'place'
  let paper = { ...home }
  let file = { x: monitor.x + 14, y: monitor.y + 32 }
  let drag = null
  let closed = false
  let t = 0
  let time = 0
  let scanBtn = null

  function pointer(e) {
    if (e.type === 'down') {
      if (step === 'place' && contains({ ...paper, ...PAPER }, e.x, e.y)) drag = { what: 'paper', ox: e.x - paper.x, oy: e.y - paper.y }
      else if (step === 'close' && contains({ ...lid, h: body.h }, e.x, e.y)) {
        closed = true
        step = 'press'
      } else if (step === 'press' && scanBtn && contains(scanBtn, e.x, e.y)) {
        step = 'scanning'
        sfx('scan')
      }
      else if (step === 'save' && contains({ ...file, w: 24, h: 28 }, e.x, e.y)) drag = { what: 'file', ox: e.x - file.x, oy: e.y - file.y }
    } else if (e.type === 'move' && drag) {
      const p = { x: e.x - drag.ox, y: e.y - drag.oy }
      if (drag.what === 'paper') paper = p
      else file = p
    } else if (e.type === 'up' && drag) {
      if (drag.what === 'paper') {
        if (contains(glass, paper.x + PAPER.w / 2, paper.y + PAPER.h / 2)) {
          paper = { ...corner }
          step = 'close'
        } else paper = { ...home }
      } else if (contains(usbFolder, file.x + 12, file.y + 14)) {
        step = 'done'
        t = 0
      } else file = { x: monitor.x + 14, y: monitor.y + 32 }
      drag = null
    }
  }

  function update(dt) {
    time += dt
    if (step === 'scanning' && (t += dt) >= SCAN_TIME) {
      step = 'save'
      t = 0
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

    // Scanner seen from above: glass with the corner arrow; the lid covers it when closed.
    panel(ctx, body.x, body.y, body.w, body.h, 'G')
    panel(ctx, glass.x - 2, glass.y - 2, glass.w + 4, glass.h + 4, 'K')
    fill(ctx, glass.x, glass.y, glass.w, glass.h, 'c')
    for (let i = 0; i < 5; i++) fill(ctx, glass.x - 2 + i, glass.y - 2 + i, 1, 1, 'y')
    if (!drag || drag.what !== 'paper') drawPaper(ctx)
    if (closed) {
      panel(ctx, body.x + 4, body.y + 4, body.w - 8, body.h - 12, 'g')
      fill(ctx, body.x + 5, body.y + 5, body.w - 10, 2, 'G')
      if (step === 'scanning') {
        const lx = glass.x + Math.round((t / SCAN_TIME) * (glass.w - 4))
        fill(ctx, lx - 3, body.y + body.h - 8, 12, 3, 'y')
        fill(ctx, lx, body.y + body.h - 8, 6, 2, 'w')
      }
    } else if (step === 'close' && Math.floor(time * 2.5) % 2) fill(ctx, body.x, body.y, body.w, 2, 'y')

    // PC screen with the scan button, the file and the USB folder.
    panel(ctx, monitor.x - 3, monitor.y - 3, monitor.w + 6, monitor.h + 6, 'K')
    fill(ctx, monitor.x, monitor.y, monitor.w, monitor.h, 'C')
    fill(ctx, monitor.x, monitor.y, monitor.w, 11, 'b')
    drawText(ctx, 'Escáner', monitor.x + 4, monitor.y + 1, 'w', { bold: true })
    scanBtn = null
    if (step === 'press' || step === 'place' || step === 'close') {
      scanBtn = buttonRect('Escanear', 0, monitor.y + 40)
      scanBtn.x = monitor.x + Math.floor((monitor.w - scanBtn.w) / 2)
      button(ctx, scanBtn, step === 'press' ? 'v' : 'g')
    }
    if (step === 'scanning') {
      fill(ctx, monitor.x + 14, monitor.y + 46, monitor.w - 28, 6, 'G')
      fill(ctx, monitor.x + 14, monitor.y + 46, Math.round((monitor.w - 28) * (t / SCAN_TIME)), 6, 'v')
    }
    if (step === 'save' || step === 'done') {
      panel(ctx, usbFolder.x, usbFolder.y + 6, usbFolder.w, usbFolder.h - 6, 'y')
      fill(ctx, usbFolder.x, usbFolder.y + 2, 14, 6, 'y')
      drawText(ctx, 'USB', usbFolder.x + 8, usbFolder.y + 12, 'k', { bold: true })
      if (step === 'save') {
        panel(ctx, file.x + 4, file.y, 18, 22, 'w')
        for (let i = 0; i < 4; i++) fill(ctx, file.x + 7, file.y + 4 + i * 4, 12, 1, 'G')
        drawText(ctx, `${pages} pág.`, file.x, file.y + 23, 'w')
      }
    }
    if (drag?.what === 'paper') drawPaper(ctx)
  }

  // In your hand the text faces up; on the glass it's face down (blank, text faintly showing through).
  function drawPaper(ctx) {
    if (closed && step !== 'place') return
    panel(ctx, paper.x, paper.y, PAPER.w, PAPER.h, 'w')
    if (step !== 'place') {
      for (let i = 0; i < 6; i++) fill(ctx, paper.x + (i % 2 ? 8 : 4), paper.y + 12 + i * 5, PAPER.w - (i % 2 ? 12 : 8), 1, 'e')
      return
    }
    fill(ctx, paper.x + 4, paper.y + 4, PAPER.w - 8, 3, 'B')
    for (let i = 0; i < 6; i++) fill(ctx, paper.x + 4, paper.y + 12 + i * 5, PAPER.w - (i % 2 ? 12 : 8), 1, 'G')
  }

  return { pointer, update, draw, inspect: () => ({ step, paper, home, glass, lid, scanBtn, file, usbFolder }) }
}
