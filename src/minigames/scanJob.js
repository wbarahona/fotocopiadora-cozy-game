// Scanner minigame: paper to the glass corner, pull the lid down, press Escanear on the PC,
// lift the lid, take the paper off the glass, then drag the file into the customer's USB.
// On the PC, the brand's program (a wink at real scanner drivers): preview on the left,
// numbered steps on the right.
import { sfx } from '../audio/audio.js'
import { fill, panel, button, buttonRect, contains, drawText, textWidth } from '../ui/draw.js'
import { drawLidBrand } from '../art/brands.js'
import { drawTaskbar, drawWindow, TASKBAR_H } from './pcScreen.js'

const HEIGHT = 300
const SCAN_SECONDS = 1.2
const SLOW_SECONDS = 3 // the Chinese one
const HINTS = {
  place: 'Ponga el papel en la esquina.',
  close: 'Baje la tapa.',
  press: 'Presione Escanear.',
  scanning: 'Escaneando...',
  open: 'Suba la tapa.',
  out: 'Saque el papel del vidrio.',
  save: 'Arrastre el archivo a la USB.',
  done: '¡Listo!',
}

// model: the machine scanning (its brand is on the lid and the program). time: the game's time, for the PC's taskbar.
export function createScanGame(screen, { pages, model, time: clockText = '', onDone }) {
  const W = screen.width
  const brand = model?.brand ?? 'Kanon'
  const SCAN_TIME = model?.slow ? SLOW_SECONDS : SCAN_SECONDS
  const program = brand === 'barata' ? 'Escáner chino' : `${brand.split(' ')[0]} Escáner`
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const body = { x: 22, y: oy + 24, w: W - 44, h: 84 }
  const glass = { x: 32, y: oy + 34, w: W - 64, h: 60 }
  const hingeY = body.y
  const LID_MAX = 80
  const monitor = { x: 8, y: oy + 118, w: W - 16, h: 112 }
  const win = { x: monitor.x + 2, y: monitor.y + 2, w: monitor.w - 4, h: monitor.h - TASKBAR_H - 4 }
  const preview = { x: win.x + 4, y: win.y + 15, w: 64, h: win.h - 19 }
  const steps = { x: preview.x + preview.w + 5, y: win.y + 14 }
  const PAPER = { w: 36, h: 46 }
  const FILE = { w: 36, h: 46 } // the scanned page in the preview
  const home = { x: Math.floor((W - PAPER.w) / 2), y: oy + 238 }
  const corner = { x: glass.x + 2, y: glass.y + 2 }
  const usbFolder = { x: win.x + win.w - 38, y: win.y + 62, w: 34, h: 30 }
  const fileHome = { x: preview.x + Math.floor((preview.w - FILE.w) / 2), y: preview.y + 6 }

  let step = 'place'
  let paper = { ...home }
  let file = { ...fileHome }
  let drag = null // { what: 'paper' | 'lid' | 'file', ox, oy, startLid }
  let lid = 0 // 0 open … 1 closed
  let t = 0
  let time = 0
  let scanBtn = null

  const lidHandle = () => ({ x: Math.floor(W / 2) - 24, y: hingeY + Math.round(LID_MAX * lid) - 8, w: 48, h: 16 })

  function pointer(e) {
    if (e.type === 'down') {
      if ((step === 'place' || step === 'out') && contains({ ...paper, ...PAPER }, e.x, e.y)) drag = { what: 'paper', ox: e.x - paper.x, oy: e.y - paper.y }
      else if ((step === 'close' || step === 'open') && contains(lidHandle(), e.x, e.y)) drag = { what: 'lid', oy: e.y, startLid: lid }
      else if (step === 'press' && scanBtn && contains(scanBtn, e.x, e.y)) {
        step = 'scanning'
        t = 0
        sfx('scan')
      } else if (step === 'save' && contains({ ...file, ...FILE }, e.x, e.y)) drag = { what: 'file', ox: e.x - file.x, oy: e.y - file.y }
    } else if (e.type === 'move' && drag) {
      if (drag.what === 'lid') lid = Math.min(1, Math.max(0, drag.startLid + (e.y - drag.oy) / LID_MAX))
      else if (drag.what === 'paper') paper = { x: e.x - drag.ox, y: e.y - drag.oy }
      else file = { x: e.x - drag.ox, y: e.y - drag.oy }
    } else if (e.type === 'up' && drag) {
      const onGlass = contains(glass, paper.x + PAPER.w / 2, paper.y + PAPER.h / 2)
      if (drag.what === 'lid') {
        lid = lid > 0.6 ? 1 : 0
        sfx('tap')
        if (step === 'close' && lid === 1) step = 'press'
        else if (step === 'open' && lid === 0) step = 'out'
      } else if (drag.what === 'paper') {
        paper = { ...(onGlass ? corner : home) }
        if (step === 'place' && onGlass) step = 'close'
        else if (step === 'out' && !onGlass) step = 'save'
      } else if (contains(usbFolder, e.x, e.y) || contains(usbFolder, file.x + FILE.w / 2, file.y + FILE.h / 2)) {
        step = 'done'
        t = 0
        sfx('tap')
      } else file = { ...fileHome }
      drag = null
    }
  }

  function update(dt) {
    time += dt
    if (step === 'scanning' && (t += dt) >= SCAN_TIME) {
      step = 'open'
      t = 0
    }
    if (step === 'done' && (t += dt) > 0.6) {
      step = 'finished'
      onDone()
    }
  }

  function drawScanner(ctx) {
    panel(ctx, body.x, body.y, body.w, body.h, 'G')
    panel(ctx, glass.x - 2, glass.y - 2, glass.w + 4, glass.h + 4, 'K')
    fill(ctx, glass.x, glass.y, glass.w, glass.h, 'c')
    fill(ctx, glass.x, glass.y + glass.h - 14, glass.w, 14, 'C')
    for (let i = 0; i < 5; i++) {
      fill(ctx, glass.x - 2 + i, glass.y - 2 + i, 1, 1, 'y') // arrow into the corner
      fill(ctx, glass.x - 1 + i, glass.y - 2, 1, 1, 'y')
      fill(ctx, glass.x - 2, glass.y - 1 + i, 1, 1, 'y')
    }
    if (!drag || drag.what !== 'paper') drawPaper(ctx)

    // The lid hangs from the hinge, like the copier's.
    const lidH = Math.round(LID_MAX * lid)
    fill(ctx, body.x + 4, hingeY - 4, body.w - 8, 5, 'K')
    if (lidH > 0) {
      panel(ctx, body.x + 4, hingeY, body.w - 8, lidH + 2, 'g')
      fill(ctx, body.x + 5, hingeY + 1, body.w - 10, 2, 'G')
      drawLidBrand(ctx, brand, { x: body.x + 4, y: hingeY, w: body.w - 8, h: lidH + 1 }, LID_MAX)
    }
    const hd = lidHandle()
    panel(ctx, hd.x, hd.y + 4, hd.w, 8, 'K')
    if (step !== 'scanning') return
    // The light sweeps under the lid and leaks around it.
    const lx = glass.x + Math.round((t / SCAN_TIME) * (glass.w - 8))
    fill(ctx, lx + 2, hingeY + 2, 4, lidH - 2, 'G')
    fill(ctx, lx + 3, hingeY + 2, 2, lidH - 2, 'w')
    for (const [y0, dir] of [[hingeY - 1, -1], [hingeY + lidH + 2, 1]]) {
      fill(ctx, lx - 6, y0 + dir * 2, 20, 1, 'y')
      fill(ctx, lx - 3, y0 + dir, 14, 1, 't')
      fill(ctx, lx, y0, 8, 1, 'w')
    }
  }

  // A numbered step: dark circle and a blue heading, lit while it's the current one.
  function drawStep(ctx, n, label, y, current) {
    panel(ctx, steps.x, y, 10, 11, current ? 'b' : 'K', current ? 'b' : 'K')
    drawText(ctx, String(n), steps.x + 5 - Math.ceil(textWidth(String(n)) / 2), y, 'w')
    drawText(ctx, label, steps.x + 14, y, 'b')
  }

  function drawPc(ctx) {
    panel(ctx, monitor.x - 3, monitor.y - 3, monitor.w + 6, monitor.h + 6, 'K')
    fill(ctx, monitor.x, monitor.y, monitor.w, monitor.h, 'C')
    drawWindow(ctx, win, program)
    const before = ['place', 'close', 'press'].includes(step)

    // Preview: grey until the page comes in, following the light.
    fill(ctx, preview.x, preview.y, preview.w, preview.h, 'g')
    const k = before ? 0 : step === 'scanning' ? t / SCAN_TIME : 1
    if (k > 0 && step !== 'done' && step !== 'finished' && step !== 'save') drawPage(ctx, fileHome, k)
    if (step === 'scanning') fill(ctx, fileHome.x + Math.round(FILE.w * k), preview.y + 2, 1, preview.h - 4, 'x')
    const count = `${pages} pág.`
    if (k === 1) drawText(ctx, count, preview.x + Math.floor((preview.w - textWidth(count)) / 2), preview.y + preview.h - 11, 'w')

    drawStep(ctx, 1, 'Documento', steps.y, step === 'place' || step === 'close')
    const sy = steps.y + 14
    drawStep(ctx, 2, 'Escanear', sy, step === 'press' || step === 'scanning')
    scanBtn = null
    if (step === 'scanning') {
      fill(ctx, steps.x + 14, sy + 16, 76, 6, 'G')
      fill(ctx, steps.x + 14, sy + 16, Math.round(76 * (t / SCAN_TIME)), 6, 'v')
    } else {
      scanBtn = buttonRect('Escanear', steps.x + 14, sy + 12, 76)
      button(ctx, scanBtn, step === 'press' ? 'v' : 'G')
    }
    drawStep(ctx, 3, 'Guardar', steps.y + 48, step === 'save')
    const u = usbFolder
    fill(ctx, u.x + 1, u.y + 1, 15, 6, 'k') // folder tab
    fill(ctx, u.x + 2, u.y + 2, 13, 5, 'Y')
    panel(ctx, u.x, u.y + 5, u.w, u.h - 5, before || step === 'scanning' ? 'G' : 'y')
    drawText(ctx, 'USB', u.x + Math.floor((u.w - textWidth('USB', { bold: true })) / 2), u.y + 12, 'k', { bold: true })
    drawTaskbar(ctx, monitor, { window: 'Escáner', time: clockText })
    if (step === 'save') drawPage(ctx, file, 1)
  }

  // The scanned page (its left part, while it's coming in).
  function drawPage(ctx, { x, y }, k) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(Math.round(x), Math.round(y), Math.round(FILE.w * k), FILE.h)
    ctx.clip()
    drawFront(ctx, Math.round(x), Math.round(y))
    ctx.restore()
  }

  function drawFront(ctx, x, y) {
    panel(ctx, x, y, PAPER.w, PAPER.h, 'w')
    fill(ctx, x + 4, y + 4, PAPER.w - 8, 3, 'B')
    for (let i = 0; i < 6; i++) fill(ctx, x + 4, y + 12 + i * 5, PAPER.w - (i % 2 ? 12 : 8), 1, 'G')
  }

  // In your hand the text faces up; on the glass it's face down (blank, text faintly showing through).
  function drawPaper(ctx) {
    const inHand = drag?.what === 'paper' || ['place', 'save', 'done', 'finished'].includes(step)
    if (inHand) return drawFront(ctx, paper.x, paper.y)
    panel(ctx, paper.x, paper.y, PAPER.w, PAPER.h, 'w')
    for (let i = 0; i < 6; i++) fill(ctx, paper.x + (i % 2 ? 8 : 4), paper.y + 12 + i * 5, PAPER.w - (i % 2 ? 12 : 8), 1, 'e')
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    const hint = HINTS[step] ?? ''
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 4, 'w')
    ctx.save()
    if (model?.rattle && step === 'scanning') ctx.translate(Math.round(Math.sin(time * 70)), 0) // it rattles
    drawScanner(ctx)
    ctx.restore()
    drawPc(ctx)
    if (drag?.what === 'paper') drawPaper(ctx)
  }

  // What to touch now and where it goes (see guide.js).
  function guide() {
    const dragging = drag !== null
    const onGlass = contains(glass, paper.x + PAPER.w / 2, paper.y + PAPER.h / 2)
    if (step === 'place') return { touch: [{ ...paper, ...PAPER }], goal: [{ ...corner, ...PAPER }], dragging, over: onGlass }
    if (step === 'out') return { touch: [{ ...paper, ...PAPER }], goal: [{ ...home, ...PAPER }], dragging, over: !onGlass }
    if (step === 'press') return { touch: scanBtn ? [scanBtn] : [] }
    if (step === 'save') return { touch: [{ ...file, ...FILE }], goal: [usbFolder], dragging, over: contains(usbFolder, file.x + FILE.w / 2, file.y + FILE.h / 2) }
    if (step === 'close' || step === 'open') {
      const hd = lidHandle()
      const closing = step === 'close'
      return { touch: [{ ...hd, y: hd.y + 4, h: 8 }], goal: [{ ...hd, y: hingeY + (closing ? LID_MAX : 0) - 4, h: 8 }], dragging, over: closing === lid > 0.6, arrow: closing ? 'down' : 'up' }
    }
    return { busy: true }
  }

  return { pointer, update, draw, guide, inspect: () => ({ step, paper, home, glass, lid, lidHandle: lidHandle(), scanBtn, file, usbFolder }) }
}
