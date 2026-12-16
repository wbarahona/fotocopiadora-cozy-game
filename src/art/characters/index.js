// Builds a character's frames by stacking part layers for a look.
// Frames are 16×32: rows down/right/up/left, 4 walk frames each (stand, step, stand, step).
import { PARTS } from './parts/index.js'
import { lookPalette } from './looks.js'

export const DIRS = ['down', 'right', 'up', 'left']
export const FRAME_W = 16
export const FRAME_H = 32
export const FEET_Y = 28 // frame row that sits on the bottom edge of the tile
const HATS = ['gorra'] // extras drawn over the hair

// The part names stacked for a look, bottom to top (the dev Character Lab uses it too, and
// may leave a slot empty).
export function layerNames(look) {
  const names = ['body']
  if (look.body === 'mujer') names.push('face-mujer')
  if (look.shoes && look.bottom !== 'falda') names.push(`shoes-${look.shoes}`)
  if (look.bottom) names.push(`bottom-${look.bottom}`)
  if (look.top) names.push(`top-${look.top}`)
  // Extras go over the clothes; hats go over the hair.
  const hats = (look.extras ?? []).filter((e) => HATS.includes(e))
  for (const extra of look.extras ?? []) if (!hats.includes(extra)) names.push(`extra-${extra}`)
  if (look.hair) names.push(`hair-${look.hair}`)
  for (const hat of hats) names.push(`extra-${hat}`)
  return names
}

function layersFor(look) {
  return layerNames(look).map((n) => {
    if (!PARTS[n]) throw new Error(`character part "${n}" not found`)
    return PARTS[n]
  })
}

function stack(grids) {
  const out = grids[0].map((r) => [...r])
  for (const g of grids.slice(1))
    g.forEach((r, y) => {
      for (let x = 0; x < r.length; x++) if (r[x] !== '.') out[y][x] = r[x]
    })
  return out.map((r) => r.join(''))
}

// Shorter characters (students): drop a hair row, a forehead row and a shirt row,
// then pad the top so the feet stay on the tile.
const SHORT_DROP = [9, 13, 20]
export function shorten(grid) {
  const kept = grid.filter((_, y) => !SHORT_DROP.includes(y))
  return [...SHORT_DROP.map(() => '.'.repeat(FRAME_W)), ...kept]
}

const cache = new Map()

// Returns { palette, frames: { down: [4 grids], right, up, left } }.
export function buildCharacter(look) {
  const key = JSON.stringify(look)
  let built = cache.get(key)
  if (built) return built
  const layers = layersFor(look)
  const frame = (d, c) => {
    const grid = stack(layers.map((l) => l[d][c]))
    return look.short ? shorten(grid) : grid
  }
  const frames = Object.fromEntries(DIRS.map((d) => [d, [0, 1, 2, 3].map((c) => frame(d, c))]))
  built = { palette: lookPalette(look), frames }
  cache.set(key, built)
  return built
}
