// Starting a console's time: the TV shows the console's home screen (original, in the style of
// each console: Ecsbos' green tiles, PleiSteicho's blue waves) and over it the "Console Admin 1.2"
// dialog. Type the minutes the customer asked for, Aceptar. Like the card terminal: less than they
// asked and they'll complain (and pay for what they got); more and they quietly play it (the shop
// loses that). Cancelar closes it without starting (the ticket stays).
// want: { text } (what the customer said, in their bubble); model: the console's type.
// onDone(minutes) when accepted; onCancel() when cancelled.
import { sfx } from '../audio/audio.js'
import { fill, panel, contains, drawText, textWidth, button, buttonRect } from '../ui/draw.js'
import { wrapText } from '../engine/text.js'
import { drawSprite } from '../engine/sprite.js'
import { CONSOLAS } from '../data/consolas.js'
import { JOB_ICONS } from '../art/items.js'

const MAX_DIGITS = 3
const MAX_MINUTES = 180
const TV_H = 232

export function createConsolaAdmin(screen, { want, model, onDone, onCancel = () => {} }) {
  const W = screen.width
  const top = Math.max(2, Math.floor((screen.height - TV_H - 34) / 2))
  const tv = { x: 4, y: top + 32, w: W - 8, h: TV_H }
  const glass = { x: tv.x + 5, y: tv.y + 5, w: tv.w - 10, h: tv.h - 16 }
  // The dialog, the box with the number, the keys and the two buttons.
  // It sits low on the TV, so the console's home screen shows above it.
  const dlg = { x: glass.x + 14, y: glass.y + 62, w: glass.w - 28, h: 0 }
  const box = { x: dlg.x + 10, y: dlg.y + 30, w: dlg.w - 20, h: 16 }
  const KEY = { w: 30, h: 12, gx: 5, gy: 3 }
  const padX = dlg.x + Math.floor((dlg.w - (3 * KEY.w + 2 * KEY.gx)) / 2), padY = box.y + box.h + 8
  const LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Borrar', '0', '']
  const keys = LABELS.map((key, i) => ({ key, x: padX + (i % 3) * (KEY.w + KEY.gx), y: padY + Math.floor(i / 3) * (KEY.h + KEY.gy), w: KEY.w, h: KEY.h })).filter((k) => k.key)
  const pad = { x: padX, y: padY, w: 3 * KEY.w + 2 * KEY.gx, h: 4 * KEY.h + 3 * KEY.gy }
  const btnY = padY + 4 * (KEY.h + KEY.gy) + 4
  const cancel = { ...buttonRect('Cancelar', dlg.x + 8, btnY, 0, 4), id: 'cancel' }
  const ok = { ...buttonRect('Aceptar', 0, btnY, 0, 4), id: 'ok' }
  ok.x = dlg.x + dlg.w - 8 - ok.w
  dlg.h = btnY + ok.h + 7 - dlg.y // just as tall as what's in it
  let typed = ''
  let done = false
  let shake = 0
  let time = 0

  function press(key) {
    if (/^\d$/.test(key)) {
      if (typed.length < MAX_DIGITS && !(typed === '' && key === '0')) typed += key
      sfx('tap')
    } else if (key === 'Borrar') {
      typed = typed.slice(0, -1)
      sfx('tap')
    }
  }

  function pointer(e) {
    if (e.type !== 'down' || done) return
    if (contains(ok, e.x, e.y)) {
      const n = Number(typed || 0)
      if (!n || n > MAX_MINUTES) {
        shake = 0.4
        return sfx('nope')
      }
      done = true
      sfx('ding')
      return onDone(n)
    }
    if (contains(cancel, e.x, e.y)) {
      done = true
      sfx('tap')
      return onCancel()
    }
    const k = keys.find((r) => contains(r, e.x, e.y))
    if (k) press(k.key)
  }

  function update(dt) {
    time += dt
    if (shake > 0) shake -= dt
  }

  // The console's home screen, behind the dialog.
  function drawHome(ctx) {
    const g = glass
    if (model === 'ecsbos') {
      // Dark, a top bar with the profile and the time, rows of tiles (green, white, grey).
      fill(ctx, g.x, g.y, g.w, g.h, '#14181a')
      fill(ctx, g.x, g.y, g.w, 12, '#0f2a14')
      fill(ctx, g.x + 4, g.y + 3, 6, 6, 'x')
      drawText(ctx, 'Ecsbos', g.x + 14, g.y + 2, 'x', { bold: true })
      const colors = ['#2f9e44', '#e9ece6', '#4a5157', '#2f9e44', '#7fb24e', '#4a5157']
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 4; col++) {
          const tw = Math.floor((g.w - 20) / 4), th = 30
          const x = g.x + 6 + col * (tw + 3), y = g.y + 20 + row * (th + 4)
          const big = row === 0 && col === 0
          fill(ctx, x, y, big ? tw * 2 + 3 : tw, th, colors[(row * 4 + col) % colors.length])
          if (big) col++
        }
    } else {
      // Deep blue with soft waves, a row of square icons with one picked.
      for (let y = 0; y < g.h; y++) fill(ctx, g.x, g.y + y, g.w, 1, y < g.h / 2 ? '#0b2a6b' : '#082056')
      for (let i = 0; i < 3; i++)
        for (let x = 0; x < g.w; x++) fill(ctx, g.x + x, Math.round(g.y + g.h * 0.62 + i * 9 + Math.sin(x / 18 + time * 0.8 + i) * 6), 1, 1, i === 1 ? '#3f7fd8' : '#24569e')
      for (let i = 0; i < 5; i++) {
        const x = g.x + 10 + i * 31, y = g.y + 24
        fill(ctx, x, y, 26, 26, i === 0 ? '#e9ece6' : '#163e8a')
        fill(ctx, x + 2, y + 2, 22, 22, i === 0 ? '#2b6fd6' : '#1c4fa8')
      }
      drawText(ctx, 'PleiSteicho', g.x + 10, g.y + 8, 'w', { bold: true })
    }
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    // What they asked for, in their bubble.
    const lines = wrapText(want.text, W - 16)
    panel(ctx, 4, top, W - 8, lines.length * 10 + 6, 'w')
    lines.forEach((l, i) => drawText(ctx, l, 8, top + 3 + i * 10, 'k'))
    // The TV.
    panel(ctx, tv.x, tv.y, tv.w, tv.h, 'K')
    drawHome(ctx)
    // The dialog.
    const dx = shake > 0 ? Math.round(Math.sin(shake * 60) * 2) : 0
    panel(ctx, dlg.x + dx, dlg.y, dlg.w, dlg.h, 'G', 'k')
    fill(ctx, dlg.x + dx + 1, dlg.y + 1, dlg.w - 2, 13, 'B')
    drawSprite(ctx, JOB_ICONS.consola, dlg.x + dx + 4, dlg.y + 3)
    drawText(ctx, 'Console Admin 1.2', dlg.x + dx + 15, dlg.y + 2, 'w', { bold: true })
    drawText(ctx, `Minutos de juego${model ? ` (${CONSOLAS[model].name})` : ''}:`, dlg.x + dx + 10, dlg.y + 18, 'k')
    panel(ctx, box.x + dx, box.y, box.w, box.h, 'w', 'K')
    const cursor = Math.floor(time * 2) % 2 ? '_' : ''
    const shown = (typed || '') + cursor
    drawText(ctx, shown, box.x + dx + box.w - 6 - textWidth(shown, { bold: true }), box.y + 3, 'k', { bold: true })
    for (const k of keys) {
      panel(ctx, k.x + dx, k.y, k.w, k.h, k.key === 'Borrar' ? 'y' : 'w', 'K')
      if (k.key === 'Borrar') {
        // Erase: a small triangle pointing left (the word doesn't fit the key).
        const tx = k.x + dx + Math.floor(k.w / 2) - 3, ty = k.y + Math.floor(k.h / 2)
        for (let i = 0; i < 5; i++) fill(ctx, tx + i, ty - i, 1, 2 * i + 1, 'K')
      } else drawText(ctx, k.key, k.x + dx + Math.floor((k.w - textWidth(k.key)) / 2), k.y + 1, 'K')
    }
    button(ctx, cancel, 'r', { dx })
    button(ctx, ok, 'v', { dx })
  }

  // What to touch now (see guide.js): the number keys, then Aceptar too. Never which number.
  function guide() {
    if (done) return { busy: true }
    return { touch: typed ? [pad, ok] : [pad] }
  }

  return { pointer, update, draw, guide, inspect: () => ({ typed, keys, ok, cancel, pad }) }
}
