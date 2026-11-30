// Card payment at the register: the bank's POS terminal (loaned by "BAQ", a wink at a
// Honduran bank, with its own original logo). Press the green button, the screen shows the
// amount, the customer's card comes to the NFC spot by itself, ¡Ding! Approved.
import { sfx } from '../audio/audio.js'
import { fill, panel, contains, drawText, textWidth } from '../ui/draw.js'
import { paint, drawSprite } from '../engine/sprite.js'

const HEIGHT = 300
const SLIDE_IN = 0.35
const CARD_TIME = 0.9 // the card coming to the terminal
const PROCESS_TIME = 0.6
const APPROVED_TIME = 1.1
const HINTS = {
  press: 'Presione el botón verde.',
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

// amount: what the customer pays; fee: the bank's cut (kept by BAQ). onDone() when finished.
export function createCardPayment(screen, { amount, fee, onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const pos = { x: Math.floor((W - 112) / 2), y: oy + 40, w: 112, h: 196 }
  const lcd = { x: pos.x + 8, y: pos.y + 26, w: pos.w - 16, h: 56 }
  const keys = { x: pos.x + 20, y: pos.y + 92, w: pos.w - 40 }
  const KEY = { w: 20, h: 13, gx: 4, gy: 4 }
  const green = { x: keys.x + 2 * (KEY.w + KEY.gx), y: keys.y + 4 * (KEY.h + KEY.gy), w: KEY.w, h: KEY.h }

  let step = 'press'
  let t = 0
  let time = 0

  function pointer(e) {
    if (e.type !== 'down' || step !== 'press' || time < SLIDE_IN) return
    if (contains(green, e.x, e.y - slideOffset())) {
      step = 'card'
      sfx('beep')
      t = 0
    }
  }

  function update(dt) {
    time += dt
    t += dt
    if (step === 'card' && t >= CARD_TIME) {
      step = 'processing'
      t = 0
    } else if (step === 'processing' && t >= PROCESS_TIME) {
      step = 'approved'
      sfx('ding')
      t = 0
    } else if (step === 'approved' && t >= APPROVED_TIME) {
      step = 'finished'
      onDone()
    }
  }

  // Where the card rests: over the bottom of the screen, by the contactless mark.
  const s0y = () => lcd.y + lcd.h - 16 + slideOffset()

  // The terminal slides up into view at the start.
  const slideOffset = () => {
    const k = Math.min(1, time / SLIDE_IN)
    return Math.round((1 - (1 - (1 - k) ** 3)) * (screen.height - pos.y))
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    const hint = HINTS[step] ?? ''
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 6, 'w')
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
    if (step === 'press') {
      center('Cobrar', s.y + 6, 'B')
      center(money(amount), s.y + 20, 'k', true)
      center('Verde: aceptar', s.y + 40, 'K')
    } else if (step === 'card' || step === 'processing') {
      center(money(amount), s.y + 4, 'k', true)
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
      center(money(amount), s.y + 22, 'k', true)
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
    if (step === 'press' && Math.floor(time * 3) % 2) {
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
      const cx = Math.round(W + 4 - (W + 4 - (lcd.x + 22)) * ease + away * 70)
      const cy = Math.round(s0y() + away * 30)
      drawSprite(ctx, CARD, cx, cy)
    }
    if (step === 'approved' && t < 0.7) {
      const ding = '¡Ding!'
      drawText(ctx, ding, pos.x + pos.w - 10, pos.y + dy - 14 - Math.round(t * 10), 'y', { bold: true })
    }
  }

  return { pointer, update, draw, inspect: () => ({ step, green, amount, fee }) }
}
