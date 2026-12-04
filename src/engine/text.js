// Crisp pixel text with the mac's Minecraft font (native size 8px).
// Text is rasterized once at native size, then every pixel is snapped to
// fully on or off, so it never looks blurry when the canvas is scaled up.
import { paint, drawSprite } from './sprite.js'

export const FONT_FAMILY = 'MacsMinecraft'
export const FONT_SIZE = 8
const ASCENT = 8 // font pixels above the baseline
const HEIGHT = 11 // room for ascent + descent

export function loadFont() {
  return Promise.all([400, 700].map((w) => document.fonts.load(`${w} ${FONT_SIZE}px ${FONT_FAMILY}`)))
}

// Returns a sprite grid of the text in a palette color.
// trim: remove empty rows above/below (for centering in signs).
export function textSprite(text, color, { bold = false, trim = false } = {}) {
  const font = `${bold ? 700 : 400} ${FONT_SIZE}px ${FONT_FAMILY}`
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  ctx.font = font
  const width = Math.max(1, Math.ceil(ctx.measureText(text).width))
  canvas.width = width
  canvas.height = HEIGHT
  ctx.font = font // resizing resets context state
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#000000'
  ctx.fillText(text, 0, ASCENT + 1)
  const { data } = ctx.getImageData(0, 0, width, HEIGHT)

  let grid = paint(width, HEIGHT, (g) => {
    for (let y = 0; y < HEIGHT; y++)
      for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] >= 128) g.px(x, y, color)
  })
  if (trim) {
    const used = grid.map((r) => /[^.]/.test(r))
    // Blank text (e.g. a space) keeps one empty row instead of no rows.
    grid = used.includes(true) ? grid.slice(used.indexOf(true), used.lastIndexOf(true) + 1) : grid.slice(0, 1)
  }
  return grid
}

// Lines of text stacked and centered, all on the same rows (accents and descenders included),
// so a sign's lines line up whatever letters they have. gap: empty rows between lines.
export function textBlock(lines, color, { bold = false, gap = 1 } = {}) {
  const sprites = lines.map((l) => textSprite(l, color, { bold }))
  const used = sprites.flatMap((g) => g.map((r, y) => (/[^.]/.test(r) ? y : -1)).filter((y) => y >= 0))
  const top = Math.min(...used), bottom = Math.max(...used)
  const lineH = bottom - top + 1
  const w = Math.max(...sprites.map((g) => g[0].length))
  const h = lines.length * lineH + (lines.length - 1) * gap
  return paint(w, h, (g) =>
    sprites.forEach((s, i) => g.stamp(s.slice(top, bottom + 1), Math.floor((w - s[0].length) / 2), i * (lineH + gap))),
  )
}

let measureCtx = null

// Width in pixels of a line of text at the native font size.
export function textWidth(text, { bold = false } = {}) {
  measureCtx ??= document.createElement('canvas').getContext('2d')
  measureCtx.font = `${bold ? 700 : 400} ${FONT_SIZE}px ${FONT_FAMILY}`
  return Math.ceil(measureCtx.measureText(text).width)
}

// Splits text into lines no wider than maxWidth (breaks between words).
export function wrapText(text, maxWidth, opts) {
  const lines = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && textWidth(next, opts) > maxWidth) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

// Text drawn once is kept as a sprite. The clock, money and timers keep making new strings, so
// the cache is bounded: the ones used least recently are dropped (and their canvases freed).
const cache = new Map()
const CACHE_MAX = 400

export function drawText(ctx, text, x, y, color, opts = {}) {
  const key = `${color}|${opts.bold ? 1 : 0}|${text}`
  let grid = cache.get(key)
  if (grid) cache.delete(key) // moved to the end: most recently used
  else grid = textSprite(text, color, opts)
  cache.set(key, grid)
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value)
  drawSprite(ctx, grid, x, y)
}
