// Card payment at the register: the bank's POS terminal (loaned by "BAQ", a wink at a
// Honduran bank, with its own original logo). Type the amount on the keypad and press green;
// the customer's card comes to the contactless spot by itself, ¡Ding! Approved.
// Charging too much: the customer peeks in angry and it won't charge until it's right.
// Charging too little: it goes through (the shop loses the difference).
import { sfx } from '../audio/audio.js'
import { fill, panel, contains, drawText, textWidth } from '../ui/draw.js'
import { paint, drawSprite, drawSpriteScaled } from '../engine/sprite.js'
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

// The customer's card (generic, no brand): chip and a stripe.
const CARD = paint(34, 22, (g) => {
  g.box(0, 0, 34, 22, 'b', 'k')
  g.rect(1, 15, 32, 3, 'B')
  g.box(4, 5, 7, 6, 'y', 'Y') // chip
  for (let i = 0; i < 3; i++) g.px(26 + i * 2, 8 - i, 'w') // contactless mark
  g.hline(4, 17, 14, 'G')
})

const money = (n) => `L ${n.toFixed(2)}`

// The customer peeking in from the corner, angry about the price.
const ANGRY_FACE = paint(22, 20, (g) => {
  g.disc(11, 11, 9, 'k')
  g.disc(11, 11, 8, 's')
  g.rect(3, 3, 16, 5, 'h') // hair
  g.disc(11, 4, 6, 'h')
  g.line(6, 9, 9, 11, 'k') // angry brows
  g.line(16, 9, 13, 11, 'k')
  g.px(8, 12, 'k')
  g.px(14, 12, 'k')
  g.hline(8, 16, 6, 'k') // frown
  g.px(7, 17, 'k')
  g.px(14, 17, 'k')
})

// amount: what the customer owes; feeRate: the bank's cut of what's charged.
// onDone(charged, fee) when finished (charged can be less than amount, never more).
export function createCardPayment(screen, { amount, feeRate = 0, onDone }) {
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

  // Where the card rests: over the bottom of the screen, by the contactless mark.
  const s0y = () => lcd.y + lcd.h - 12 + slideOffset()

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
    // The green key blinks while it's waiting for you.
    if (step === 'type' && typed && Math.floor(time * 3) % 2) {
      const g = at(green)
      fill(ctx, g.x - 2, g.y - 2, g.w + 4, 1, 'w')
      fill(ctx, g.x - 2, g.y + g.h + 1, g.w + 4, 1, 'w')
      fill(ctx, g.x - 2, g.y - 2, 1, g.h + 4, 'w')
      fill(ctx, g.x + g.w + 1, g.y - 2, 1, g.h + 4, 'w')
    }

    // The customer's card comes in from the right to the NFC spot, then goes away.
    if (step === 'card' || step === 'processing' || step === 'approved') {
      const k = step === 'card' ? Math.min(1, t / CARD_TIME) : 1
      const ease = 1 - (1 - k) ** 3
      const away = step === 'approved' ? Math.min(1, t / 0.4) : 0
      const cx = Math.round(W + 4 - (W + 4 - (lcd.x + 14)) * ease + away * 80)
      const cy = Math.round(s0y() + away * 30)
      drawSpriteScaled(ctx, CARD, cx, cy, 2) // twice as big: a real card next to the terminal
    }
    if (step === 'approved' && t < 0.7) {
      const ding = '¡Ding!'
      drawText(ctx, ding, pos.x + pos.w - 10, pos.y + dy - 14 - Math.round(t * 10), 'y', { bold: true })
    }

    // Charged too much: the customer peeks in from the bottom-left corner, complaining.
    if (angry > 0) {
      const peek = Math.min(1, (ANGRY_TIME - angry) / 0.2)
      const fx = 2, fy = screen.height - Math.round(36 * peek) // twice as big, rising from the corner
      drawSpriteScaled(ctx, ANGRY_FACE, fx, fy, 2)
      drawSprite(ctx, ANGRY_MARK, fx + 38, fy - (Math.floor(time * 4) % 2))
      const line = `¡Epa! Son L${amount}, no L${typed}.`
      const lw = textWidth(line) + 8
      const bx = Math.min(fx + 30, W - lw - 2)
      panel(ctx, bx, fy - 15, lw, 13, 'w')
      drawText(ctx, line, bx + 4, fy - 14, 'k')
    }
  }

  return { pointer, update, draw, inspect: () => ({ step, green, amount, typed, charged, fee, angry, keyRects, slide: slideOffset() }) }
}
