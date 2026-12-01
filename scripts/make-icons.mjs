// Draws the game's icon (a little copier with a sheet coming out) and writes every size of it
// to public/: npm run icons. Original pixel art; edit the grid here.
import fs from 'node:fs'
import zlib from 'node:zlib'
import { PALETTE } from '../src/art/palette.js'

const ICON = [
  '................',
  '...kkkkkkkkkk...',
  '..kGGGGGGGGGGk..',
  '..kwwwwwwwwwwk..',
  '.kkkkkkkkkkkkkk.',
  '.kccccccccckvvk.',
  '.kccccccccckvvk.',
  '.kkkkkkkkkkkkkk.',
  '.kGGGGGGGGGGGGk.',
  '.kGkkkkkkkkkkGk.',
  '.kGkwwwwwwwwkGk.',
  '.kgkwBBBBBBwkgk.',
  '.kkkwwwwwwwwkkk.',
  '...kwBBBBwwwk...',
  '...kwwwwwwwwk...',
  '...kkkkkkkkkk...',
]
const BACK = PALETTE.y
const N = ICON.length
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

const CRC = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
  return n >>> 0
})
const crc = (buf) => (buf.reduce((c, b) => CRC[(c ^ b) & 255] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0
function chunk(kind, data) {
  const body = Buffer.concat([Buffer.from(kind, 'latin1'), data])
  const out = Buffer.alloc(body.length + 8)
  out.writeUInt32BE(data.length, 0)
  body.copy(out, 4)
  out.writeUInt32BE(crc(body), body.length + 4)
  return out
}

// size × size, the icon scaled by a whole number and centered; background: a color or none.
function png(size, scale, background = null) {
  const raw = Buffer.alloc(size * (size * 4 + 1))
  const off = Math.floor((size - N * scale) / 2)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const c = ICON[Math.floor((y - off) / scale)]?.[Math.floor((x - off) / scale)]
      const color = c && c !== '.' ? PALETTE[c] : background
      if (color) raw.set([...rgb(color), 255], y * (size * 4 + 1) + 1 + x * 4)
    }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(size, 0)
  head.writeUInt32BE(size, 4)
  head.set([8, 6, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}

function ico(images) {
  const head = Buffer.alloc(6 + images.length * 16)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(images.length, 4)
  let offset = head.length
  images.forEach(([size, data], i) => {
    const o = 6 + i * 16
    head.set([size, size, 0, 0, 1, 0, 32, 0], o)
    head.writeUInt32LE(data.length, o + 8)
    head.writeUInt32LE(offset, o + 12)
    offset += data.length
  })
  return Buffer.concat([head, ...images.map(([, d]) => d)])
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges">${ICON.flatMap((row, y) =>
  [...row.matchAll(/([^.])\1*/g)].map((m) => `<path fill="${PALETTE[m[1]]}" d="M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z"/>`),
).join('')}</svg>\n`

const out = new URL('../public/', import.meta.url)
const write = (name, data) => fs.writeFileSync(new URL(name, out), data)
write('favicon.svg', svg)
write('favicon.ico', ico([[16, png(16, 1)], [32, png(32, 2)], [48, png(48, 3)]]))
write('apple-touch-icon.png', png(180, 9, BACK))
write('icon-192.png', png(192, 10, BACK))
write('icon-512.png', png(512, 28, BACK))
write('icon-maskable-512.png', png(512, 20, BACK)) // everything inside the safe circle
console.log('Icons written to public/')
