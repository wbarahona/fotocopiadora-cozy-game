// Converts the greenery sheet (art-src/greenery/greenery.png: trees, bushes, plants, stumps and
// mangoes) into code sprites (src/art/greenery.js), keeping every color and the see-through
// shadows. They have their own palette (GREENERY_PALETTE): draw them with
// drawSprite(ctx, sprite, x, y, GREENERY_PALETTE).
//
//   npm run greenery
//
// Each sprite is a box on the sheet: [x, y, w, h]. Add a line here when the sheet grows.
import fs from 'node:fs'
import { readPNG } from './png.mjs'

const SRC = 'art-src/greenery/greenery.png'
const OUT = 'src/art/greenery.js'
const SPRITES = {
  stump: [8, 1, 32, 30],
  stumpSmall: [64, 1, 16, 14],
  log: [49, 16, 31, 16],
  palm: [82, 1, 36, 53],
  leafyTree: [121, 1, 57, 71],
  roundTree: [181, 1, 56, 64],
  fern: [0, 37, 16, 22],
  sapling: [16, 32, 15, 16],
  sprout: [33, 34, 14, 12],
  sproutSmall: [49, 37, 13, 8],
  seedling: [33, 51, 13, 10],
  tinyA: [49, 50, 7, 7],
  tinyB: [56, 55, 7, 7],
  topiary: [16, 49, 16, 15],
  bush: [16, 64, 16, 16],
  mango: [70, 52, 4, 7], // ripe, with its stem
  mangoGreen: [70, 67, 4, 7], // not ripe yet
}
// One character per color ('.' is transparent).
const CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+-=?@^~!:;<>[]{}()|_'

const { W, H, at } = readPNG(SRC)
const palette = {}
const byColor = {}
const color = (p) => {
  if (p.a === 255) return p.hex
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(p.hex.slice(i, i + 2), 16))
  return `rgba(${r},${g},${b},${+(p.a / 255).toFixed(3)})`
}
const out = {}
for (const [name, [x0, y0, w, h]] of Object.entries(SPRITES)) {
  if (x0 + w > W || y0 + h > H) throw new Error(`${name}: box outside the sheet`)
  out[name] = []
  for (let y = y0; y < y0 + h; y++) {
    let line = ''
    for (let x = x0; x < x0 + w; x++) {
      const p = at(x, y)
      if (p.a === 0) {
        line += '.'
        continue
      }
      const c = color(p)
      if (!byColor[c]) {
        const ch = CHARS[Object.keys(palette).length]
        if (!ch) throw new Error('too many colors on the sheet')
        palette[ch] = c
        byColor[c] = ch
      }
      line += byColor[c]
    }
    out[name].push(line)
  }
}

const js = [
  `// Generated from ${SRC} by scripts/greenery-to-code.mjs (npm run greenery). Do not edit by hand.`,
  '// Draw with drawSprite(ctx, sprite, x, y, GREENERY_PALETTE).',
  '',
  'export const GREENERY_PALETTE = {',
  ...Object.entries(palette).map(([ch, c]) => `  ${JSON.stringify(ch)}: '${c}',`),
  '}',
  '',
  ...Object.entries(out).flatMap(([name, grid]) => [`export const ${name} = [`, ...grid.map((r) => `  ${JSON.stringify(r)},`), ']', '']),
].join('\n')
fs.writeFileSync(OUT, js)
console.log(`${OUT}: ${Object.keys(out).length} sprites, ${Object.keys(palette).length} colors`)
