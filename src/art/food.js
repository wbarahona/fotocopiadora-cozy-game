// Lunch art: Baleadas Tita's dishes (the user's sprites, 12×10, in the menu card and on the display
// case while the clerk eats) and how they look bitten; placeholders (original, in code) for the bag
// he carries back, hearts and the hungry bubble; and the "Ya vengo" sign on the shop's door.
import { paint } from '../engine/sprite.js'
import { textSprite } from '../engine/text.js'

import * as DISHES from './foodSprites.js'
import * as VENDOR from './streetVendors.js'

// The dishes are the user's sprites (art-src/cat/foods.ase → src/art/foodSprites.js, npm run sprites),
// 12×10, in their own palette: draw them with FOOD_PALETTE.
export const FOOD_PALETTE = DISHES.FOOD_PALETTE
const charOf = (hex) => Object.keys(FOOD_PALETTE).find((ch) => FOOD_PALETTE[ch] === hex)

// Drinks drawn here (placeholders, original), 12×10 in FOOD_PALETTE like the user's dishes, by
// palette color so they keep working if the sheet's letters change. Bottles: cap, neck, label.
const drawn = (rows, colors) => rows.map((r) => [...r].map((ch) => (ch === '.' ? '.' : charOf(colors[ch]))).join(''))
const bottle = (liquid, shade, label, mark) =>
  drawn(
    [
      '....aaa.....',
      '....ara.....',
      '....aLa.....',
      '...aeLLa....',
      '...aeLLa....',
      '...aRRRa....',
      '...aRMRa....',
      '...aLLLa....',
      '...aLSLa....',
      '...aaaaa....',
    ],
    { a: '#000000', r: '#ac3232', e: '#ffffff', L: liquid, S: shade, R: label, M: mark },
  )
const EXTRA = {
  // Coquita: dark cola, red label with a white mark.
  coquita: bottle('#563627', '#45283c', '#ac3232', '#ffffff'),
  // Banana Tropikal: yellow soda, green label with a white mark.
  bananaTropikal: bottle('#e6ed64', '#dbd33d', '#6abe30', '#ffffff'),
  // Agua en bolsa: a pillow of clear plastic, tied at a corner.
  aguaBolsa: drawn(
    [
      '.........aa.',
      '........aga.',
      '..aaaaaagaa.',
      '.agxxxxxxxa.',
      '.axexxxxxxa.',
      '.axxxxxxxxa.',
      '.axxxxxxxxa.',
      '.axxxxxxxga.',
      '..agxxxxga..',
      '...aaaaaa...',
    ],
    { a: '#000000', g: '#c8c6d5', e: '#ffffff', x: '#b3dbed' },
  ),
}
export const FOOD_ICONS = { ...Object.fromEntries(Object.entries(DISHES).filter(([k]) => k !== 'FOOD_PALETTE')), ...EXTRA }
// Drinks: their liquid's colors go to `empty` sip by sip, top rows first; steam fades as it's drunk.
const LIQUID = {
  horchata: { colors: ['#e1d3b5', '#c6bba3'], empty: '#b3dbed' },
  coquita: { colors: ['#563627', '#45283c'], empty: '#b3dbed' },
  bananaTropikal: { colors: ['#e6ed64', '#dbd33d'], empty: '#b3dbed' },
  aguaBolsa: { colors: ['#b3dbed'], empty: '#ffffff' },
}
const STEAM = '#847e87'
// The plate stays when bitten: these colors in the bottom PLATE_ROWS rows.
const PLATE_ROWS = 3
const PLATE = ['#000000', '#ffffff', '#c8c6d5']

// Half-moon of a folded tortilla, for the hungry bubble.
function halfMoon(g, x, y, w, h, dough, shade, filling) {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = (i - (w - 1) / 2) / (w / 2), v = (h - 1 - j) / h
      if (u * u + v * v > 1) continue
      const edge = u * u + v * v > 0.62 || j === h - 1
      g.px(x + i, y + j, edge ? 'k' : j >= h - 3 ? shade : dough)
    }
  for (const f of filling) g.px(x + f[0], y + h - 2, f[1])
}

// The dish after `bite` bites (or sips) of `total`. Food: bites come off the right side with a
// wavy edge, the plate stays, crumbs at the end. Drinks: the liquid goes down from the top, or
// (a mug you can't see into) the steam fades.
const bittenCache = new Map()
export function bitten(id, bite, total) {
  const key = `${id}:${bite}:${total}`
  if (bittenCache.has(key)) return bittenCache.get(key)
  if (VENDOR_FOOD[id]) {
    const grid = vendorBitten(id, bite, total)
    bittenCache.set(key, grid)
    return grid
  }
  const src = FOOD_ICONS[id], h = src.length, w = src[0].length
  const steam = charOf(STEAM)
  let grid
  if (LIQUID[id]) {
    const liquid = LIQUID[id].colors.map(charOf), empty = charOf(LIQUID[id].empty)
    const rows = src.map((r, y) => ([...r].some((ch) => liquid.includes(ch)) ? y : -1)).filter((y) => y >= 0)
    const gone = Math.round((rows.length * bite) / total)
    grid = src.map((r, y) => (rows.indexOf(y) > -1 && rows.indexOf(y) < gone ? [...r].map((ch) => (liquid.includes(ch) ? empty : ch)).join('') : r))
  } else if (src.some((r) => r.includes(steam))) {
    grid = bite > 0 ? src.map((r) => r.replaceAll(steam, '.')) : src
  } else {
    // A quarter of it per bite (of 4), from the right, with a wavy edge.
    const edge = w * (1 - bite / total)
    const plate = (ch, y) => y >= h - PLATE_ROWS && PLATE.includes(FOOD_PALETTE[ch])
    grid = src.map((r, y) => [...r].map((ch, x) => (ch === '.' || plate(ch, y) || x + Math.abs(((y * 3) % 5) - 2) <= edge ? ch : '.')).join(''))
    if (bite >= total) {
      // A few crumbs of the dish's main color on the plate.
      const count = {}
      for (const r of src) for (const ch of r) if (ch !== '.' && !PLATE.includes(FOOD_PALETTE[ch])) count[ch] = (count[ch] ?? 0) + 1
      const crumb = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0]
      if (crumb) grid = grid.map((r, y) => (y === h - PLATE_ROWS ? r.slice(0, 4) + crumb + r.slice(5, 6) + crumb + r.slice(7) : r))
    }
  }
  bittenCache.set(key, grid)
  return grid
}

// ---- The street vendors' food (the user's sprites, art-src/misc/street-view-assets → src/art/
// streetVendors.js, in VENDOR_PALETTE): tiny, life size next to the clerk; the menu card shows them
// at 2×. White is the plate or the cup (the vanilla cone's white is ice cream: cones go whole), so
// it stays, like the paletas' and pilones' wooden stick and the nieve's straw. Each bite takes a
// little of what's eaten, from: 'right' (hot dogs) or 'top'. perPixel: one pixel a bite, then a
// dry bite for what's inside the cup (pilones, nieves); then the empty cup is thrown away.
const WHITE = '#ffffff', STICK = '#d9a066', STRAW = '#9badb7'
const VENDOR_FOOD = {
  hotdogSencillo: { from: 'right', keep: [WHITE] },
  hotdogConTodo: { from: 'right', keep: [WHITE] },
  conoVainilla: { from: 'top' },
  conoFresa: { from: 'top' },
  conoUva: { from: 'top' },
  paletaNaranja: { from: 'top', keep: [STICK] },
  paletaSandia: { from: 'top', keep: [STICK] },
  paletaLimon: { from: 'top', keep: [STICK] },
  pilonTamarindo: { from: 'top', keep: [WHITE, STICK], perPixel: true },
  pilonMango: { from: 'top', keep: [WHITE, STICK], perPixel: true },
  pilonMora: { from: 'top', keep: [WHITE, STICK], perPixel: true },
  nieveSencilla: { from: 'top', keep: [WHITE, STRAW], perPixel: true, straw: true },
  nieveConTodo: { from: 'top', keep: [WHITE, STRAW], perPixel: true, straw: true },
}
const vendorChar = (hex) => Object.keys(VENDOR.VENDOR_PALETTE).find((ch) => VENDOR.VENDOR_PALETTE[ch] === hex)
// The pixels that get eaten, in the order they go.
function edible(id) {
  const src = VENDOR[id]
  const { from, keep = [] } = VENDOR_FOOD[id]
  const kept = keep.map(vendorChar)
  const px = []
  src.forEach((r, y) => [...r].forEach((ch, x) => ch !== '.' && !kept.includes(ch) && px.push({ x, y })))
  return px.sort((a, b) => (from === 'right' ? b.x - a.x || a.y - b.y : a.y - b.y || a.x - b.x))
}
// How many bites (or sips) a food takes.
export function bitesOf(id, drink) {
  if (!VENDOR_FOOD[id]) return drink ? 3 : 4
  return VENDOR_FOOD[id].perPixel ? edible(id).length + 1 : 4
}
function vendorBitten(id, bite, total) {
  const { perPixel, straw } = VENDOR_FOOD[id]
  const px = edible(id)
  const gone = perPixel ? Math.min(bite, px.length) : Math.round((px.length * bite) / total)
  const grid = VENDOR[id].map((r) => [...r])
  for (const { x, y } of px.slice(0, gone)) grid[y][x] = '.'
  // The nieve's straw stays standing in the cup: down from it to the cup, gray where the syrup was.
  if (straw) {
    const s = vendorChar(STRAW), w = vendorChar(WHITE)
    const sx = grid[0].indexOf(s)
    for (let y = 1; sx >= 0 && y < grid.length && grid[y][sx] !== w; y++) if (grid[y][sx] === '.') grid[y][sx] = s
  }
  return grid.map((r) => r.join(''))
}

// Any food's sprite and palette (doña Tita's dishes, the drinks, the vendors' things).
export const foodIcon = (id) => (VENDOR_FOOD[id] ? { grid: VENDOR[id], palette: VENDOR.VENDOR_PALETTE } : { grid: FOOD_ICONS[id], palette: FOOD_PALETTE })
export const foodPalette = (id) => foodIcon(id).palette
// The vendors' carts, 4 frames each (the umbrella sways while he pushes it), handle on the left.
export const CARTS = {
  hotdog: [VENDOR.hotdogCart0, VENDOR.hotdogCart1, VENDOR.hotdogCart2, VENDOR.hotdogCart3],
  helados: [VENDOR.heladosCart0, VENDOR.heladosCart1, VENDOR.heladosCart2, VENDOR.heladosCart3],
}
export const VENDOR_PALETTE = VENDOR.VENDOR_PALETTE

// The bag of food the clerk carries back (white plastic, handles tied on top).
export const FOOD_BAG = paint(8, 9, (g) => {
  g.box(0, 2, 8, 7, 'w')
  g.hline(1, 7, 6, 'G')
  g.px(2, 0, 'k')
  g.px(5, 0, 'k')
  g.rect(2, 1, 4, 1, 'w')
  g.px(1, 1, 'k')
  g.px(6, 1, 'k')
  g.px(3, 4, 'r') // a bit of the box inside
})

// The lunch box from home (Semana Santa): a plastic container with a blue lid.
export const LUNCH_BOX = paint(10, 7, (g) => {
  g.box(0, 2, 10, 5, 'G')
  g.hline(1, 3, 8, 'w') // shine on the plastic
  g.px(3, 4, 'y') // the tamal's leaf showing through
  g.px(4, 4, 'v')
  g.px(6, 4, 'v')
  g.box(0, 0, 10, 3, 'b')
  g.hline(1, 1, 8, 'c')
})

export const HEART = paint(7, 6, (g) => {
  g.rect(1, 0, 2, 1, 'k')
  g.rect(4, 0, 2, 1, 'k')
  g.rect(0, 1, 7, 2, 'k')
  g.rect(1, 1, 2, 2, 'r')
  g.rect(4, 1, 2, 2, 'r')
  g.px(1, 1, 'p')
  g.rect(1, 3, 5, 1, 'k')
  g.rect(2, 3, 3, 1, 'r')
  g.rect(2, 4, 3, 1, 'k')
  g.px(3, 4, 'r')
  g.px(3, 5, 'k')
})

// Attention bubble with a baleada (hungry clerk).
export const FOOD_BUBBLE = paint(11, 12, (g) => {
  g.box(0, 0, 11, 10, 'w')
  for (const [x, y] of [[0, 0], [10, 0], [0, 9], [10, 9]]) g.px(x, y, '.')
  g.rect(4, 9, 3, 1, 'w')
  g.px(5, 10, 'w')
  g.px(4, 10, 'k')
  g.px(6, 10, 'k')
  g.px(5, 11, 'k')
  halfMoon(g, 2, 2, 7, 6, 'u', 'l', [[2, 'H'], [4, 'H']])
})

// "Ya vengo": a cardboard sign on the shop's shut door while the clerk is out to eat (two lines,
// so it fits over the door without shrinking the font). Drawn at (YA_VENGO_X, 74) on the shop's lot.
const SIGN_W = 36
export const YA_VENGO_X = 32 - SIGN_W / 2
export const YA_VENGO = paint(SIGN_W, 21, (g) => {
  g.box(0, 0, SIGN_W, 21, 'u')
  g.hline(1, 19, SIGN_W - 2, 'l')
  const a = textSprite('Ya', 'k', { trim: true, bold: true })
  const b = textSprite('vengo', 'k', { trim: true })
  g.stamp(a, SIGN_W / 2 - Math.floor(a[0].length / 2), 3)
  g.stamp(b, SIGN_W / 2 - Math.floor(b[0].length / 2), 11)
})
