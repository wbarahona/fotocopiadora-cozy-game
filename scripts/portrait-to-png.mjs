// A story portrait from the user's 256×256 JPEG on a plain background (art-src/characters/
// portraits/<name>.jpeg) → a 128×128 see-through PNG with at most COLORS colors in portraits/128/,
// with the JSON npm run sprites needs (out: src/art/portraits/<name>.js). Then: npm run sprites.
// The background is flood-filled from the edges (colors close to the corners' color), so the
// character's dark outline stops it. Usage: npm run portrait -- dona-lidia
import fs from 'node:fs'
import path from 'node:path'
import { readJPEG, reduce, nearest, writePNG } from './img.mjs'

const SRC = 'art-src/characters/portraits'
const OUT = path.join(SRC, '128')
const SIZE = 128
const COLORS = 48
const TOLERANCE = 28 // how far from the background's color still counts as background

const name = process.argv[2]
if (!name) throw new Error('Usage: npm run portrait -- <name> (art-src/characters/portraits/<name>.jpeg)')
const { W, H, pixels } = readJPEG(path.join(SRC, `${name}.jpeg`))

// The background's color: the average of the four corners.
const corners = [0, W - 1, (H - 1) * W, H * W - 1].map((i) => pixels[i])
const bg = [0, 1, 2].map((ch) => corners.reduce((s, p) => s + p[ch], 0) / 4)
const close = (p) => Math.max(...p.map((v, ch) => Math.abs(v - bg[ch]))) <= TOLERANCE

// Flood fill from every edge pixel.
const clear = new Uint8Array(W * H)
const stack = []
for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x)
for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1)
while (stack.length) {
  const i = stack.pop()
  if (clear[i] || !close(pixels[i])) continue
  clear[i] = 1
  const x = i % W, y = (i / W) | 0
  if (x > 0) stack.push(i - 1)
  if (x < W - 1) stack.push(i + 1)
  if (y > 0) stack.push(i - W)
  if (y < H - 1) stack.push(i + W)
}

// Down to 128: each block is see-through if most of it was background, else its average color.
const k = W / SIZE
const out = []
for (let y = 0; y < SIZE; y++)
  for (let x = 0; x < SIZE; x++) {
    const kept = []
    for (let dy = 0; dy < k; dy++)
      for (let dx = 0; dx < k; dx++) {
        const i = (y * k + dy) * W + x * k + dx
        if (!clear[i]) kept.push(pixels[i])
      }
    out.push(kept.length * 2 > k * k ? [0, 1, 2].map((ch) => Math.round(kept.reduce((s, p) => s + p[ch], 0) / kept.length)) : null)
  }

const solid = out.filter(Boolean)
const pal = reduce(solid, COLORS)
const rgba = Buffer.alloc(SIZE * SIZE * 4)
out.forEach((p, i) => {
  if (!p) return
  pal[nearest(p, pal)].forEach((v, ch) => (rgba[i * 4 + ch] = v))
  rgba[i * 4 + 3] = 255
})
fs.mkdirSync(OUT, { recursive: true })
writePNG(path.join(OUT, `${name}.png`), SIZE, SIZE, rgba)
const id = name.replace(/-(\w)/g, (_, c) => c.toUpperCase()) // dona-lidia → donaLidia
const cfg = { out: `src/art/portraits/${name}.js`, palette: `${name.replace(/-/g, '_').toUpperCase()}_PALETTE`, sprites: { [id]: [0, 0, SIZE, SIZE] } }
fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(cfg, null, 2) + '\n')
console.log(`${name}: ${SIZE}×${SIZE}, ${new Set(pal.map(String)).size} colors, ${SIZE * SIZE - solid.length} see-through pixels`)
