// Card payment at the register: the bank's POS terminal (loaned by "BAQ", a wink at a
// Honduran bank, with its own original logo). Type the amount on the keypad and press green.
// The customer hands over the card (face up): tap it to pick it up, it turns onto its edge and
// goes into the swipe slot on the terminal's right side (the 2000s: magnetic stripe, no
// contactless). Drag it down all the way through. Too slow, or now and then a bad read: "Error de
// lectura", swipe again. Then the terminal dials the bank (Marcando, Conectando, Procesando)
// and ¡Clin! Approved.
// Charging too much: the customer complains from off screen and it won't charge until it's right.
// Charging too little: it goes through (the shop loses the difference).
import { sfx } from '../audio/audio.js'
import { fill, panel, contains, drawText, textWidth } from '../ui/draw.js'
import { paint, drawSprite } from '../engine/sprite.js'
import { ANGRY_MARK } from '../art/items.js'

const HEIGHT = 300
const SLIDE_IN = 0.35
const CARD_TIME = 0.6 // the customer handing over the card
const FLIP_TIME = 0.45 // picked up: it turns onto its edge, into the slot
const SLOW_SWIPE = 1.6 // seconds: slower than this and it can't read the stripe
const MISREAD_CHANCE = 0.15 // a bad read now and then (at most once per payment)
const MISREAD_TIME = 1.2
// After the swipe, the terminal calls the bank on the phone line.
const WAITS = [['dial', 'Marcando...', 0.8], ['connect', 'Conectando...', 0.8], ['processing', 'Procesando...', 0.7]]
const APPROVED_TIME = 1.1
const MAX_DIGITS = 5
const ANGRY_TIME = 2.6
const EDGE_W = 5 // the card seen from its edge
const HINTS = {
  card: 'El cliente le da la tarjeta...',
  pick: 'Tome la tarjeta.',
  flip: 'Tome la tarjeta.',
  swipe: 'Deslícela por la ranura, hacia abajo.',
  misread: 'No la leyó. Deslícela otra vez.',
  dial: 'Llamando al banco...',
  connect: 'Llamando al banco...',
  processing: 'Llamando al banco...',
  approved: '¡Pagado!',
}

// BAQ's lion: a lion's head in profile facing right, big shaggy mane (original pixel art).
const LION_ROWS = [
  '...YYYY......',
  '.YYYYYYYY....',
  'YYYYYYuyyy...',
  'YYYYYuyyyky..',
  'YYYYYyyyyyyyy',
  'YYYYYyyyyyyyk',
  'YYYYYyyyyYYy.',
  'YYYYYYyyyy...',
  '.YYYYYYYY....',
  '..YY.YY.YY...',
]
const LION = paint(LION_ROWS[0].length, LION_ROWS.length, (g) =>
  LION_ROWS.forEach((row, y) => [...row].forEach((c, x) => c !== '.' && g.px(x, y, c))),
)

// The customer's card (generic, no brand), about as wide as the terminal like a real one.
// No contactless waves: it's the 2000s.
const CARD = paint(104, 66, (g) => {
  g.box(0, 0, 104, 66, 'b', 'k')
  for (let y = 1; y < 65; y++) for (let x = 1; x < 103; x++) if (x + y * 1.4 > 128) g.px(x, y, 'B') // darker corner
  g.hline(2, 1, 100, 'C')
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [103, 0], [102, 0], [103, 1], [0, 65], [1, 65], [0, 64], [103, 65], [102, 65], [103, 64]]) g.px(x, y, '.')
  for (const [x, y] of [[1, 1], [102, 1], [1, 64], [102, 64]]) g.px(x, y, 'k') // rounded corners
  g.rect(1, 8, 102, 5, 'B') // stripe
  g.box(10, 20, 17, 13, 'y', 'Y') // chip
  g.vline(16, 21, 11, 'Y')
  g.vline(20, 21, 11, 'Y')
  g.hline(11, 24, 5, 'Y')
  g.hline(11, 28, 5, 'Y')
  g.hline(21, 24, 5, 'Y')
  g.hline(21, 28, 5, 'Y')
  for (let n = 0; n < 4; n++) for (let d = 0; d < 4; d++) g.rect(10 + n * 22 + d * 4, 40, 3, 4, 'G') // number
  g.rect(10, 53, 40, 3, 'C') // name
  g.disc(86, 55, 5, 'c') // made-up emblem
  g.disc(92, 55, 5, 'n')
})
const CARD_W = 104, CARD_H = 66

const money = (n) => `L ${n.toFixed(2)}`

// amount: what the customer owes; feeRate: the bank's cut of what's charged.
// onDone(charged, fee) when finished (charged can be less than amount, never more).
// register: 'usted' | 'vos', how the customer complains if charged too much.
export function createCardPayment(screen, { amount, feeRate = 0, onDone, register = 'usted' }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const pos = { x: Math.floor((W - 112) / 2), y: oy + 40, w: 112, h: 196 }
  const lcd = { x: pos.x + 8, y: pos.y + 26, w: pos.w - 16, h: 56 }
  const keys = { x: pos.x + 20, y: pos.y + 92, w: pos.w - 40 }
  const KEY = { w: 20, h: 13, gx: 4, gy: 4 }
  const green = { x: keys.x + 2 * (KEY.w + KEY.gx), y: keys.y + 4 * (KEY.h + KEY.gy), w: KEY.w, h: KEY.h }
  // Every key: digits, '*' and '#' (do nothing), then clear (red), back (yellow), charge (green).
  const LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#', 'clear', 'back', 'ok']
  const keyRects = LABELS.map((key, i) => {
    const r = Math.floor(i / 3), c = i % 3
    return { key, x: keys.x + c * (KEY.w + KEY.gx), y: keys.y + r * (KEY.h + KEY.gy), w: KEY.w, h: KEY.h }
  })
  // The swipe slot: a rail along the terminal's right side, the reader halfway down.
  const rail = { x: pos.x + pos.w, y: pos.y + 14, w: 13, h: pos.h - 28 }
  const edgeX = rail.x + Math.floor((rail.w - EDGE_W) / 2)
  const headY = pos.y + Math.floor(pos.h / 2)
  const startTop = headY - CARD_W - 2 // the whole card above the reader
  const passTop = headY + 2 // the whole stripe went past it
  // Where the card rests face up, handed over: over the keypad.
  const face = { x: Math.floor((W - CARD_W) / 2), y: lcd.y + lcd.h + 4, w: CARD_W, h: CARD_H }

  let step = 'type'
  let typed = '' // the amount being typed, in whole lempiras
  let angry = 0 // seconds left showing the angry customer
  let charged = 0
  let fee = 0
  let t = 0
  let time = 0
  let cardX = W + 4 // face up, sliding in
  let top = startTop // on its edge, in the slot
  let drag = null // { grab }
  let drag0 = 0 // when it started moving
  let misreads = 0

  const edgeRect = () => ({ x: edgeX - 8, y: top, w: EDGE_W + 16, h: CARD_W })

  function press(key) {
    if (/^\d$/.test(key)) {
      if (typed.length < MAX_DIGITS && !(typed === '' && key === '0')) typed += key
      sfx('tap')
    } else if (key === 'back') {
      typed = typed.slice(0, -1)
      sfx('tap')
    } else if (key === 'clear') {
      typed = ''
      sfx('tap')
    } else if (key === 'ok') {
      const n = Number(typed || 0)
      if (n === 0) return sfx('nope')
      if (n > amount) {
        angry = ANGRY_TIME // "¡Hey, me está cobrando de más!"
        return sfx('nope')
      }
      charged = n
      fee = Math.round(n * feeRate)
      angry = 0
      step = 'card'
      t = 0
      cardX = W + 4
      sfx('beep')
    }
  }

  function swiped() {
    drag = null
    if (time - drag0 > SLOW_SWIPE || (misreads === 0 && Math.random() < MISREAD_CHANCE)) {
      misreads++
      step = 'misread'
      t = 0
      return sfx('nope')
    }
    step = WAITS[0][0]
    t = 0
    sfx('beep')
  }

  function pointer(e) {
    if (step === 'pick') {
      if (e.type === 'down' && contains(face, e.x, e.y)) {
        step = 'flip'
        t = 0
        sfx('tap')
      }
      return
    }
    if (step === 'swipe') {
      if (e.type === 'down' && contains(edgeRect(), e.x, e.y)) {
        drag = { grab: e.y - top }
        drag0 = time
      } else if (e.type === 'move' && drag) {
        top = Math.max(startTop, e.y - drag.grab)
        if (top < startTop + 2) drag0 = time // the clock starts when it moves
        if (top >= passTop) swiped()
      } else if (e.type === 'up' && drag) drag = null // let go halfway: it slides back up
      return
    }
    if (e.type !== 'down' || step !== 'type' || time < SLIDE_IN) return
    const k = keyRects.find((r) => contains(r, e.x, e.y - slideOffset()))
    if (k) press(k.key)
  }

  function update(dt) {
    time += dt
    t += dt
    if (angry > 0) angry -= dt
    const wait = WAITS.findIndex(([id]) => id === step)
    if (step === 'card') {
      cardX = Math.round(W + 4 - (W + 4 - face.x) * (1 - (1 - Math.min(1, t / CARD_TIME)) ** 3))
      if (t >= CARD_TIME) {
        step = 'pick'
        t = 0
      }
    } else if (step === 'flip' && t >= FLIP_TIME) {
      step = 'swipe'
      top = startTop
      t = 0
    } else if ((step === 'swipe' && !drag) || step === 'misread') {
      top = Math.max(startTop, top - Math.ceil(dt * 400)) // back up to the start
      if (step === 'misread' && t >= MISREAD_TIME) {
        step = 'swipe'
        t = 0
      }
    } else if (wait >= 0) {
      top += Math.ceil(dt * 300) // out the bottom, back to the customer
      if (t >= WAITS[wait][2]) {
        t = 0
        if (wait + 1 < WAITS.length) {
          step = WAITS[wait + 1][0]
          sfx('beep')
        } else {
          step = 'approved'
          sfx('clin')
        }
      }
    } else if (step === 'approved' && t >= APPROVED_TIME) {
      step = 'finished'
      onDone(charged, fee)
    }
  }

  // The terminal slides up into view at the start.
  const slideOffset = () => {
    const k = Math.min(1, time / SLIDE_IN)
    return Math.round((1 - (1 - (1 - k) ** 3)) * (screen.height - pos.y))
  }

  // The card on its edge: a thin bar as long as the card.
  function drawEdge(ctx, y) {
    fill(ctx, edgeX, y, EDGE_W, CARD_W, 'k')
    fill(ctx, edgeX + 1, y + 1, EDGE_W - 2, CARD_W - 2, 'b')
    fill(ctx, edgeX + 1, y + 1, 1, CARD_W - 2, 'C') // shine
    fill(ctx, edgeX + EDGE_W - 2, y + 1, 1, CARD_W - 2, 'B')
  }

  // Picked up: it turns from lying face up onto its edge, flying to the top of the slot.
  function drawFlip(ctx) {
    const k = Math.min(1, t / FLIP_TIME)
    const ease = 1 - (1 - k) ** 3
    const turn = Math.min(1, k / 0.55) // first a quarter turn (portrait)...
    const squeeze = k < 0.55 ? 1 : Math.max(EDGE_W / CARD_H, 1 - (k - 0.55) / 0.45) // ...then onto its edge
    const from = { x: face.x + CARD_W / 2, y: face.y + CARD_H / 2 }
    const to = { x: edgeX + EDGE_W / 2, y: startTop + CARD_W / 2 }
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.translate(Math.round(from.x + (to.x - from.x) * ease), Math.round(from.y + (to.y - from.y) * ease))
    ctx.rotate((turn * Math.PI) / 2)
    ctx.scale(1, squeeze)
    drawSprite(ctx, CARD, -CARD_W / 2, -CARD_H / 2)
    ctx.restore()
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    const centerX = (text, bold) => Math.floor((W - textWidth(text, { bold })) / 2)
    if (step === 'type') {
      // What to charge, and how.
      const owe = `Cobre L ${amount}`
      drawText(ctx, owe, centerX(owe, true), oy + 2, 'y', { bold: true })
      const how = 'Teclee el monto y presione verde.'
      drawText(ctx, how, centerX(how), oy + 13, 'w')
    } else {
      const hint = HINTS[step] ?? ''
      drawText(ctx, hint, centerX(hint), oy + 6, 'w')
    }
    const dy = slideOffset()
    const at = (r) => ({ ...r, y: r.y + dy })

    // Body and the bank's band with the logo.
    panel(ctx, pos.x, pos.y + dy, pos.w, pos.h, 'K')
    fill(ctx, pos.x + 1, pos.y + dy + 1, pos.w - 2, 18, 'r')
    drawSprite(ctx, LION, pos.x + 6, pos.y + dy + 5)
    drawText(ctx, 'BAQ', pos.x + 23, pos.y + dy + 6, 'w', { bold: true })
    // The swipe rail on the right side: a raised block with the groove down the middle.
    panel(ctx, rail.x - 1, rail.y + dy, rail.w + 1, rail.h, 'G', 'k')
    fill(ctx, edgeX - 1, rail.y + dy + 3, EDGE_W + 2, rail.h - 6, 'k')
    fill(ctx, rail.x + rail.w - 3, headY + dy - 4, 2, 8, 'r') // the reader

    // Screen.
    const s = at(lcd)
    panel(ctx, s.x - 2, s.y - 2, s.w + 4, s.h + 4, 'k')
    fill(ctx, s.x, s.y, s.w, s.h, step === 'approved' ? 'x' : 'c')
    const center = (text, y, color, bold) => drawText(ctx, text, s.x + Math.floor((s.w - textWidth(text, { bold })) / 2), y, color, { bold })
    const wait = WAITS.find(([id]) => id === step)
    if (step === 'type') {
      center('Monto', s.y + 6, 'B')
      const cursor = Math.floor(time * 2) % 2 ? '_' : ' '
      center(`L ${typed || '0'}${cursor}`, s.y + 20, 'k', true)
      center('Verde: cobrar', s.y + 40, 'K')
    } else if (step === 'misread') {
      center('Error de', s.y + 10, 'r', true)
      center('lectura', s.y + 20, 'r', true)
      center('Deslice otra vez', s.y + 38, 'K')
    } else if (wait) {
      center(money(charged), s.y + 4, 'k', true)
      center(wait[1], s.y + 20, 'K')
      // A phone line at work: dots filling in.
      const dots = Math.floor(time * 6) % 6
      for (let i = 0; i < 5; i++) fill(ctx, s.x + 30 + i * 8, s.y + 42, 4, 4, i < dots ? 'B' : 'C')
    } else if (step === 'approved') {
      center('¡Aprobado!', s.y + 8, 'V', true)
      center(money(charged), s.y + 22, 'k', true)
      if (fee > 0) center(`Comisión L${fee}`, s.y + 38, 'K')
    } else {
      center(money(charged), s.y + 4, 'k', true)
      center('Deslice', s.y + 14, 'K')
      center('la tarjeta', s.y + 23, 'K')
      // Which way: arrows running down, on the slot's side.
      const run = Math.floor(time * 8) % 4
      for (let i = 0; i < 2; i++) {
        const ay = s.y + 36 + ((run + i * 4) % 8) * 2, ax = s.x + s.w - 10
        for (let j = 0; j < 3; j++) fill(ctx, ax - j, ay + 2 - j, 2 * j + 1, 1, 'B')
      }
    }

    // Keypad: 1-9, *, 0, #, then red / yellow / green.
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 3; c++) {
        const kx = keys.x + c * (KEY.w + KEY.gx)
        const ky = keys.y + r * (KEY.h + KEY.gy) + dy
        const color = r < 4 ? 'G' : ['r', 'y', 'v'][c]
        panel(ctx, kx, ky, KEY.w, KEY.h, color)
        if (r < 4) {
          const label = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'][r * 3 + c]
          drawText(ctx, label, kx + Math.floor((KEY.w - textWidth(label)) / 2), ky + 2, 'K')
        }
      }

    // The card: handed over face up, then turned onto its edge in the slot.
    if (step === 'card' || step === 'pick') drawSprite(ctx, CARD, cardX, face.y)
    else if (step === 'flip') drawFlip(ctx)
    else if (step === 'swipe' || step === 'misread' || (wait && top < screen.height)) drawEdge(ctx, top)
    if (step === 'approved' && t < 0.7) {
      const clin = '¡Clin!'
      drawText(ctx, clin, pos.x + pos.w - 10, pos.y + dy - 14 - Math.round(t * 10), 'y', { bold: true })
    }

    // Charged too much: the customer peeks in from the bottom-left corner, complaining.
    if (angry > 0) {
      // A voice from off screen: a speech bubble rising from the bottom edge, tail pointing out.
      const rise = Math.min(1, (ANGRY_TIME - angry) / 0.2)
      const lines = register === 'vos' ? ['¡Hey, me estás cobrando de más!', '¡No jodás!'] : ['¡Hey, me está cobrando de más!', '¡Fíjese bien!']
      const bw = Math.max(...lines.map((l) => textWidth(l))) + 10
      const bh = lines.length * 10 + 6
      const bx = 6, by = screen.height - Math.round((bh + 12) * rise)
      panel(ctx, bx, by, bw, bh, 'w')
      fill(ctx, bx + 10, by + bh - 1, 6, 1, 'w') // tail, down toward whoever is talking
      fill(ctx, bx + 11, by + bh, 4, 2, 'w')
      fill(ctx, bx + 12, by + bh + 2, 2, 3, 'w')
      lines.forEach((l, i) => drawText(ctx, l, bx + 5, by + 3 + i * 10, i ? 'r' : 'k', { bold: i === 1 }))
      drawSprite(ctx, ANGRY_MARK, bx + bw - 4, by - 4 - (Math.floor(time * 4) % 2))
    }
  }

  // What to touch now (see guide.js): the digits, then the green key too (never which digits);
  // the card; then the card down the slot.
  function guide() {
    if (step === 'pick') return { touch: [face] }
    if (step === 'swipe') {
      if (!drag && top > startTop + 2) return { busy: true } // sliding back up
      return { touch: [edgeRect()], goal: [{ x: rail.x - 1, y: headY, w: rail.w + 1, h: rail.y + rail.h - headY }], dragging: !!drag, over: false, arrow: 'down' }
    }
    if (step !== 'type' || time < SLIDE_IN) return { busy: true }
    const pad = { x: keys.x, y: keys.y, w: 3 * KEY.w + 2 * KEY.gx, h: 4 * KEY.h + 3 * KEY.gy }
    return { touch: [typed ? green : pad] }
  }

  return { pointer, update, draw, guide, inspect: () => ({ step, top, startTop, passTop, face, edgeRect: edgeRect(), misreads, green, amount, typed, charged, fee, angry, keyRects, slide: slideOffset() }) }
}
