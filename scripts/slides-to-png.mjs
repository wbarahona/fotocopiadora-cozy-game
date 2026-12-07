// Prologue slides: the user's JPEGs (art-src/prologue-slides/slide-N.jpeg, about 256×192) →
// 176×132 PNGs with at most COLORS colors in art-src/prologue-slides/176/, each with the JSON that
// npm run sprites needs (out: src/art/prologue/slide-N.js). Then: npm run sprites.
// Usage: npm run slides [-- slide-3]
import fs from 'node:fs'
import path from 'node:path'
import { readJPEG, reduce, nearest, writePNG } from './img.mjs'

const SRC = 'art-src/prologue-slides'
const OUT = path.join(SRC, '176')
const SLIDE_W = 176, SLIDE_H = 132
const COLORS = 64

function convert(name) {
  const { pixels } = readJPEG(path.join(SRC, `${name}.jpeg`), SLIDE_W, SLIDE_H)
  const pal = reduce(pixels, COLORS)
  const rgba = Buffer.alloc(pixels.length * 4, 255)
  pixels.forEach((p, i) => pal[nearest(p, pal)].forEach((v, ch) => (rgba[i * 4 + ch] = v)))
  writePNG(path.join(OUT, `${name}.png`), SLIDE_W, SLIDE_H, rgba)
  const id = name.replace(/-(\w)/g, (_, c) => c.toUpperCase()) // slide-1 → slide1
  const cfg = { out: `src/art/prologue/${name}.js`, palette: `${id.toUpperCase()}_PALETTE`, sprites: { [id]: [0, 0, SLIDE_W, SLIDE_H] } }
  fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(cfg, null, 2) + '\n')
  console.log(`${name}: ${SLIDE_W}×${SLIDE_H}, ${new Set(pal.map(String)).size} colors`)
}

fs.mkdirSync(OUT, { recursive: true })
const only = process.argv[2]
for (const f of fs.readdirSync(SRC).sort())
  if (/^slide-\d+\.jpeg$/.test(f) && (!only || f === `${only}.jpeg`)) convert(f.replace('.jpeg', ''))
