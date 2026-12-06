// Sprites are grids of palette characters (array of equal-length strings).
// They are baked into canvases on first draw and cached.
import { PALETTE } from '../art/palette.js'

// Validates a hand-written sprite.
export function rows(name, grid) {
  const w = grid[0].length
  grid.forEach((r, i) => {
    if (r.length !== w) throw new Error(`sprite "${name}" row ${i}: ${r.length} != ${w}`)
    for (const ch of r) if (ch !== '.' && !PALETTE[ch]) throw new Error(`sprite "${name}" unknown color "${ch}"`)
  })
  return grid
}

// Builds a sprite with drawing commands.
export function paint(w, h, draw) {
  const px = Array.from({ length: h }, () => Array(w).fill('.'))
  const set = (x, y, c) => {
    if (x >= 0 && y >= 0 && x < w && y < h) px[y][x] = c
  }
  const g = {
    px: set,
    rect(x, y, rw, rh, c) {
      for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) set(x + i, y + j, c)
    },
    hline: (x, y, len, c) => g.rect(x, y, len, 1, c),
    vline: (x, y, len, c) => g.rect(x, y, 1, len, c),
    // Filled rectangle with an outline.
    box(x, y, rw, rh, fill, line = 'k') {
      g.rect(x, y, rw, rh, line)
      g.rect(x + 1, y + 1, rw - 2, rh - 2, fill)
    },
    line(x0, y0, x1, y1, c) {
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0)
      const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1
      let err = dx + dy
      for (;;) {
        set(x0, y0, c)
        if (x0 === x1 && y0 === y1) break
        const e2 = 2 * err
        if (e2 >= dy) { err += dy; x0 += sx }
        if (e2 <= dx) { err += dx; y0 += sy }
      }
    },
    disc(cx, cy, r, c) {
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.8) set(cx + i, cy + j, c)
    },
    // Copies another sprite in, skipping transparent pixels.
    stamp(grid, x, y) {
      grid.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && set(x + i, y + j, ch)))
    },
  }
  draw(g)
  return px.map((r) => r.join(''))
}

export const flipX = (grid) => grid.map((r) => [...r].reverse().join(''))

// Cache per palette, then per grid.
const caches = new WeakMap()

// The sprite baked into a canvas (cached), e.g. to draw only part of it.
export const spriteCanvas = (grid, palette = PALETTE) => bake(grid, palette)

function bake(grid, palette) {
  let cache = caches.get(palette)
  if (!cache) caches.set(palette, (cache = new WeakMap()))
  let canvas = cache.get(grid)
  if (canvas) return canvas
  canvas = document.createElement('canvas')
  canvas.width = grid[0].length
  canvas.height = grid.length
  const ctx = canvas.getContext('2d')
  grid.forEach((r, y) =>
    [...r].forEach((ch, x) => {
      if (ch === '.') return
      ctx.fillStyle = palette[ch]
      ctx.fillRect(x, y, 1, 1)
    }),
  )
  cache.set(grid, canvas)
  return canvas
}

// palette: maps grid characters to colors (characters use a palette per look).
export function drawSprite(ctx, grid, x, y, palette = PALETTE) {
  ctx.drawImage(bake(grid, palette), Math.round(x), Math.round(y))
}

// The contour of a sprite's drawing (a colored line around it, with a dark one outside), one
// grid per sprite and color. It's 4 pixels bigger: draw it at (x - 2, y - 2).
const outlines = new WeakMap()
export function outlineOf(grid, color) {
  let byColor = outlines.get(grid)
  if (!byColor) outlines.set(grid, (byColor = {}))
  if (byColor[color]) return byColor[color]
  const h = grid.length, w = grid[0].length
  const solid = (x, y) => grid[y]?.[x] !== undefined && grid[y][x] !== '.' && grid[y][x] !== 'x'
  const near = (x, y, d) => {
    for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (Math.abs(i) + Math.abs(j) <= d && solid(x + i, y + j)) return true
    return false
  }
  return (byColor[color] = paint(w + 4, h + 4, (g) => {
    for (let y = -2; y < h + 2; y++)
      for (let x = -2; x < w + 2; x++) if (!solid(x, y)) g.px(x + 2, y + 2, near(x, y, 1) ? color : near(x, y, 2) ? 'k' : '.')
  }))
}

// Same, scaled up by a whole number (still crisp: the canvas never smooths pixels).
export function drawSpriteScaled(ctx, grid, x, y, scale, palette = PALETTE) {
  const canvas = bake(grid, palette)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(canvas, Math.round(x), Math.round(y), canvas.width * scale, canvas.height * scale)
}
