// PC print minigame: plug in the customer's USB, open the file, press Imprimir.
// The printer then prints by itself (see game.js).
import { drawTaskbar } from './pcScreen.js'
import { drawPaperGauge } from '../ui/paperGauge.js'
import { drawInkGauge } from '../ui/inkGauge.js'
import { fill, panel, button, buttonRect, contains, drawText, textWidth } from '../ui/draw.js'

const HEIGHT = 300
const SEND_TIME = 0.8
const HINTS = {
  usb: 'Conecte la memoria USB.',
  file: 'Abra el archivo.',
  print: 'Presione Imprimir.',
  sending: 'Enviando a la impresora...',
}

// file: name shown on screen. pages, color: the job. device: where it prints ('Impresora' | 'Plotter').
// time: the game's time, for the taskbar. summary: what's printed, if not pages (e.g. "2 planos").
// paper: { p, n } the paper loaded in the device it prints on (data/paper.js), shown in the dialog.
export function createPrintGame(screen, { file, pages, color, device = 'Impresora', summary, paper = null, ink = null, time: clockText = '', onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const monitor = { x: 14, y: oy + 24, w: W - 28, h: 112 }
  const desk = { x: 0, y: oy + 150, w: W, h: 150 }
  // The drive: a 10×22 body with a 6×5 metal plug on top. The port fits the plug exactly.
  const USB = { w: 10, h: 22 }
  const PLUG = { w: USB.w - 4, h: 5 }
  const port = { x: W - 41, y: oy + 168, w: PLUG.w, h: 4 } // on the PC tower
  const usbHome = { x: 70, y: oy + 220 }
  const fileIcon = { x: monitor.x + 18, y: monitor.y + 30, w: 30, h: 30 }

  let step = 'usb'
  let usb = { ...usbHome }
  let drag = null
  let sendT = 0
  let printBtn = null
  let back = null // usb sliding home { from, t }
  let time = 0

  const usbTouch = () => ({ x: usb.x - 3, y: usb.y - 6, w: USB.w + 6, h: USB.h + 9 }) // with its plug, and some room for the finger
  const atPort = () => Math.abs(usb.x + USB.w / 2 - (port.x + port.w / 2)) < 14 && Math.abs(usb.y - port.y) < 16

  function pointer(e) {
    if (e.type === 'down') {
      if (step === 'usb' && contains(usbTouch(), e.x, e.y)) drag = { ox: e.x - usb.x, oy: e.y - usb.y }
      else if (step === 'file' && contains(fileIcon, e.x, e.y)) step = 'print'
      else if (step === 'print' && printBtn && contains(printBtn, e.x, e.y)) step = 'sending'
    } else if (e.type === 'move' && drag) {
      usb = { x: e.x - drag.ox, y: e.y - drag.oy }
    } else if (e.type === 'up' && drag) {
      drag = null
      if (atPort()) {
        usb = { x: port.x - 2, y: port.y - 1 } // plugged in: the plug is inside, the plastic flush against the port (only its top rim shows)
        step = 'file'
      } else back = { from: { ...usb }, t: 0 }
    }
  }

  function update(dt) {
    time += dt
    if (back) {
      back.t = Math.min(1, back.t + dt / 0.25)
      usb = { x: back.from.x + (usbHome.x - back.from.x) * back.t, y: back.from.y + (usbHome.y - back.from.y) * back.t }
      if (back.t === 1) back = null
    }
    if (step === 'sending' && (sendT += dt) >= SEND_TIME) {
      step = 'done'
      onDone()
    }
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    const hint = HINTS[step] ?? ''
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 6, 'w')

    // Desk, tower with the USB port.
    fill(ctx, desk.x, desk.y, desk.w, desk.h, 'O')
    fill(ctx, desk.x, desk.y, desk.w, 3, 'l')
    panel(ctx, W - 56, oy + 140, 36, 60, 'K')
    fill(ctx, W - 50, oy + 148, 24, 2, 'g')
    panel(ctx, port.x - 2, port.y - 2, port.w + 4, port.h + 4, 'g')
    fill(ctx, port.x, port.y, port.w, port.h, 'k')
    // Keyboard.
    panel(ctx, 20, oy + 160, 100, 22, 'G')
    for (let r = 0; r < 3; r++) for (let c = 0; c < 12; c++) fill(ctx, 24 + c * 8, oy + 163 + r * 6, 6, 4, 'g')

    // Monitor and the desktop.
    panel(ctx, monitor.x - 3, monitor.y - 3, monitor.w + 6, monitor.h + 6, 'K')
    fill(ctx, monitor.x, monitor.y, monitor.w, monitor.h, 'C')
    drawTaskbar(ctx, monitor, { window: step === 'usb' ? null : 'Memoria USB', time: clockText })
    fill(ctx, W / 2 - 8, monitor.y + monitor.h + 3, 16, 10, 'K')

    if (step !== 'usb') {
      // The USB window with the customer's file.
      panel(ctx, monitor.x + 8, monitor.y + 6, 110, 70, 'w')
      fill(ctx, monitor.x + 9, monitor.y + 7, 108, 10, 'b')
      drawText(ctx, 'Memoria USB', monitor.x + 12, monitor.y + 7, 'w', { bold: true })
      panel(ctx, fileIcon.x + 6, fileIcon.y + 2, 18, 22, 'w')
      fill(ctx, fileIcon.x + 9, fileIcon.y + 6, 12, 3, color ? 'r' : 'b')
      for (let i = 0; i < 3; i++) fill(ctx, fileIcon.x + 9, fileIcon.y + 12 + i * 3, 10, 1, 'G')
      drawText(ctx, file, fileIcon.x + fileIcon.w + 4, fileIcon.y + 10, 'k')
    }
    if (step === 'print' || step === 'sending' || step === 'done') {
      // Print dialog.
      // Taller with each gauge (paper, then ink: { levels, colors, label }), and higher so it clears the taskbar.
      const rows = (paper ? 1 : 0) + (ink ? 1 : 0)
      const d = { x: monitor.x + 40, y: monitor.y + [30, 24, 16][rows], w: 112, h: 64 + rows * 10 + (rows ? 2 : 0) }
      panel(ctx, d.x, d.y, d.w, d.h, 'w')
      fill(ctx, d.x + 1, d.y + 1, d.w - 2, 10, 'B')
      drawText(ctx, 'Imprimir', d.x + 4, d.y + 1, 'w', { bold: true })
      drawText(ctx, summary ?? `${pages} ${pages === 1 ? 'página' : 'páginas'}`, d.x + 6, d.y + 13, 'k')
      drawText(ctx, color ? 'A color' : 'Blanco y negro', d.x + 6, d.y + 22, color ? 'r' : 'g')
      drawText(ctx, `En: ${device}`, d.x + 6, d.y + 31, 'B')
      if (paper) drawPaperGauge(ctx, d.x + 6, d.y + 41, d.w - 12, paper.p, paper.n)
      if (ink) drawInkGauge(ctx, d.x + 6, d.y + (paper ? 51 : 41), d.w - 12, ink.label, ink.levels, ink.colors)
      if (step === 'print') {
        printBtn = buttonRect('Imprimir', 0, d.y + d.h - 18)
        printBtn.x = d.x + d.w - printBtn.w - 5
        button(ctx, printBtn, 'v')
      } else {
        fill(ctx, d.x + 6, d.y + d.h - 14, d.w - 12, 6, 'G')
        fill(ctx, d.x + 6, d.y + d.h - 14, Math.round((d.w - 12) * Math.min(1, sendT / SEND_TIME)), 6, 'v')
      }
    }

    // The USB drive (plugged in, or waiting on the desk). Plugged in, its metal is inside the port.
    if (step === 'usb') fill(ctx, usb.x + 2, usb.y - PLUG.h + 1, PLUG.w, PLUG.h, 'G')
    panel(ctx, usb.x, usb.y, USB.w, USB.h, 'b')
    fill(ctx, usb.x + 2, usb.y + 4, USB.w - 4, 2, 'c')
  }

  // What to touch now and where it goes (see guide.js).
  function guide() {
    if (back) return { busy: true }
    if (step === 'usb') return { touch: [usbTouch()], goal: [{ x: port.x - 2, y: port.y - 2, w: port.w + 4, h: port.h + 4 }], dragging: drag !== null, over: atPort() }
    if (step === 'file') return { touch: [fileIcon] }
    if (step === 'print') return { touch: printBtn ? [printBtn] : [] }
    return { busy: true }
  }

  return { pointer, update, draw, guide, inspect: () => ({ step, port, usb, fileIcon, printBtn }) }
}
