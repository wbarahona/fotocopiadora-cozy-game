// Close-up copier minigame.
// One-sided:  drag original to the glass corner → close lid → green button → all copies → open lid → done.
// Two-sided, no dúplex (manual duplex, how shops did it): corner → close → button → all the fronts →
//             open → drag the copies from the output tray to the bandeja manual → tap to flip the
//             original → close → button → all the backs, on those same sheets → open → done.
// Two-sided with dúplex: like one-sided (the machine does both sides by itself).
import { sfx } from '../audio/audio.js'
import { fill, panel, contains, drawText, textWidth } from '../ui/draw.js'
import { drawLidBrand } from '../art/brands.js'
import { ORIGINALS } from '../data/catalog.js'
import { drawPaperGauge } from '../ui/paperGauge.js'
import { drawInkBars } from '../ui/inkGauge.js'

const HEIGHT = 312 // layout height, centered on screen
const SCAN_TIME = { bn: 0.35, color: 0.6, side: 0.8 } // seconds per pass
const FLIP_TIME = 0.25
const PAPER = { mediaCarta: { w: 48, h: 34 }, carta: { w: 48, h: 60 }, oficio: { w: 48, h: 76 }, card: { w: 30, h: 19 } }
const COPY_SHEET = { mediaCarta: 18, carta: 24, oficio: 30 } // copy heights in the tray

const HINTS = {
  place: 'Ponga el original en la esquina.',
  close: 'Baje la tapa.',
  press: 'Presione el botón verde.',
  scanFront: 'Copiando el frente...',
  scanBack: 'Copiando el reverso...',
  scan: 'Sacando copias...',
  open: 'Suba la tapa.',
  flip: 'Toque el papel para darle vuelta.',
  stack: 'Pase las copias a la bandeja.',
  remove: '¡Listo!',
}

// model: the copier's specs (data/machines.js): shake (0 = silent), speed, duplex (both sides, no flipping).
// worn: the copier needs maintenance (copies come out streaky).
// autoRun: you only set it up; once the green button is pressed the minigame ends and the copier
// keeps copying by itself in the shop.
// paper: the copier's loaded paper ({ carta, oficio }), shown on its drawers at the bottom.
// takeSheet(): hands-on copies take a sheet as each copy starts (false: none left), and then
// onNoPaper() is called (the game switches to feeding and back to this same minigame).
export function createCopierGame(screen, { qty, color, twoSided = false, doc = 'carta', model = { shake: 1, speed: 1, duplex: false }, worn = false, autoRun = false, paper: loaded = null, ink = null, takeSheet = () => true, onNoPaper, onDone }) {
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const body = { x: 12, y: oy + 24, w: 168, h: 170 }
  const glass = { x: 28, y: oy + 40, w: 136, h: 92 }
  const hingeY = oy + 34
  const LID_MAX = 104
  const button = { x: 128, y: oy + 153, w: 26, h: 26 }
  const tray = { x: 40, y: oy + 200, w: 112, h: 30 }
  const size = ORIGINALS[doc].size
  const paperSize = doc === 'identidad' ? PAPER.card : PAPER[size]
  const home = { x: Math.floor((screen.width - paperSize.w) / 2), y: oy + 236 }
  const corner = { x: glass.x + 2, y: glass.y + 2 } // originals line up in the top-left corner
  // Manual duplex: the bandeja manual (left) and the output tray (right) side by side, where the
  // one output tray is otherwise.
  const manualDuplex = twoSided && !model.duplex
  const manual = { x: 16, y: tray.y, w: 76, h: tray.h }
  const out = manualDuplex ? { x: 100, y: tray.y, w: 76, h: tray.h } : tray
  const sheetH = COPY_SHEET[size]
  const STACK_DX = manualDuplex ? 40 : 34 // where the sheets sit in a tray
  const stackIn = (t) => ({ x: t.x + STACK_DX, y: t.y + t.h - sheetH - 6, w: 33, h: sheetH + 3 })

  let step = 'place'
  let side = 'front' // side of the original facing up for the player
  let paper = { ...home }
  let lid = 0 // 0 open … 1 closed
  let drag = null // { what: 'paper' | 'lid', ox, oy, startLid }
  let copies = 0
  let scanT = 0
  let pressed = 0
  let time = 0
  let endT = 0
  let flipT = 0
  let move = null // paper sliding { from, to, t, then }
  let fronts = 0 // manual duplex: fronts copied
  let moved = false // manual duplex: the copies went to the bandeja manual
  let inManual = 0 // sheets waiting there for their back
  let stackAt = null // the copies while dragged { x, y }
  let sheetTaken = false // manual duplex: the copy being made took its sheet

  const scanTime = (twoSided ? SCAN_TIME.side : color ? SCAN_TIME.color : SCAN_TIME.bn) / model.speed
  const lidHandle = () => ({ x: 72, y: hingeY + Math.round(LID_MAX * lid) - 8, w: 48, h: 16 })
  const slide = (to, then) => (move = { from: { ...paper }, to, t: 0, then })

  function lidClosed() {
    if (step === 'close') step = 'press'
  }

  function lidOpened() {
    if (step !== 'open') return
    if (manualDuplex && !moved) {
      // Fronts done: the copies go to the bandeja manual, then flip the original for the backs.
      step = 'stack'
      return
    }
    // All copies done: the original comes off the glass.
    step = 'remove'
    slide({ x: screen.width + 10, y: paper.y })
  }

  function pointer(e) {
    if (e.type === 'down') {
      const onPaper = contains({ ...paper, ...paperSize }, e.x, e.y)
      const st = stackIn(out)
      if (step === 'place' && onPaper && !move) drag = { what: 'paper', ox: e.x - paper.x, oy: e.y - paper.y }
      else if (step === 'stack' && contains(st, e.x, e.y)) {
        drag = { what: 'stack', ox: e.x - st.x, oy: e.y - st.y }
        stackAt = { x: st.x, y: st.y }
      }
      else if (step === 'flip' && onPaper && !flipT) flipT = FLIP_TIME
      else if ((step === 'close' || step === 'open') && contains(lidHandle(), e.x, e.y))
        drag = { what: 'lid', oy: e.y, startLid: lid }
      else if (step === 'press' && contains(button, e.x, e.y)) {
        pressed = 0.15
        step = 'scan'
        sfx('copier')
        if (autoRun) {
          step = 'done'
          onDone()
        }
        scanT = 0
      }
    } else if (e.type === 'move' && drag) {
      if (drag.what === 'paper') paper = { x: e.x - drag.ox, y: e.y - drag.oy }
      else if (drag.what === 'stack') stackAt = { x: e.x - drag.ox, y: e.y - drag.oy }
      else lid = Math.min(1, Math.max(0, drag.startLid + (e.y - drag.oy) / LID_MAX))
    } else if (e.type === 'up' && drag) {
      if (drag.what === 'paper') {
        const center = { x: paper.x + paperSize.w / 2, y: paper.y + paperSize.h / 2 }
        if (contains(glass, center.x, center.y)) {
          slide({ ...corner }) // snaps into the corner
          step = 'close'
        } else slide({ ...home })
      } else if (drag.what === 'stack') {
        const st = stackIn(out)
        if (contains(manual, stackAt.x + st.w / 2, stackAt.y + st.h / 2)) {
          inManual = fronts
          moved = true
          step = 'flip'
          sfx('tap')
        }
        stackAt = null // dropped elsewhere: back to the output tray
      } else {
        lid = lid > 0.6 ? 1 : 0
        if (lid === 1) lidClosed()
        else lidOpened()
      }
      drag = null
    }
  }

  function update(dt) {
    time += dt
    if (pressed > 0) pressed -= dt
    if (move) {
      move.t = Math.min(1, move.t + dt / 0.25)
      const k = 1 - (1 - move.t) ** 2
      paper = { x: move.from.x + (move.to.x - move.from.x) * k, y: move.from.y + (move.to.y - move.from.y) * k }
      if (move.t === 1) move = null
    }
    if (flipT) {
      const half = flipT > FLIP_TIME / 2
      flipT = Math.max(0, flipT - dt)
      if (half && flipT <= FLIP_TIME / 2) side = side === 'front' ? 'back' : 'front'
      if (!flipT) step = 'close'
    }
    if (step === 'scan') {
      // Manual duplex: each front takes its sheet as it starts (none left: feeding, then back here).
      if (manualDuplex && !moved && !sheetTaken) {
        if (!takeSheet()) return onNoPaper?.()
        sheetTaken = true
      }
      scanT += dt
      if (scanT >= scanTime) {
        scanT -= scanTime
        if (twoSided && model.duplex) {
          // Dúplex: the machine does the back by itself, one full copy per pass of both sides.
          if (side === 'front') side = 'back'
          else {
            side = 'front'
            if (++copies >= qty) step = 'open'
          }
        } else if (manualDuplex && !moved) {
          sheetTaken = false
          if (++fronts >= qty) step = 'open'
        } else if (manualDuplex) {
          inManual--
          if (++copies >= qty) step = 'open'
        } else if (++copies >= qty) step = 'open'
      }
    }
    if (step === 'remove' && !move && (endT += dt) > 0.4) {
      step = 'done'
      onDone()
    }
  }

  // ---- Drawing ----------------------------------------------------------------

  // What faces up: in your hand you see the front; on the glass it's face down, so you see
  // its back (blank with faint show-through, or the reverse side's content for two-sided papers).
  const faceUp = (onGlass) => (!onGlass ? 'front' : side === 'front' ? (twoSided ? 'back' : 'blank') : 'front')

  // The original, squashed horizontally while flipping. face: 'front' | 'back' | 'blank'.
  function drawOriginal(ctx, x, y, face) {
    const { w, h } = paperSize
    const squash = flipT ? Math.abs(flipT / FLIP_TIME - 0.5) * 2 : 1
    const sw = Math.max(2, Math.round(w * squash))
    const sx = Math.round(x + (w - sw) / 2)
    y = Math.round(y)
    const isCard = doc === 'identidad'
    panel(ctx, sx, y, sw, h, isCard ? 'c' : 'w')
    if (squash < 0.9) return
    const line = (lx, ly, lw, c = 'G') => fill(ctx, sx + lx, y + ly, lw, 1, c)

    if (face === 'blank') {
      // Back of a one-sided paper: blank, the text faintly showing through (mirrored).
      for (let ly = 8; ly < h - 8; ly += 4) line(w - 5 - (ly % 8 ? w - 12 : w - 16), ly, ly % 8 ? w - 12 : w - 16, 'e')
      return
    }
    if (isCard) {
      fill(ctx, sx + 1, y + 1, w - 2, 3, 'b')
      if (face === 'front') {
        fill(ctx, sx + 3, y + 6, 8, 10, 'G')
        fill(ctx, sx + 5, y + 8, 4, 4, 's')
        fill(ctx, sx + 4, y + 7, 6, 2, 'h')
        for (let i = 0; i < 4; i++) line(13, 7 + i * 3, i % 2 ? 10 : 14, 'B')
      } else {
        fill(ctx, sx + w - 11, y + 6, 8, 9, 'G')
        fill(ctx, sx + w - 9, y + 8, 4, 5, 'g')
        for (let i = 0; i < 9; i++) fill(ctx, sx + 3 + i * 2, y + 12, 1, 4, 'k')
        line(3, 7, 12, 'B')
      }
      return
    }
    if (face === 'back') {
      // Back pages: plain text.
      for (let ly = 6; ly < h - 6; ly += 5) line(5, ly, ly % 2 ? w - 14 : w - 10)
      return
    }
    if (doc === 'recibo') {
      fill(ctx, sx + 1, y + 1, w - 2, 5, 'y')
      for (let ly = 9; ly < h - 9; ly += 4) line(5, ly, 22)
      line(30, h - 8, 12, 'k')
      fill(ctx, sx + 38, y + 3, 6, 1, 'r')
      return
    }
    // Letter, legal and certificates: header, text lines, signature, seals.
    fill(ctx, sx + 1, y + 1, w - 2, 4, doc === 'partida' ? 'v' : 'B')
    line(10, 8, w - 20, 'k')
    const bottom = h - (doc === 'carta' ? 10 : 14)
    for (let ly = 12; ly < bottom; ly += 4) line(5, ly, ly % 8 ? w - 12 : w - 16)
    if (doc === 'partida' || doc === 'escritura' || doc === 'constancia') {
      const c = doc === 'constancia' ? 'b' : 'r'
      fill(ctx, sx + w - 14, y + h - 12, 8, 8, c)
      fill(ctx, sx + w - 12, y + h - 10, 4, 4, 'w')
    }
    // signature squiggle
    for (let i = 0; i < 10; i++) fill(ctx, sx + 6 + i, y + h - 7 + (i % 3 === 0 ? -1 : i % 3 === 1 ? 0 : 1), 1, 1, 'k')
    if (doc === 'contrato' || doc === 'escritura') line(22, h - 6, 12, 'k')
  }

  function draw(ctx) {
    const W = screen.width
    fill(ctx, 0, 0, W, screen.height, 'k')
    const hintKey = step === 'scan' ? (twoSided ? (side === 'front' ? 'scanFront' : 'scanBack') : 'scan') : step
    const hint = HINTS[hintKey] ?? ''
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 6, 'w')

    // Machine (shakes a little while scanning).
    const scanning = step === 'scan'
    const shake = scanning ? Math.round(Math.sin(time * 70) * model.shake) : 0
    const bx = body.x + shake
    panel(ctx, bx, body.y, body.w, body.h, 'G')
    fill(ctx, bx + 1, body.y + body.h - 4, body.w - 2, 3, 'g')

    // Glass with the corner guide (arrow) and size marks.
    panel(ctx, glass.x + shake - 2, glass.y - 2, glass.w + 4, glass.h + 4, 'K')
    fill(ctx, glass.x + shake, glass.y, glass.w, glass.h, 'c')
    fill(ctx, glass.x + shake, glass.y + glass.h - 20, glass.w, 20, 'C')
    const gx = glass.x + shake - 2, gy = glass.y - 2
    for (let i = 0; i < 5; i++) {
      fill(ctx, gx + i, gy + i, 1, 1, 'y') // arrow into the corner
      fill(ctx, gx + 1 + i, gy, 1, 1, 'y')
      fill(ctx, gx, gy + 1 + i, 1, 1, 'y')
    }
    for (const mark of [PAPER.card.w, PAPER.carta.w]) fill(ctx, glass.x + shake + mark + 2, gy, 1, 2, 'g')
    for (const mark of [PAPER.mediaCarta.h, PAPER.carta.h, PAPER.oficio.h]) fill(ctx, gx, glass.y + mark + 2, 2, 1, 'g')

    // Original: on the glass it's under the lid; while dragged it's on top of everything.
    const dragging = drag?.what === 'paper'
    const onGlass = step !== 'place'
    if (!dragging) drawOriginal(ctx, paper.x + (onGlass ? shake : 0), paper.y, faceUp(onGlass))

    // Lid hanging from the hinge; its height shows how closed it is.
    const lidH = Math.round(LID_MAX * lid)
    fill(ctx, bx + 10, hingeY - 4, body.w - 20, 5, 'K')
    if (lidH > 0) {
      panel(ctx, bx + 10, hingeY, body.w - 20, lidH + 2, 'g')
      fill(ctx, bx + 11, hingeY + 1, body.w - 22, 2, 'G')
      drawLidBrand(ctx, model.brand, { x: bx + 10, y: hingeY, w: body.w - 20, h: lidH + 1 }, LID_MAX)
    }
    const hd = lidHandle()
    panel(ctx, hd.x + shake, hd.y + 4, hd.w, 8, 'K')

    // Scan light: a bright bar sweeps under the glass; light leaks around the closed lid.
    if (scanning) {
      const k = scanT / scanTime
      const lx = glass.x + shake + Math.round(k * (glass.w - 8))
      const glow = color ? ['t', 'y', 'v', 'c'][Math.floor(time * 12) % 4] : 't'
      const lidBottom = hingeY + lidH + 2
      // Lit seam across the lid, following the bar.
      fill(ctx, lx + 2, hingeY + 2, 4, lidH - 2, 'G')
      fill(ctx, lx + 3, hingeY + 2, 2, lidH - 2, 'w')
      // Glow spilling out at the hinge and under the front edge.
      for (const [y0, dir] of [[hingeY - 1, -1], [lidBottom, 1]]) {
        fill(ctx, lx - 6, y0 + dir * 2, 20, 2, 'y')
        fill(ctx, lx - 3, y0 + dir, 14, 2, glow)
        fill(ctx, lx, y0, 8, 1, 'w')
      }    }

    // Control panel: counter, mode, scan lamp and the green button.
    panel(ctx, bx + 10, oy + 155, 86, 22, 'k')
    drawText(ctx, `${manualDuplex && !moved ? fronts : copies} de ${qty}`, bx + 15, oy + 155, 'v', { bold: true })
    drawText(ctx, `${color ? 'COLOR' : 'NEGRO'}${twoSided ? ' 2 CARAS' : ''}`, bx + 15, oy + 165, color ? 'y' : 'G')
    panel(ctx, bx + 102, oy + 157, 6, 6, scanning && Math.floor(time * 10) % 2 ? 'y' : 'g')
    const down = pressed > 0 ? 1 : 0
    panel(ctx, button.x + shake, button.y + down, button.w, button.h - down, 'V')
    fill(ctx, button.x + shake + 3, button.y + down + 3, button.w - 6, 3, 'v')
    // Its toner, upright to the right of the button (ink: { levels, colors }).
    if (ink) drawInkBars(ctx, bx + 146, oy + 154, 26, ink.levels, ink.colors)

    // Paper drawers at the bottom, each with how much paper it has.
    if (loaded) {
      const kinds = Object.keys(loaded)
      const dw = Math.floor((body.w - 8) / kinds.length)
      kinds.forEach((k, i) => {
        const dx = bx + 4 + i * dw
        panel(ctx, dx, oy + 180, dw - 2, 12, 'g')
        drawPaperGauge(ctx, dx + 4, oy + 181, dw - 10, k, loaded[k] ?? 0, 'w')
      })
    }

    // Output tray with the copies (manual duplex: the bandeja manual beside it).
    panel(ctx, out.x, out.y, out.w, out.h, 'K')
    const outCount = manualDuplex && !moved ? (stackAt ? 0 : fronts) : copies
    drawStack(ctx, out.x + STACK_DX, out.y, outCount)
    if (outCount) drawText(ctx, `x${outCount}`, out.x + 6, out.y + 9, 'w', { bold: true })
    if (manualDuplex) {
      panel(ctx, manual.x, manual.y, manual.w, manual.h, 'K')
      drawText(ctx, 'Manual', manual.x + 3, manual.y + 3, 'G')
      drawStack(ctx, manual.x + STACK_DX, manual.y, inManual)
      if (inManual) drawText(ctx, `x${inManual}`, manual.x + 3, manual.y + 15, 'w', { bold: true })
    }

    if (dragging) drawOriginal(ctx, paper.x, paper.y, 'front')
    if (stackAt) drawStack(ctx, stackAt.x, stackAt.y + sheetH + 6 - out.h, fronts)
  }

  // A pile of n copies in a tray at (x, ty) (the tray's top).
  function drawStack(ctx, x, ty, n) {
    for (let i = 0; i < n; i++) {
      const sx = x + i, sy = ty + out.h - sheetH - 3 - Math.min(i, 3)
      panel(ctx, sx, sy, 30, sheetH, 'w')
      fill(ctx, sx + 4, sy + 3, 8, 4, color ? 'r' : 'g')
      for (let ly = sy + 9; ly < sy + sheetH - 3; ly += 4) fill(ctx, sx + 4, ly, 20, 1, 'G')
      if (worn) {
        fill(ctx, sx + 9, sy + 1, 1, sheetH - 2, 'g') // streaks from a dirty, worn copier
        fill(ctx, sx + 21, sy + 1, 2, sheetH - 2, 'G')
      }
    }
  }

  // What to touch now and where it goes (see guide.js).
  function guide() {
    if (move || flipT) return { busy: true }
    const dragging = drag !== null
    const onPaper = { ...paper, ...paperSize }
    if (step === 'place') return { touch: [onPaper], goal: [{ ...corner, ...paperSize }], dragging, over: contains(glass, paper.x + paperSize.w / 2, paper.y + paperSize.h / 2) }
    if (step === 'flip') return { touch: [onPaper] }
    if (step === 'stack') {
      const st = stackAt ? { ...stackIn(out), ...stackAt } : stackIn(out)
      return { touch: [st], goal: [manual], dragging, over: contains(manual, st.x + st.w / 2, st.y + st.h / 2) }
    }
    if (step === 'press') return { touch: [button] }
    if (step === 'close' || step === 'open') {
      const hd = lidHandle()
      const closing = step === 'close'
      return { touch: [{ ...hd, y: hd.y + 4, h: 8 }], goal: [{ ...hd, y: hingeY + (closing ? LID_MAX : 0) - 4, h: 8 }], dragging, over: closing === lid > 0.6, arrow: closing ? 'down' : 'up' }
    }
    return { busy: true }
  }

  return { pointer, update, draw, guide, inspect: () => ({ step, paper, paperSize, corner, button, lid, lidHandle: lidHandle(), fronts, copies, inManual, moved, stack: stackIn(out), manual }) }
}
