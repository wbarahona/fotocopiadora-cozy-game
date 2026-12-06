// Converts sprite sheets into code sprites, keeping every color (see-through ones too) with a
// palette per sheet. Each sheet has a JSON next to it saying how to cut it:
//
//   art-src/greenery/greenery.png + art-src/greenery/greenery.json (or a .ase / .aseprite instead of the .png)
//   {
//     "out": "src/art/greenery.js",          where the code goes
//     "palette": "GREENERY_PALETTE",         name of the exported palette
//     "sprites": { "stump": [8, 1, 32, 30] } name: [x, y, w, h] on the sheet
//   }
//   optional: "scale": 0.5 shrinks each sprite to half size (or 1 over any whole number): each
//   2×2 block becomes the color most of it has, transparent if most of it is; colors listed in
//   "keep" (like eyes: ["#ecdd12"]) win their block so small details survive. Give scaled
//   sprites even boxes so their edges stay aligned between frames.
//   or, for evenly spaced sheets, instead of "sprites":
//     "grid": { "w": 16, "h": 16, "names": ["grass", "dirt", null, "rock"] }  cells in reading order
//                                                                           (null skips one)
//
//   npm run sprites                       converts every sheet in art-src
//   npm run sprites -- greenery           converts just that one (the JSON's name)
//   npm run sprites -- greenery --find    lists the separate drawings on the sheet and their boxes
//
// Draw the sprites with drawSprite(ctx, sprite, x, y, THE_PALETTE). The characters have their own
// converter (npm run sheet): their colors are keys recolored per look.
import fs from 'node:fs'
import path from 'node:path'
import { readPNG } from './png.mjs'
import { readASE } from './ase.mjs'

const ROOT = 'art-src'
// One character per color ('.' is transparent).
const CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+-=?@^~!:;<>[]{}()|_'

// Every JSON under art-src, in any subfolder (e.g. art-src/characters/portraits/128/nando.json).
function sheets(dir = ROOT) {
  const found = []
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) found.push(...sheets(p))
    else if (e.name.endsWith('.json')) found.push(p)
  }
  return found
}

// The sprites' boxes: { name: [x, y, w, h] }.
function boxesOf(cfg, W, H, file) {
  if (cfg.sprites) return cfg.sprites
  if (!cfg.grid) throw new Error(`${file}: needs "sprites" or "grid"`)
  const { w, h, names } = cfg.grid
  const cols = Math.floor(W / w), boxes = {}
  names.forEach((name, i) => {
    if (name) boxes[name] = [(i % cols) * w, Math.floor(i / cols) * h, w, h]
  })
  return boxes
}

// Separate drawings (pixels touching side by side) and their boxes.
function drawings(W, H, at) {
  const seen = new Uint8Array(W * H), found = []
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (seen[y * W + x] || !at(x, y).a) continue
      const stack = [[x, y]], b = [x, y, x, y]
      seen[y * W + x] = 1
      while (stack.length) {
        const [cx, cy] = stack.pop()
        b[0] = Math.min(b[0], cx), b[1] = Math.min(b[1], cy), b[2] = Math.max(b[2], cx), b[3] = Math.max(b[3], cy)
        for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) {
          if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen[ny * W + nx] || !at(nx, ny).a) continue
          seen[ny * W + nx] = 1
          stack.push([nx, ny])
        }
      }
      found.push([b[0], b[1], b[2] - b[0] + 1, b[3] - b[1] + 1])
    }
  return found
}

const inside = ([x, y, w, h], px, py) => px >= x && py >= y && px < x + w && py < y + h
const overlap = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]

function convert(file, find) {
  const cfg = JSON.parse(fs.readFileSync(file, 'utf8'))
  // The sheet: a PNG, or an Aseprite file (first frame, visible layers) with the same name.
  const png = ['.png', '.ase', '.aseprite'].map((ext) => file.replace(/\.json$/, ext)).find((f) => fs.existsSync(f))
  if (!png) throw new Error(`${file}: no .png, .ase or .aseprite with the same name beside it`)
  const { W, H, at } = png.endsWith('.png') ? readPNG(png) : readASE(png)
  const boxes = boxesOf(cfg, W, H, file)
  const named = Object.entries(boxes)

  if (find) {
    console.log(`${png} (${W}×${H}): separate drawings as [x, y, w, h]`)
    for (const d of drawings(W, H, at)) {
      const by = named.filter(([, b]) => overlap(b, d)).map(([n]) => n)
      console.log(`  ${JSON.stringify(d).padEnd(20)} ${by.length ? by.join(', ') : '(no sprite yet)'}`)
    }
    return
  }

  // A box may hang off the sheet's edges (that part is transparent), but not lie all outside it.
  for (const [name, [x, y, w, h]] of named) if (x >= W || y >= H || x + w <= 0 || y + h <= 0) throw new Error(`${file}: "${name}" is outside the sheet`)
  named.forEach(([a, ba], i) => named.slice(i + 1).forEach(([b, bb]) => {
    if (overlap(ba, bb)) throw new Error(`${file}: "${a}" and "${b}" overlap`)
  }))
  let loose = 0
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y).a && !named.some(([, b]) => inside(b, x, y))) loose++
  if (loose) console.warn(`${file}: ${loose} drawn pixels aren't in any sprite (see --find)`)

  const palette = {}, byColor = {}
  const color = (p) => {
    if (p.a === 255) return p.hex
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(p.hex.slice(i, i + 2), 16))
    return `rgba(${r},${g},${b},${+(p.a / 255).toFixed(3)})`
  }
  // The pixel (or block of pixels, when scaled) at (x, y) of the sprite's grid: a color or null.
  const n = cfg.scale ? Math.round(1 / cfg.scale) : 1
  if (n < 1 || Math.abs(1 / n - (cfg.scale ?? 1)) > 1e-9) throw new Error(`${file}: "scale" must be 1 over a whole number (0.5, 0.25...)`)
  const keep = (cfg.keep ?? []).map((c) => c.toLowerCase())
  const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H
  const pixel = (x, y) => {
    if (n === 1) {
      const p = on(x, y) ? at(x, y) : { a: 0 }
      return p.a ? color(p) : null
    }
    const seen = {}
    let empty = 0
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const p = on(x + i, y + j) ? at(x + i, y + j) : { a: 0 }
        if (!p.a) empty++
        else seen[color(p)] = (seen[color(p)] ?? 0) + 1
      }
    if (empty * 2 > n * n) return null
    const kept = keep.find((c) => seen[c])
    if (kept) return kept
    return Object.entries(seen).sort((a, b) => b[1] - a[1])[0][0]
  }
  const out = {}
  for (const [name, [x0, y0, w, h]] of named) {
    out[name] = []
    for (let y = y0; y < y0 + h; y += n) {
      let line = ''
      for (let x = x0; x < x0 + w; x += n) {
        const c = pixel(x, y)
        if (!c) {
          line += '.'
          continue
        }
        if (!byColor[c]) {
          const ch = CHARS[Object.keys(palette).length]
          if (!ch) throw new Error(`${file}: more than ${CHARS.length} colors`)
          palette[ch] = c
          byColor[c] = ch
        }
        line += byColor[c]
      }
      out[name].push(line)
    }
  }

  const js = [
    `// Generated from ${png} by scripts/sprites-to-code.mjs (npm run sprites). Do not edit by hand.`,
    `// Draw with drawSprite(ctx, sprite, x, y, ${cfg.palette}).`,
    '',
    `export const ${cfg.palette} = {`,
    ...Object.entries(palette).map(([ch, c]) => `  ${JSON.stringify(ch)}: '${c}',`),
    '}',
    '',
    ...Object.entries(out).flatMap(([name, grid]) => [`export const ${name} = [`, ...grid.map((r) => `  ${JSON.stringify(r)},`), ']', '']),
  ].join('\n')
  fs.writeFileSync(cfg.out, js)
  console.log(`${cfg.out}: ${named.length} sprites, ${Object.keys(palette).length} colors`)
}

const args = process.argv.slice(2)
const find = args.includes('--find')
const wanted = args.filter((a) => !a.startsWith('--'))
const all = sheets()
const picked = wanted.length ? wanted.map((n) => all.find((f) => path.basename(f, '.json') === n) ?? (() => { throw new Error(`no sheet "${n}" (art-src/**/${n}.json)`) })()) : all
if (!picked.length) console.log('No sheets: add a JSON next to a PNG in art-src (see the top of this script).')
for (const f of picked) convert(f, find)
