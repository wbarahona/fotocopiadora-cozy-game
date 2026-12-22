// Refilling a machine's ink (data/ink.js), one item from stock per ink refilled:
//   tóner (copiers, all-in-ones): open the front door, old toner out to the bin, shake the new
//     one, slide it in; the next ink; close the door.
//   cartucho (printers): lift the lid, the carriage slides to the middle, pop the old cartridge
//     out, click the new one in; close the lid.
//   botella (the tank printer): open the tank's cap, hold the bottle upside down over it until
//     the tank is full, close the cap.
//   plotter: open the ink door, swap the cartridge.
// kind: INKS key. colors: the inks to refill, in order ('negro', 'color'). levels: the
// machine's ink ({ negro: 30, ... }, shown on its gauges). onLoad(c): that ink went in (take it
// from stock, fill the gauge). model: the machine (data/machines.js).
import { sfx } from '../audio/audio.js'
import { fill, panel, contains, drawText, textWidth } from '../ui/draw.js'
import { drawInkGauge, drawInkSwatch } from '../ui/inkGauge.js'
import { INKS, inksOf } from '../data/ink.js'

const HEIGHT = 300
const SLIDE_TIME = 0.5 // the printer's carriage moving to the middle
const POUR_SPEED = 70 // % a second while the bottle is held over the tank
const SHAKES = 3
const SHAKE_TIME = 0.5 // each tap: lifted a bit and rocked side to side, then set down

const HINTS = {
  open: { toner: 'Abra la puerta.', cartucho: 'Levante la tapa.', plotter: 'Abra la puerta de la tinta.' },
  slide: 'Espere el carrito...',
  out: { toner: 'Saque el tóner viejo.', cartucho: 'Saque el cartucho viejo.', plotter: 'Saque el cartucho viejo.' },
  shake: 'Tóquelo 3 veces para agitarlo.',
  in: { toner: 'Meta el tóner nuevo.', cartucho: 'Ponga el cartucho nuevo.', plotter: 'Ponga el cartucho nuevo.' },
  close: { toner: 'Cierre la puerta.', cartucho: 'Baje la tapa.', plotter: 'Cierre la puerta.' },
  cap: 'Abra la tapita del tanque.',
  pour: 'Eche la tinta en el tanque.',
  capClose: 'Cierre la tapita.',
  done: '¡Listo!',
}
const SIZES = { toner: { w: 100, h: 16 }, cartucho: { w: 20, h: 26 }, plotter: { w: 24, h: 64 } }
const BOTTLE = { w: 16, h: 30 }
const TANK = { w: 30, h: 84 }

export function createInkFeed(screen, { kind, colors, levels, model, onLoad, onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const all = inksOf(model) // every gauge it has (the slots), refilled or not
  const bottles = kind === 'botella'
  const lidUp = kind === 'cartucho' // the lid lifts; the doors swing down
  const SIZE = SIZES[kind] ?? BOTTLE

  const body = { x: 12, y: oy + 22, w: W - 24, h: 160 }
  const bay = { x: 24, y: body.y + 34, w: W - 48, h: 116 }
  const bin = { x: 14, y: oy + 224, w: 40, h: 46 }
  const home = kind === 'toner' ? { x: W - 14 - SIZE.w, y: oy + 240 } : kind === 'plotter' ? { x: W - 48, y: oy + 212 } : { x: W - 54, y: oy + 234 }

  let i = 0 // which ink
  let step = bottles ? 'cap' : 'open'
  let drag = null
  let time = 0
  let endT = 0
  let slideT = 0
  let open = 0 // door or lid (0 shut .. 1 open)
  let shakes = 0
  let shakeT = 0
  let capOpen = false
  const c = () => colors[i]
  const pour = { ...levels } // the tanks' levels as they fill (bottles)
  const out = new Set() // old ones already taken out
  const placed = new Set() // new ones already in
  let item = { ...home } // the new one (or the bottle), or the old one while dragged
  let old = null // the old one being dragged

  // ---- Where things are ----
  const carriage = () => {
    const k = kind !== 'cartucho' ? 1 : step === 'open' ? 0 : step === 'slide' ? Math.min(1, 1 - slideT / SLIDE_TIME) : 1
    const w = all.length * 24 + 4
    const parked = bay.x + 4, middle = bay.x + Math.floor((bay.w - w) / 2)
    return { x: Math.round(parked + (middle - parked) * k), y: bay.y + 46, w, h: 34 }
  }
  function slotOf(ink) {
    const k = all.indexOf(ink)
    if (kind === 'toner') return { x: bay.x + Math.floor((bay.w - SIZE.w) / 2), y: bay.y + 24 + k * 46, ...SIZE }
    if (kind === 'plotter') return { x: bay.x + Math.floor(bay.w / 2) - SIZE.w - 6 + k * (SIZE.w + 12), y: bay.y + 26, ...SIZE }
    const car = carriage()
    return { x: car.x + 4 + k * 24, y: car.y + 4, ...SIZE }
  }
  const tankOf = (ink) => ({ x: bay.x + Math.floor(bay.w / 2) - (all.length === 1 ? TANK.w / 2 : TANK.w + 6) + all.indexOf(ink) * (TANK.w + 12), y: bay.y + 24, ...TANK })
  const capOf = (ink) => {
    const t = tankOf(ink)
    return { x: t.x + 7, y: t.y - 8, w: 16, h: 8 }
  }
  // The door (or lid) and its handle.
  const door = () => {
    const h = Math.round(bay.h * (1 - open))
    return lidUp ? { x: bay.x - 2, y: bay.y, w: bay.w + 4, h } : { x: bay.x - 2, y: bay.y + bay.h - h, w: bay.w + 4, h }
  }
  const handle = () => {
    const d = door()
    return { x: bay.x + Math.floor(bay.w / 2) - 24, y: lidUp ? d.y + d.h - 8 : d.y - 2, w: 48, h: 10 }
  }
  const handleGoal = (opening) => ({ ...handle(), y: opening === lidUp ? bay.y - 8 : bay.y + bay.h - 2 })
  const overSlot = (r) => {
    const s = slotOf(c())
    return Math.abs(r.x - s.x) < 16 && Math.abs(r.y - s.y) < 16
  }
  const overMouth = (r) => {
    const m = capOf(c())
    return Math.abs(r.x + BOTTLE.w / 2 - (m.x + m.w / 2)) < 14 && r.y + BOTTLE.h > m.y - 34 && r.y + BOTTLE.h < m.y + 14
  }
  const inBin = (r) => contains(bin, r.x + SIZE.w / 2, r.y + SIZE.h / 2) || r.y > slotOf(c()).y + 80

  function nextInk() {
    sfx('tap')
    if (i + 1 < colors.length) {
      i++
      item = { ...home }
      shakes = 0
      step = bottles ? 'cap' : 'out'
      return
    }
    step = bottles ? 'done' : 'close'
  }

  function pointer(e) {
    if (e.type === 'down') {
      if ((step === 'open' || step === 'close') && contains(handle(), e.x, e.y)) drag = { what: 'door', y0: e.y, start: open }
      else if (step === 'out' && contains(slotOf(c()), e.x, e.y)) {
        const s = slotOf(c())
        old = { x: s.x, y: s.y }
        out.add(c())
        drag = { what: 'old', ox: e.x - s.x, oy: e.y - s.y }
      } else if (step === 'shake' && contains({ ...item, ...SIZE }, e.x, e.y)) {
        shakes++
        shakeT = SHAKE_TIME
        sfx('tap')
        if (shakes >= SHAKES) {
          step = 'in'
          drag = { what: 'new', ox: e.x - item.x, oy: e.y - item.y } // straight on to its slot, same touch
        }
      } else if ((step === 'in' || step === 'pour') && contains({ ...item, ...SIZE }, e.x, e.y)) drag = { what: 'new', ox: e.x - item.x, oy: e.y - item.y }
      else if (step === 'cap' || step === 'capClose') {
        const hit = all.find((ink) => contains({ ...capOf(ink), x: capOf(ink).x - 4, w: 24, y: capOf(ink).y - 4, h: 14 }, e.x, e.y))
        if (hit && hit !== c()) {
          sfx('nope')
          shakeT = 0.3
        } else if (hit) {
          sfx('tap')
          capOpen = step === 'cap'
          if (step === 'cap') step = 'pour'
          else nextInk()
        }
      }
    } else if (e.type === 'move' && drag) {
      if (drag.what === 'door') open = Math.min(1, Math.max(0, drag.start + (lidUp ? drag.y0 - e.y : e.y - drag.y0) / bay.h))
      else if (drag.what === 'old') old = { x: e.x - drag.ox, y: e.y - drag.oy }
      else if (drag.what === 'new') item = { x: e.x - drag.ox, y: e.y - drag.oy }
    } else if (e.type === 'up' && drag) {
      const what = drag.what
      drag = null
      if (what === 'door') {
        if (step === 'open') {
          open = open > 0.6 ? 1 : 0
          if (open === 1) {
            sfx('tap')
            if (kind === 'cartucho') {
              step = 'slide'
              slideT = SLIDE_TIME
            } else step = 'out'
          }
        } else {
          open = open < 0.4 ? 0 : 1
          if (open === 0) {
            sfx('tap')
            step = 'done'
          }
        }
      } else if (what === 'old') {
        if (inBin(old)) {
          old = null
          sfx('tap')
          step = kind === 'toner' ? 'shake' : 'in'
        } else {
          out.delete(c())
          old = null
        }
      } else if (what === 'new' && step === 'in') {
        if (overSlot(item)) {
          placed.add(c())
          onLoad(c())
          nextInk()
        } else item = { ...home }
      } else if (what === 'new' && step === 'pour') {
        if (!overMouth(item)) item = { ...home }
      }
    }
  }

  function update(dt) {
    time += dt
    shakeT = Math.max(0, shakeT - dt)
    if (step === 'slide' && (slideT -= dt) <= 0) step = 'out'
    // Pouring: the tank fills while the bottle is held over its mouth.
    if (step === 'pour' && drag?.what === 'new' && overMouth(item)) {
      pour[c()] = Math.min(100, (pour[c()] ?? 0) + POUR_SPEED * dt)
      if (pour[c()] >= 100) {
        drag = null
        item = { ...home, empty: true }
        onLoad(c())
        sfx('tap')
        step = 'capClose'
      }
    }
    if (step === 'done' && (endT += dt) > 0.4) {
      step = 'finished'
      onDone()
    }
  }

  // ---- Drawing ----------------------------------------------------------------

  function drawCart(ctx, x, y, ink, used = false) {
    panel(ctx, x, y, SIZE.w, SIZE.h, used ? 'g' : 'G')
    fill(ctx, x + 2, y + 2, SIZE.w - 4, 2, used ? 'G' : 'w') // its shine
    drawInkSwatch(ctx, x + Math.floor((SIZE.w - 5) / 2), y + Math.floor((SIZE.h - 5) / 2), ink)
    if (used) fill(ctx, x + 3, y + SIZE.h - 4, Math.min(12, SIZE.w - 6), 2, 'D') // dusty
  }

  // Being shaken (p 0 → 1): lifted up to 6 px and rocked (tilted) left and right twice, drawn as
  // columns stepped up or down so the pixels stay crisp; not slid sideways like a "nope".
  let shakeCanvas = null
  function drawShaken(ctx, x, y, ink, p) {
    shakeCanvas ??= document.createElement('canvas')
    shakeCanvas.width = SIZE.w
    shakeCanvas.height = SIZE.h
    const own = shakeCanvas.getContext('2d')
    own.clearRect(0, 0, SIZE.w, SIZE.h)
    drawCart(own, 0, 0, ink)
    const env = Math.sin(Math.PI * p)
    const lift = Math.round(env * 6)
    const tilt = Math.sin(p * Math.PI * 4) * env * 3 // px the ends go up or down
    for (let col = 0; col < SIZE.w; col++) {
      const dy = Math.round((tilt * (col - (SIZE.w - 1) / 2)) / ((SIZE.w - 1) / 2))
      ctx.drawImage(shakeCanvas, col, 0, 1, SIZE.h, x + col, y - lift + dy, 1, SIZE.h)
    }
  }

  function drawBottle(ctx, x, y, ink, upside, empty) {
    const k = ink === 'negro' ? 'K' : 'w'
    if (upside) {
      panel(ctx, x, y, BOTTLE.w, BOTTLE.h - 8, k)
      panel(ctx, x + 5, y + BOTTLE.h - 9, 6, 8, 'K') // its nozzle, down
      if (!empty) drawInkSwatch(ctx, x + 5, y + 6, ink)
      return
    }
    panel(ctx, x + 5, y, 6, 8, 'K')
    panel(ctx, x, y + 7, BOTTLE.w, BOTTLE.h - 7, k)
    if (!empty) drawInkSwatch(ctx, x + 5, y + 16, ink)
  }

  function drawTank(ctx, ink) {
    const t = tankOf(ink)
    panel(ctx, t.x, t.y, t.w, t.h, 'c')
    const h = Math.round(((t.h - 4) * Math.min(100, pour[ink] ?? 0)) / 100)
    if (h > 0) {
      if (ink === 'negro') {
        fill(ctx, t.x + 2, t.y + t.h - 2 - h, t.w - 4, h, 'K')
        fill(ctx, t.x + 5, t.y + t.h - 2 - h, 2, h, 'g') // the light on the liquid
      }
      else ['1', 'I', 'y'].forEach((p, n) => fill(ctx, t.x + 2 + n * 9, t.y + t.h - 2 - h, n === 2 ? t.w - 22 : 9, h, p))
    }
    for (let y = t.y + 10; y < t.y + t.h - 4; y += 12) fill(ctx, t.x + t.w - 6, y, 4, 1, 'C') // marks
    drawInkSwatch(ctx, t.x + 3, t.y + 3, ink)
    const cap = capOf(ink)
    const opened = capOpen && ink === c()
    panel(ctx, opened ? cap.x + 18 : cap.x, opened ? cap.y - 6 : cap.y, cap.w, cap.h, 'K')
    if (opened) fill(ctx, cap.x + 4, cap.y + 4, 8, 4, 'k') // the open mouth
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    const hint = (typeof HINTS[step] === 'object' ? HINTS[step][kind] : HINTS[step]) ?? ''
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 6, 'w')

    panel(ctx, body.x, body.y, body.w, body.h, 'G')
    fill(ctx, body.x + 1, body.y + 1, body.w - 2, 3, 'w')
    drawText(ctx, model.name, body.x + Math.floor((body.w - textWidth(model.name)) / 2), body.y + 6, 'K')
    drawInkGauge(ctx, body.x + 10, body.y + 18, body.w - 20, INKS[kind].label, bottles ? pour : levels, all)
    panel(ctx, bay.x - 2, bay.y - 2, bay.w + 4, bay.h + 4, 'k')

    if (bottles) {
      for (const ink of all) drawTank(ctx, ink)
      // A stream of ink while pouring.
      if (step === 'pour' && drag && overMouth(item)) {
        const m = capOf(c())
        fill(ctx, m.x + 7, item.y + BOTTLE.h, 2, Math.max(0, m.y + 6 - (item.y + BOTTLE.h)), c() === 'negro' ? 'k' : '1')
      }
      if (step !== 'done' && step !== 'finished') drawBottle(ctx, item.x, item.y, c(), step === 'pour' && drag && overMouth(item), item.empty)
      return
    }

    // The bay: the cartridges in their slots (the carriage under the printer's lid).
    if (kind === 'cartucho') {
      const car = carriage()
      fill(ctx, bay.x + 2, car.y + 14, bay.w - 4, 4, 'g') // its rail
      panel(ctx, car.x, car.y, car.w, car.h, 'K')
    }
    for (const ink of all) {
      const s = slotOf(ink)
      fill(ctx, s.x - 1, s.y - 1, s.w + 2, s.h + 2, 'K') // the empty slot
      if (placed.has(ink)) drawCart(ctx, s.x, s.y, ink)
      else if (!out.has(ink)) drawCart(ctx, s.x, s.y, ink, true)
    }
    // The door or lid, over the bay.
    const d = door()
    if (d.h > 0) {
      panel(ctx, d.x, d.y, d.w, d.h, 'g')
      fill(ctx, d.x + 1, d.y + 1, d.w - 2, 2, 'G')
    }
    const hd = handle()
    panel(ctx, hd.x, hd.y + 3, hd.w, 5, 'K')

    // The bin, while an old one has to go.
    if (step === 'out' || drag?.what === 'old') {
      panel(ctx, bin.x, bin.y, bin.w, bin.h, 'g')
      fill(ctx, bin.x - 2, bin.y, bin.w + 4, 4, 'G')
      for (let x = bin.x + 6; x < bin.x + bin.w - 4; x += 8) fill(ctx, x, bin.y + 8, 2, bin.h - 12, 'K')
    }
    if (old) drawCart(ctx, old.x, old.y, c(), true)
    // The new one, waiting (shaking when tapped).
    if (['out', 'shake', 'in'].includes(step) && !placed.has(c())) {
      if (shakeT) drawShaken(ctx, item.x, item.y, c(), 1 - shakeT / SHAKE_TIME)
      else drawCart(ctx, item.x, item.y, c())
      if (step === 'shake') for (let n = 0; n < SHAKES; n++) fill(ctx, item.x + n * 6, item.y - 6, 4, 3, n < shakes ? 'v' : 'g')
    }
  }

  // What to touch now and where it goes (see guide.js).
  function guide() {
    const dragging = drag !== null
    if (step === 'slide' || step === 'done' || step === 'finished') return { busy: true }
    if (step === 'open' || step === 'close') {
      const opening = step === 'open'
      return { touch: [handle()], goal: [handleGoal(opening)], dragging, over: opening ? open > 0.6 : open < 0.4, arrow: opening === lidUp ? 'up' : 'down' }
    }
    if (step === 'out') {
      const s = slotOf(c())
      return { touch: [s], goal: [bin], dragging, over: Boolean(old && inBin(old)) }
    }
    if (step === 'shake') return { touch: [{ ...item, ...SIZE }] }
    if (step === 'in') return { touch: [{ ...item, ...SIZE }], goal: [slotOf(c())], dragging, over: overSlot(item) }
    if (step === 'cap' || step === 'capClose') return { touch: [capOf(c())] }
    if (step === 'pour') {
      const m = capOf(c())
      return { touch: [{ ...item, ...BOTTLE }], goal: [{ x: m.x, y: m.y - 30, w: m.w, h: 30 }], dragging, over: overMouth(item) }
    }
    return { busy: true }
  }

  return { pointer, update, draw, guide, inspect: () => ({ step, kind, colors, i, open, item, old, bin, slots: Object.fromEntries(all.map((ink) => [ink, slotOf(ink)])), handle: handle(), caps: bottles ? Object.fromEntries(all.map((ink) => [ink, capOf(ink)])) : null, pour }) }
}
