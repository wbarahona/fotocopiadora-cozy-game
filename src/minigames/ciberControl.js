// Control Ciber, the admin program on the shop's PC: the list of compus on the left, the
// selected one's screen live in a subwindow, and whoever is waiting for a compu below.
// Drag their time onto a free compu to start it, or the extra time someone asked for onto their
// own compu. What they send over the network is printed from here, no USB. 'Terminar sesión' (the program's own button,
// outside the customer's screen) cuts the selected compu's service, after asking. The X closes the program.
import { fill, panel, button, buttonRect, contains, drawText, textWidth } from '../ui/draw.js'
import { drawScreen } from '../art/ciber.js'
import { drawTaskbar, drawWindow, TASKBAR_H } from './pcScreen.js'
import { sfx } from '../audio/audio.js'

const HEIGHT = 300
const ROW_H = 24
const STATUS = { libre: 'v', camina: 'y', activa: 'b', fin: 'r', cortada: 'r', pide: 'y' }

// compus(): [{ id, status: 'libre' | 'camina' | 'activa' | 'fin', name, left (game minutes), activity }]
// (status can also be 'cortada': cut, walking to pay; or 'pide': asking for something). cut(compuId) → false if it can't be.
// waiting(): what's pending, oldest first: { id, name } and kind 'sit' { minutes }, 'more' { minutes,
// compu } or 'print' { pages, color, compu }. assign(id, compuId): the time dropped on a compu.
// print(id): null, or why it can't print now. clock(): the PC's time.
export function createCiberControl(screen, { compus, waiting, assign, cut = () => false, print = () => null, clock = () => '', onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const monitor = { x: 5, y: oy + 20, w: W - 10, h: 262 }
  const win = { x: monitor.x + 2, y: monitor.y + 2, w: monitor.w - 4, h: monitor.h - TASKBAR_H - 4 }
  const list = { x: win.x + 3, y: win.y + 15, w: 60 }
  const rowRect = (i) => ({ x: list.x, y: list.y + i * ROW_H, w: list.w, h: ROW_H - 2 })
  const sub = { x: list.x + list.w + 4, y: list.y, w: win.w - list.w - 10, h: 96 }
  const glass = { x: sub.x + 2, y: sub.y + 13, w: sub.w - 4, h: sub.h - 15 }
  const closeBtn = { x: win.x + win.w - 14, y: win.y, w: 14, h: 14 }
  const tray = { x: win.x + 3, y: list.y + 6 * ROW_H + 2, w: win.w - 6, h: win.y + win.h - (list.y + 6 * ROW_H + 2) - 3 }
  const CARD = { w: 78, h: 26 }
  const cardHome = { x: tray.x + 6, y: tray.y + 20 }

  const printBtn = buttonRect('Imprimir', tray.x + 6, tray.y + tray.h - 19, 84)
  const nextBtn = buttonRect('>', tray.x + tray.w - 22, tray.y + 3, 18)

  let selected = 0
  let currentId = null // the pending thing shown in the tray ('>' goes through them)
  let problem = null // { text, t }: why it couldn't print
  const pending = () => waiting().find((q) => q.id === currentId) ?? waiting()[0] ?? null
  const draggable = (q) => q && q.kind !== 'print'
  // Where this time can be dropped.
  const accepts = (q, c) => (q.kind === 'more' ? c.id === q.compu : c.status === 'libre')
  let drag = null // { id, ox, oy, x, y }
  let shake = 0
  let time = 0
  let closed = false
  let confirm = null // the compu's id waiting for "¿Cortarle el servicio?"
  const cutBtn = { ...buttonRect('Terminar sesión', sub.x, sub.y + sub.h + 27), w: sub.w }
  const ask = { x: monitor.x + 10, y: monitor.y + 166, w: monitor.w - 20, h: 60 }
  const yes = buttonRect('Sí', ask.x + 8, ask.y + ask.h - 20, 60)
  const no = { ...yes, x: ask.x + ask.w - 68, label: 'No' }
  const at = (id) => compus().find((c) => c.id === id)

  // The row the dragged card is over: where its middle is, or else where the finger is.
  const rowUnder = (d) => {
    const find = (x, y) => compus().findIndex((_, n) => contains(rowRect(n), x, y))
    const i = find(d.x + CARD.w / 2, d.y + CARD.h / 2)
    return i >= 0 ? i : find(d.x + d.ox, d.y + d.oy)
  }

  function pointer(e) {
    if (closed) return
    const rows = compus()
    const next = pending()
    if (drag && !waiting().some((q) => q.id === drag.id)) drag = null // they gave up meanwhile
    if (confirm !== null && at(confirm)?.status !== 'activa') confirm = null // it ended meanwhile
    if (e.type === 'down') {
      if (confirm !== null) {
        if (contains(yes, e.x, e.y) && cut(confirm) === false) {
          shake = 0.35
          sfx('nope')
        }
        if (contains(yes, e.x, e.y) || contains(no, e.x, e.y)) confirm = null
        return
      }
      if (rows[selected]?.status === 'activa' && contains(cutBtn, e.x, e.y)) {
        confirm = rows[selected].id
        return sfx('tap')
      }
      if (contains(closeBtn, e.x, e.y)) {
        closed = true
        sfx('tap')
        return onDone()
      }
      const i = rows.findIndex((_, n) => contains(rowRect(n), e.x, e.y))
      if (i >= 0) {
        selected = i
        sfx('tap')
      } else if (waiting().length > 1 && contains(nextBtn, e.x, e.y)) {
        const q = waiting()
        currentId = q[(q.indexOf(q.find((x) => x.id === next.id)) + 1) % q.length].id
        sfx('tap')
      } else if (next?.kind === 'print' && contains(printBtn, e.x, e.y)) {
        const why = print(next.id)
        problem = why ? { text: why, t: 2.5 } : null
        sfx(why ? 'nope' : 'ding')
        if (!why) currentId = null
      } else if (draggable(next) && contains({ ...cardHome, ...CARD }, e.x, e.y)) drag = { id: next.id, ox: e.x - cardHome.x, oy: e.y - cardHome.y, ...cardHome }
    } else if (e.type === 'move' && drag) Object.assign(drag, { x: e.x - drag.ox, y: e.y - drag.oy })
    else if (e.type === 'up' && drag) {
      Object.assign(drag, { x: e.x - drag.ox, y: e.y - drag.oy }) // a quick flick may end without a last move
      const i = rowUnder(drag)
      const id = drag.id
      drag = null
      if (i < 0 || !next) return
      if (!accepts(next, rows[i])) {
        shake = 0.35
        return sfx('nope')
      }
      selected = i
      sfx('ding')
      assign(id, rows[i].id)
    }
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    const rows = compus()
    const queue = waiting()
    const q = pending()
    const hint = problem?.text ?? (!q ? 'Toque una compu para verla.' : q.kind === 'sit' ? 'Arrastre el tiempo a una compu.' : q.kind === 'more' ? 'Póngale el tiempo a su compu.' : 'Presione Imprimir.')
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 4, 'w')
    panel(ctx, monitor.x - 3, monitor.y - 3, monitor.w + 6, monitor.h + 6, 'K')
    fill(ctx, monitor.x, monitor.y, monitor.w, monitor.h, 'C')
    drawWindow(ctx, win, 'Control Ciber')

    selected = Math.min(selected, Math.max(0, rows.length - 1))
    rows.forEach((c, i) => {
      const r = rowRect(i)
      const dx = shake > 0 ? Math.round(Math.sin(shake * 60) * 2) : 0
      panel(ctx, r.x + dx, r.y, r.w, r.h, i === selected ? 't' : 'f', i === selected ? 'b' : 'g')
      fill(ctx, r.x + dx + 3, r.y + 4, 5, 5, STATUS[c.status])
      drawText(ctx, `Compu ${i + 1}`, r.x + dx + 11, r.y + 1, 'k')
      const label = c.status === 'activa' ? `${Math.ceil(c.left)} min` : { libre: 'Libre', camina: 'Ya llega', fin: 'Debe', cortada: 'Cortada', pide: 'Pide...' }[c.status]
      drawText(ctx, label, r.x + dx + 11, r.y + 11, c.status === 'fin' || c.status === 'cortada' ? 'r' : 'K')
    })
    if (!rows.length) drawText(ctx, 'Sin compus', list.x + 2, list.y + 4, 'g')

    // The selected compu's screen, in its own window inside the program.
    const c = rows[selected]
    if (c) {
      panel(ctx, sub.x, sub.y, sub.w, sub.h, 'K', 'B')
      fill(ctx, sub.x + 1, sub.y + 1, sub.w - 2, 11, 'B')
      drawText(ctx, `Pantalla ${selected + 1}`, sub.x + 4, sub.y + 1, 'w', { bold: true })
      drawScreen(ctx, glass, c.status === 'activa' || c.status === 'pide' ? c.activity : c.status === 'fin' || c.status === 'cortada' ? c.status : 'libre', time, c.game)
      // Who is there.
      if (c.name) drawText(ctx, c.name, sub.x + 2, sub.y + sub.h + 3, 'B', { bold: true })
      if (c.status === 'activa') drawText(ctx, `Quedan ${Math.ceil(c.left)} min`, sub.x + 2, sub.y + sub.h + 14, 'k')
      button(ctx, cutBtn, c.status === 'activa' ? 'r' : 'G')
    }

    // Whoever is waiting for a compu.
    panel(ctx, tray.x, tray.y, tray.w, tray.h, 'e', 'g')
    const compuNo = q?.compu === undefined ? '' : ` (Compu ${rows.findIndex((c) => c.id === q.compu) + 1})`
    const label = !q ? 'Nadie espera compu' : q.kind === 'sit' ? `Espera: ${q.name}` : `${q.name}${compuNo}`
    drawText(ctx, label, tray.x + 6, tray.y + 4, 'K')
    if (queue.length > 1) button(ctx, nextBtn, 'B')
    if (q?.kind === 'more') drawText(ctx, 'Más tiempo', tray.x + 90, tray.y + 29, 'B', { bold: true })
    if (q?.kind === 'print') {
      // What they sent over the network.
      panel(ctx, tray.x + 8, tray.y + 18, 22, 28, 'w')
      fill(ctx, tray.x + 11, tray.y + 22, 16, 3, q.color ? 'r' : 'B')
      for (let i = 0; i < 4; i++) fill(ctx, tray.x + 11, tray.y + 28 + i * 4, i % 2 ? 11 : 16, 1, 'G')
      drawText(ctx, `${q.pages} ${q.pages === 1 ? 'página' : 'páginas'}`, tray.x + 36, tray.y + 18, 'k')
      drawText(ctx, q.color ? 'A color' : 'Blanco y negro', tray.x + 36, tray.y + 28, q.color ? 'r' : 'g')
      button(ctx, printBtn, 'v')
    }
    drawTaskbar(ctx, monitor, { window: 'Control Ciber', time: clock() })
    if (draggable(q)) {
      const p = drag ?? cardHome
      panel(ctx, p.x, p.y, CARD.w, CARD.h, 'y', 'O')
      const m = `${q.kind === 'more' ? '+' : ''}${q.minutes} min`
      drawText(ctx, m, Math.round(p.x) + Math.floor((CARD.w - textWidth(m, { bold: true })) / 2), Math.round(p.y) + 8, 'k', { bold: true })
    }
    if (confirm === null || at(confirm)?.status !== 'activa') return
    panel(ctx, ask.x, ask.y, ask.w, ask.h, 'w', 'B')
    fill(ctx, ask.x + 1, ask.y + 1, ask.w - 2, 11, 'b')
    drawText(ctx, 'Control Ciber', ask.x + 4, ask.y + 1, 'w', { bold: true })
    drawText(ctx, '¿Cortarle el servicio', ask.x + 8, ask.y + 15, 'k')
    drawText(ctx, `a la Compu ${compus().findIndex((c) => c.id === confirm) + 1}?`, ask.x + 8, ask.y + 25, 'k')
    button(ctx, yes, 'r')
    button(ctx, no, 'g')
  }

  // What to touch now and where it goes (see guide.js). It never points at a necio.
  function guide() {
    if (closed) return { busy: true }
    if (confirm !== null && at(confirm)?.status === 'activa') return { touch: [yes, no] }
    const q = pending()
    if (q?.kind === 'print' && !problem) return { touch: [printBtn] }
    const free = draggable(q) ? compus().flatMap((c, i) => (accepts(q, c) ? [rowRect(i)] : [])) : []
    if (free.length)
      return { touch: [{ ...(drag ?? cardHome), ...CARD }], goal: free, dragging: drag !== null, over: drag !== null && rowUnder(drag) >= 0 && accepts(q, compus()[rowUnder(drag)]) }
    // This one can't be done now: on to the others if one can, otherwise there's nothing left to do.
    const doable = (x) => (x.kind === 'print' ? !problem : compus().some((c) => accepts(x, c)))
    if (waiting().some((x) => x.id !== q?.id && doable(x))) return { touch: [nextBtn] }
    return { touch: [closeBtn] }
  }

  return {
    pointer,
    draw,
    guide,
    update(dt) {
      time += dt
      shake = Math.max(0, shake - dt)
      if (problem && (problem.t -= dt) <= 0) problem = null
    },
    inspect: () => ({ compus: compus(), waiting: waiting(), rows: compus().map((_, i) => rowRect(i)), card: { ...cardHome, ...CARD }, closeBtn, selected, cutBtn, yes, no, confirm, printBtn, nextBtn, pending: pending(), problem: problem?.text }),
  }
}
