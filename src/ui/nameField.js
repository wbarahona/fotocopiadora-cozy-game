// A text field for the shop's name: drawn on the canvas in the game font, typed with the phone's
// own keyboard through an invisible <input> laid exactly over it (tapping it opens the keyboard,
// which only works from a real tap on a real input). What the font can't draw is filtered out.
import { panel, fill, drawText, textWidth } from './draw.js'
import { cleanName, NAME_MAX } from '../shopName.js'

export function createNameField(screen, { onChange = () => {} } = {}) {
  const input = document.createElement('input')
  input.type = 'text'
  input.maxLength = NAME_MAX
  input.autocomplete = 'off'
  input.spellcheck = false
  input.setAttribute('autocapitalize', 'words')
  input.setAttribute('autocorrect', 'off')
  input.setAttribute('enterkeyhint', 'done')
  input.setAttribute('aria-label', 'Nombre de la tienda')
  // Invisible but tappable; 16px so phones don't zoom in on it.
  Object.assign(input.style, {
    position: 'fixed',
    opacity: '0',
    border: '0',
    padding: '0',
    margin: '0',
    fontSize: '16px',
    background: 'transparent',
    zIndex: '10',
  })
  input.addEventListener('input', () => {
    const clean = cleanName(input.value)
    if (clean !== input.value) input.value = clean
    onChange(clean)
  })
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') input.blur()
  })
  let rect = null

  return {
    get value() {
      return input.value
    },
    set value(v) {
      input.value = cleanName(v)
    },
    get focused() {
      return document.activeElement === input
    },
    // Show it at a game-pixel rect (call every frame it's on screen: it follows resizes).
    place(r) {
      rect = r
      if (!input.isConnected) document.body.appendChild(input)
      const box = screen.canvas.getBoundingClientRect()
      Object.assign(input.style, {
        left: `${box.left + r.x * screen.scale}px`,
        top: `${box.top + r.y * screen.scale}px`,
        width: `${r.w * screen.scale}px`,
        height: `${r.h * screen.scale}px`,
      })
    },
    hide() {
      input.blur()
      input.remove()
      rect = null
    },
    draw(ctx, time) {
      if (!rect) return
      const focused = this.focused
      panel(ctx, rect.x, rect.y, rect.w, rect.h, 'w', focused ? 'B' : 'k')
      const text = input.value
      // Keep the end (where you type) visible if it's wider than the box.
      const inner = rect.w - 8
      let shown = text
      while (shown && textWidth(shown) > inner) shown = shown.slice(1)
      drawText(ctx, shown, rect.x + 4, rect.y + 2, 'k')
      if (focused && Math.floor(time * 2) % 2 === 0) fill(ctx, rect.x + 4 + textWidth(shown) + 1, rect.y + 3, 1, rect.h - 6, 'B') // caret
      if (!focused && !text) drawText(ctx, 'Toque para escribir', rect.x + 4, rect.y + 2, 'G')
    },
  }
}
