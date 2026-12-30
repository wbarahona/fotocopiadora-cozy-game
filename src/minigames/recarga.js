// Recarga: a close-up of the shop's cheap phone (an original "Motoral" candybar: silver, round
// screen, curved keypad, Send and End). With both carriers' phones, first pick the right one.
// Dial *123# + the customer's number + #, Send; 1 Recarga (type the amount) or 2 Paquete (pick
// it), Send; check "¿Enviar L50 a 9876-5432?", Send. End starts over at any point.
// The phone sends whatever was typed: a wrong number still goes out (game.js deals with it).
// want: the request ({ carrier, number, amount, paquete }); phones: { carrier: { saldo } } owned.
// onDone({ carrier, number, amount, paquete }) once it's sent.
import { sfx } from '../audio/audio.js'
import { fill, panel, contains, drawText, textWidth, button, buttonRect, BUTTON_H } from '../ui/draw.js'
import { drawSprite, drawSpriteScaled } from '../engine/sprite.js'
import { wrapText } from '../engine/text.js'
import { CARRIERS, PAQUETES, showNumber } from '../data/recargas.js'
import { LOGOS, SMALL_PHONES } from '../art/recargas.js'
import { helpOn } from './guide.js'

const PW = 112, PH = 236 // the phone
const SEND_TIME = 1
const DONE_TIME = 1.3
const SILVER = ['#eef0f4', '#d9dce3', '#bfc3cd', '#a3a8b4'] // light → dark
const LCD = '#b4c9a8'
// The round screen: its center (from the phone's top), the LCD's radii and the bezel's.
const SCREEN_Y = 62
const LCD_RX = 38, LCD_RY = 30
const BEZEL_RX = 43, BEZEL_RY = 34
const lcdHalf = (dy) => LCD_RX * Math.sqrt(Math.max(0, 1 - (dy / LCD_RY) ** 2)) // half its width at that row
const LCD_INK = 'k' // palette letter (text is drawn from palette colors)
const BEZEL = '#3b404b'

// How wide the phone is at each row: a dome on top, a waist, a round bottom (like the old ones).
function halfWidth(y) {
  if (y < 64) return 56 * Math.sqrt(1 - ((64 - y) / 64) ** 2)
  if (y < 132) return 56 - ((y - 64) / 68) * 12 // narrows to the waist
  if (y < PH - 34) return 44 + ((y - 132) / (PH - 34 - 132)) * 4
  return 48 * Math.sqrt(1 - ((y - (PH - 34)) / 34) ** 2)
}

export function createRecargaGame(screen, { want, phones, register = 'usted', onDone }) {
  const W = screen.width
  const owned = Object.keys(phones)
  const top = Math.max(2, Math.floor((screen.height - PH - 40) / 2))
  const px = Math.floor((W - PW) / 2), py = top + 38
  const cx = px + PW / 2
  // Keys (screen rects): the keypad, Send (left, green) and End (right, red).
  const LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']
  const keys = LABELS.map((key, i) => {
    const r = Math.floor(i / 3), c = i % 3
    return { key, x: px + 14 + c * 29, y: py + 140 + r * 19, w: 26, h: 15 }
  })
  const send = { key: 'send', x: px + 12, y: py + 114, w: 24, h: 16 }
  const end = { key: 'end', x: px + PW - 36, y: py + 114, w: 24, h: 16 }
  const pad = { x: keys[0].x, y: keys[0].y, w: keys[2].x + keys[2].w - keys[0].x, h: keys[11].y + keys[11].h - keys[0].y }
  // Picking a phone (with both): two big phones side by side.
  const pickRects = owned.map((c, i) => ({ carrier: c, x: Math.floor(W / 2) - 70 + i * 76, y: top + 70, w: 64, h: 104 }))
  // With both phones, "< Volver" under the phone goes back to the picker (easy to grab the wrong one).
  const backRect = (() => {
    const r = buttonRect('< Volver', 0, 0)
    const below = screen.height - (py + PH)
    return { ...r, x: Math.floor((W - r.w) / 2), y: py + PH + Math.max(1, Math.min(8, below - BUTTON_H - 2)) }
  })()
  const canGoBack = () => owned.length > 1 && ['dial', 'menu', 'amount', 'paquete', 'confirm', 'error'].includes(step)

  let carrier = owned.length === 1 ? owned[0] : null
  let step = carrier ? 'dial' : 'pick' // pick → dial → menu → amount | paquete → confirm → sending → done; error
  let typed = ''
  let number = null
  let amount = 0
  let paquete = null
  let error = ''
  let t = 0
  let time = 0

  const reset = () => {
    step = 'dial'
    typed = ''
    number = null
    paquete = null
    amount = 0
    error = ''
  }
  const fail = (text) => {
    step = 'error'
    error = text
    sfx('nope')
  }
  const saldo = () => phones[carrier]?.saldo ?? 0

  function pressSend() {
    sfx('beep')
    if (step === 'dial') {
      const m = typed.match(/^\*123#(\d{8})#$/)
      if (!m) return fail('Código inválido.')
      if (m[1][0] !== CARRIERS[carrier].prefix) return fail(`Número no es ${CARRIERS[carrier].name}.`)
      number = m[1]
      step = 'menu'
    } else if (step === 'menu') {
      if (typed === '1') step = 'amount'
      else if (typed === '2') step = 'paquete'
      else return fail('Opción inválida.')
    } else if (step === 'amount') {
      const n = Number(typed || 0)
      if (!n) return fail('Monto inválido.')
      if (n > saldo()) return fail('Saldo insuficiente.')
      amount = n
      step = 'confirm'
    } else if (step === 'paquete') {
      const p = PAQUETES.find((q) => String(q.n) === typed)
      if (!p) return fail('Opción inválida.')
      if (p.price > saldo()) return fail('Saldo insuficiente.')
      paquete = p.n
      amount = p.price
      step = 'confirm'
    } else if (step === 'confirm') {
      step = 'sending'
      t = 0
      return
    } else return
    typed = ''
  }

  function press(key) {
    if (key === 'end') {
      sfx('tap')
      return reset()
    }
    if (key === 'send') return pressSend()
    if (!['dial', 'menu', 'amount', 'paquete'].includes(step)) return
    const max = step === 'dial' ? 16 : step === 'amount' ? 3 : 1
    if (typed.length < max) typed += key
    sfx('tap')
  }

  function pointer(e) {
    if (e.type !== 'down') return
    if (step === 'pick') {
      const p = pickRects.find((r) => contains(r, e.x, e.y))
      if (!p) return
      carrier = p.carrier
      sfx('tap')
      return reset()
    }
    if (step === 'sending' || step === 'done') return
    if (canGoBack() && contains(backRect, e.x, e.y)) {
      reset()
      carrier = null
      step = 'pick'
      return
    }
    const k = [...keys, send, end].find((r) => contains(r, e.x, e.y))
    if (k) press(k.key)
  }

  function update(dt) {
    time += dt
    t += dt
    if (step === 'sending' && t >= SEND_TIME) {
      step = 'done'
      t = 0
      sfx('ding')
    } else if (step === 'done' && t >= DONE_TIME) {
      step = 'finished'
      onDone({ carrier, number, amount, paquete })
    }
  }

  // ---- Drawing ----------------------------------------------------------------
  function drawRequest(ctx) {
    // What the customer asked for, in their bubble (the number stays in sight). It sits just
    // above the Ayudas hint and grows upward; if the karma prefix makes it too tall, it drops it.
    const bottom = py - 14
    const fit = (text) => wrapText(text, W - 16)
    let lines = fit(want.text)
    if (bottom - (lines.length * 10 + 6) < 2 && want.plain) lines = fit(want.plain)
    const h = lines.length * 10 + 6
    const y = Math.max(2, bottom - h)
    panel(ctx, 4, y, W - 8, h, 'w')
    lines.forEach((l, i) => drawText(ctx, l, 8, y + 3 + i * 10, 'k'))
  }

  function drawPhone(ctx) {
    // Body: row by row, lit from the left.
    for (let y = 0; y < PH; y++) {
      const hw = Math.round(halfWidth(y))
      if (hw <= 0) continue
      const x0 = Math.round(cx - hw), w = hw * 2
      fill(ctx, x0, py + y, w, 1, '#2b2133')
      for (let i = 1; i < w - 1; i++) {
        const k = i / w
        const c = k < 0.18 ? SILVER[1] : k < 0.5 ? SILVER[0] : k < 0.85 ? SILVER[1] : SILVER[2]
        fill(ctx, x0 + i, py + y, 1, 1, c)
      }
    }
    // The emblem (original): a ring with a little wave, on top.
    ctx.fillStyle = SILVER[3]
    for (let a = 0; a < 40; a++) fill(ctx, Math.round(cx + Math.cos(a / 6.37) * 6), Math.round(py + 13 + Math.sin(a / 6.37) * 6), 1, 1, SILVER[3])
    for (let i = -3; i <= 3; i++) fill(ctx, cx + i, py + 13 + Math.round(Math.sin(i) * 1.5), 1, 1, SILVER[3])
    // Round screen in its dark bezel.
    const sx = cx, sy = py + SCREEN_Y
    for (let y = -BEZEL_RY; y <= BEZEL_RY; y++) {
      const hb = Math.round(BEZEL_RX * Math.sqrt(Math.max(0, 1 - (y / BEZEL_RY) ** 2)))
      fill(ctx, sx - hb, sy + y, hb * 2, 1, BEZEL)
      if (Math.abs(y) <= LCD_RY) fill(ctx, sx - Math.round(lcdHalf(y)), sy + y, Math.round(lcdHalf(y)) * 2, 1, LCD)
    }
    drawScreen(ctx, sx, sy)
    // Soft keys, the round navigation pad, Send and End.
    for (const r of [{ x: px + 14, y: py + 99 }, { x: px + PW - 30, y: py + 99 }]) panel(ctx, r.x, r.y, 16, 9, SILVER[2], '#2b2133')
    panel(ctx, cx - 14, py + 99, 28, 26, SILVER[1], '#2b2133')
    fill(ctx, cx - 4, py + 109, 8, 6, SILVER[3])
    panel(ctx, send.x, send.y, send.w, send.h, '#6aa84f', '#2b2133')
    panel(ctx, end.x, end.y, end.w, end.h, '#d24a43', '#2b2133')
    for (const [r, up] of [[send, true], [end, false]]) {
      // a handset: up for Send, down for End
      const hx = r.x + 6, hy = r.y + 5
      fill(ctx, hx, hy + (up ? 0 : 4), 3, 3, 'w')
      fill(ctx, hx + 3, hy + 2, 6, 2, 'w')
      fill(ctx, hx + 9, hy + (up ? 0 : 4), 3, 3, 'w')
    }
    // Keypad.
    for (const k of keys) {
      panel(ctx, k.x, k.y, k.w, k.h, SILVER[0], SILVER[3])
      drawText(ctx, k.key, k.x + Math.floor((k.w - textWidth(k.key, { bold: true })) / 2), k.y + 3, 'K', { bold: true })
    }
    // The model plate at the bottom.
    const label = 'Motoral'
    panel(ctx, cx - 20, py + PH - 20, 40, 12, SILVER[2], SILVER[3])
    drawText(ctx, label, cx - Math.floor(textWidth(label) / 2), py + PH - 19, 'K')
  }

  // The text on the round screen: up to 4 lines, each kept inside the screen's width at its own
  // row (it's narrower at the top and bottom). The long ones (the typed code) go in the middle.
  function drawScreen(ctx, sx, sy) {
    const lines = []
    const cursor = Math.floor(time * 2) % 2 ? '_' : ''
    if (step === 'dial') lines.push(CARRIERS[carrier].name, `Saldo L${saldo()}`, typed + cursor, '')
    else if (step === 'menu') lines.push(CARRIERS[carrier].name, '1 Recarga', '2 Paquete', `> ${typed}${cursor}`)
    else if (step === 'amount') lines.push('Recarga a', showNumber(number), 'Monto L:', `${typed}${cursor}`)
    else if (step === 'paquete') lines.push(...PAQUETES.map((p) => `${p.n} ${p.days} L${p.price}`), `> ${typed}${cursor}`)
    else if (step === 'confirm') lines.push('¿Enviar', `L${amount} a`, `${showNumber(number)}?`, 'Send: Sí')
    else if (step === 'sending') lines.push('', 'Enviando' + '.'.repeat(1 + (Math.floor(time * 3) % 3)))
    else if (step === 'done') lines.push('', 'Recarga', 'exitosa')
    else if (step === 'error') lines.push(...wrapText(error, 50).slice(0, 2), 'End: volver')
    const y0 = sy - Math.round((lines.length * 10) / 2) + 1
    lines.forEach((line, i) => {
      const top = y0 + i * 10 - sy, bottom = top + 8 // the text's rows, from the screen's center
      const room = 2 * Math.min(lcdHalf(top), lcdHalf(bottom)) - 6
      let l = line
      while (l && textWidth(l) > room) l = l.slice(1) // keep the end (where you type) in sight
      drawText(ctx, l, sx - Math.floor(textWidth(l) / 2), y0 + i * 10, LCD_INK)
    })
  }

  function drawPicker(ctx) {
    const title = '¿Cuál teléfono?'
    drawText(ctx, title, Math.floor((W - textWidth(title, { bold: true })) / 2), top + 50, 'w', { bold: true })
    for (const r of pickRects) {
      drawSpriteScaled(ctx, SMALL_PHONES[r.carrier], r.x, r.y, 8)
      const logo = LOGOS[r.carrier]
      drawSprite(ctx, logo, r.x + Math.floor((r.w - logo[0].length) / 2), r.y + r.h + 6)
    }
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    drawRequest(ctx)
    if (step === 'pick') return drawPicker(ctx)
    drawPhone(ctx)
    // Ayudas: how to dial, while dialing (the number is the customer's, in the bubble above).
    if (helpOn() && (step === 'dial' || step === 'error')) {
      const hint = 'Marque *123#número# y Send'
      drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), py - 11, 'y')
    }
    const logo = LOGOS[carrier]
    drawSprite(ctx, logo, px + PW - logo[0].length, py + 8) // whose phone this is, beside its top
    if (canGoBack()) button(ctx, backRect, 'B')
  }

  // What to touch now (see guide.js): the phones, the keypad, Send or End. Never which digits.
  function guide() {
    if (step === 'pick') return { touch: pickRects }
    // A number of the other carrier: maybe the wrong phone, so Volver too (never says which one).
    if (step === 'error') return { touch: canGoBack() && error.startsWith('Número no es') ? [end, backRect] : [end] }
    if (step === 'confirm') return { touch: [send] }
    if (step === 'sending' || step === 'done' || step === 'finished') return { busy: true }
    const done = step === 'dial' ? /^\*123#\d{8}#$/.test(typed) : typed.length > 0
    return { touch: done ? [send] : [pad] }
  }

  return { pointer, update, draw, guide, inspect: () => ({ step, carrier, typed, number, amount, paquete, error, keys, send, end, pickRects, backRect }) }
}
