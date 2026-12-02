// Card payment at the register: the bank's POS terminal (loaned by "BAQ", a wink at a
// Honduran bank, with its own original logo). Type the amount on the keypad and press green;
// the customer's card comes to the contactless spot by itself, ¡Ding! Approved.
// Charging too much: the customer complains from off screen and it won't charge until it's right.
// Charging too little: it goes through (the shop loses the difference).
import { sfx } from '../audio/audio.js'
import { fill, panel, contains, drawText, textWidth } from '../ui/draw.js'
import { paint, drawSprite } from '../engine/sprite.js'
import { ANGRY_MARK } from '../art/items.js'

const HEIGHT = 300
const SLIDE_IN = 0.35
const CARD_TIME = 0.9 // the card coming to the terminal
const PROCESS_TIME = 0.6
const APPROVED_TIME = 1.1
const MAX_DIGITS = 5
const ANGRY_TIME = 2.6
const HINTS = {
  card: 'El cliente acerca la tarjeta...',
  processing: 'Procesando...',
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
  for (let i = 0; i < 3; i++) {
    // contactless waves
    g.vline(33 + i * 4, 24 - i * 2, 5 + i * 4, 'w')
    g.px(32 + i * 4, 23 - i * 2, 'w')
    g.px(32 + i * 4, 29 + i * 2, 'w')
  }
  for (let n = 0; n < 4; n++) for (let d = 0; d < 4; d++) g.rect(10 + n * 22 + d * 4, 40, 3, 4, 'G') // number
  g.rect(10, 53, 40, 3, 'C') // name
  g.disc(86, 55, 5, 'c') // made-up emblem
  g.disc(92, 55, 5, 'n')
})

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

  let step = 'type'
  let typed = '' // the amount being typed, in whole lempiras
  let angry = 0 // seconds left showing the angry customer
  let charged = 0
  let fee = 0
  let t = 0
  let time = 0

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
        angry = ANGRY_TIME // "¡Epa! Son L25, no L52."
        return sfx('nope')
      }
      charged = n
      fee = Math.round(n * feeRate)
      angry = 0
      step = 'card'
      t = 0
      sfx('beep')
    }
  }

  function pointer(e) {
    if (e.type !== 'down' || step !== 'type' || time < SLIDE_IN) return
    const k = keyRects.find((r) => contains(r, e.x, e.y - slideOffset()))
    if (k) press(k.key)
  }

  function update(dt) {
    time += dt
    t += dt
    if (angry > 0) angry -= dt
    if (step === 'card' && t >= CARD_TIME) {
      step = 'processing'
      t = 0
    } else if (step === 'processing' && t >= PROCESS_TIME) {
      step = 'approved'
      sfx('ding')
      t = 0
    } else if (step === 'approved' && t >= APPROVED_TIME) {
      step = 'finished'
      onDone(charged, fee)
    }
  }

  // Where the card rests: right under the screen's contactless mark, over the keypad.
  const cardX = Math.floor((W - CARD[0].length) / 2)
  const s0y = () => lcd.y + lcd.h - 4 + slideOffset()

  // The terminal slides up into view at the start.
  const slideOffset = () => {
    const k = Math.min(1, time / SLIDE_IN)
    return Math.round((1 - (1 - (1 - k) ** 3)) * (screen.height - pos.y))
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

    // Screen.
    const s = at(lcd)
    panel(ctx, s.x - 2, s.y - 2, s.w + 4, s.h + 4, 'k')
    fill(ctx, s.x, s.y, s.w, s.h, step === 'approved' ? 'x' : 'c')
    const center = (text, y, color, bold) => drawText(ctx, text, s.x + Math.floor((s.w - textWidth(text, { bold })) / 2), y, color, { bold })
    if (step === 'type') {
      center('Monto', s.y + 6, 'B')
      const cursor = Math.floor(time * 2) % 2 ? '_' : ' '
      center(`L ${typed || '0'}${cursor}`, s.y + 20, 'k', true)
      center('Verde: cobrar', s.y + 40, 'K')
    } else if (step === 'card' || step === 'processing') {
      center(money(charged), s.y + 4, 'k', true)
      if (step === 'card') {
        center('Acerque', s.y + 14, 'K')
        center('su tarjeta', s.y + 23, 'K')
      } else center('Procesando...', s.y + 18, 'K')
      // Contactless mark: a small dot and three waves, pulsing outwards.
      const wave = Math.floor(time * 6) % 4
      const mx = s.x + 6, my = s.y + 44
      fill(ctx, mx, my - 1, 2, 2, 'B')
      for (let i = 0; i < 3; i++) if (i < wave) fill(ctx, mx + 4 + i * 3, my - 2 - i * 2, 1, 4 + i * 4, 'B')
    } else {
      center('¡Aprobado!', s.y + 8, 'V', true)
      center(money(charged), s.y + 22, 'k', true)
      if (fee > 0) center(`Comisión L${fee}`, s.y + 38, 'K')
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
    // The customer's card comes in from the right to the NFC spot, then goes away.
    if (step === 'card' || step === 'processing' || step === 'approved') {
      const k = step === 'card' ? Math.min(1, t / CARD_TIME) : 1
      const ease = 1 - (1 - k) ** 3
      const away = step === 'approved' ? Math.min(1, t / 0.4) : 0
      const cx = Math.round(W + 4 - (W + 4 - cardX) * ease + away * (W + 4 - cardX))
      const cy = Math.round(s0y() + away * 20)
      drawSprite(ctx, CARD, cx, cy)
    }
    if (step === 'approved' && t < 0.7) {
      const ding = '¡Ding!'
      drawText(ctx, ding, pos.x + pos.w - 10, pos.y + dy - 14 - Math.round(t * 10), 'y', { bold: true })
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

  // What to touch now (see guide.js): the digits, then the green key too. Never which digits.
  function guide() {
    if (step !== 'type' || time < SLIDE_IN) return { busy: true }
    const pad = { x: keys.x, y: keys.y, w: 3 * KEY.w + 2 * KEY.gx, h: 4 * KEY.h + 3 * KEY.gy }
    return { touch: [typed ? green : pad] }
  }

  return { pointer, update, draw, guide, inspect: () => ({ step, green, amount, typed, charged, fee, angry, keyRects, slide: slideOffset() }) }
}
