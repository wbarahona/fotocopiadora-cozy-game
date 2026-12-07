// Image helpers for the user's JPEG art (prologue slides, portraits): read a JPEG at a size
// (macOS' sips), reduce its colors (median cut + a few k-means passes) and write an 8-bit PNG.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import { execFileSync } from 'node:child_process'
import { readPNG } from './png.mjs'

// A JPEG's pixels as [r, g, b], resized to w×h (or its own size without them).
export function readJPEG(file, w, h) {
  const tmp = path.join(os.tmpdir(), `jpeg-${process.pid}-${path.basename(file)}.png`)
  execFileSync('sips', ['-s', 'format', 'png', ...(w ? ['-z', String(h), String(w)] : []), file, '--out', tmp], { stdio: 'ignore' })
  const img = readPNG(tmp)
  fs.rmSync(tmp)
  const pixels = []
  for (let y = 0; y < img.H; y++)
    for (let x = 0; x < img.W; x++) {
      const { hex } = img.at(x, y)
      pixels.push([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)))
    }
  return { W: img.W, H: img.H, pixels }
}

// ---- PNG writer (8-bit RGB) -------------------------------------------------------------------
const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk(kind, data) {
  const len = Buffer.alloc(4), body = Buffer.concat([Buffer.from(kind, 'latin1'), data]), sum = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  sum.writeUInt32BE(crc(body))
  return Buffer.concat([len, body, sum])
}
// rgba: W×H×4 bytes (alpha 0 = see-through).
export function writePNG(file, W, H, rgba) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(W, 0)
  ihdr.writeUInt32BE(H, 4)
  ihdr[8] = 8
  ihdr[9] = 6 // RGBA
  const raw = Buffer.alloc(H * (W * 4 + 1))
  for (let y = 0; y < H; y++) rgba.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4)
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  fs.writeFileSync(file, Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]))
}

// ---- Color reduction --------------------------------------------------------------------------
function medianCut(pixels, n) {
  let boxes = [pixels]
  while (boxes.length < n) {
    let best = -1, bestRange = -1, bestCh = 0
    boxes.forEach((b, i) => {
      if (b.length < 2) return
      for (let ch = 0; ch < 3; ch++) {
        let lo = 255, hi = 0
        for (const p of b) { lo = Math.min(lo, p[ch]); hi = Math.max(hi, p[ch]) }
        if (hi - lo > bestRange) { bestRange = hi - lo; best = i; bestCh = ch }
      }
    })
    if (best < 0) break
    const b = boxes[best].sort((a, c) => a[bestCh] - c[bestCh]), mid = b.length >> 1
    boxes.splice(best, 1, b.slice(0, mid), b.slice(mid))
  }
  return boxes.map((b) => [0, 1, 2].map((ch) => b.reduce((s, p) => s + p[ch], 0) / b.length))
}
const dist = (a, b) => 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2
export const nearest = (p, pal) => {
  let bi = 0, bd = Infinity
  pal.forEach((c, i) => { const d = dist(p, c); if (d < bd) { bd = d; bi = i } })
  return bi
}
export function reduce(pixels, n) {
  let pal = medianCut(pixels.map((p) => p.slice()), n)
  for (let pass = 0; pass < 6; pass++) {
    const sum = pal.map(() => [0, 0, 0, 0])
    for (const p of pixels) {
      const s = sum[nearest(p, pal)]
      s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++
    }
    pal = pal.map((c, i) => (sum[i][3] ? [sum[i][0] / sum[i][3], sum[i][1] / sum[i][3], sum[i][2] / sum[i][3]] : c))
  }
  return pal.map((c) => c.map(Math.round))
}

