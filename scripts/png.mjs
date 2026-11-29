// Minimal PNG decoder (8-bit RGBA, RGB, grayscale(+alpha) or indexed, non-interlaced).
import zlib from 'node:zlib'
import fs from 'node:fs'

export function readPNG(path) {
  const b = fs.readFileSync(path)
  let o = 8, W, H, depth, type, interlace, palette, trns
  const idat = []
  while (o < b.length) {
    const len = b.readUInt32BE(o), kind = b.toString('latin1', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + len)
    if (kind === 'IHDR') { W = d.readUInt32BE(0); H = d.readUInt32BE(4); depth = d[8]; type = d[9]; interlace = d[12] }
    if (kind === 'PLTE') palette = d
    if (kind === 'tRNS') trns = d
    if (kind === 'IDAT') idat.push(d)
    o += 12 + len
  }
  if (depth !== 8 || interlace) throw new Error(`${path}: export as 8-bit, non-interlaced PNG`)
  const bpp = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type]
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = W * bpp, px = Buffer.alloc(W * H * bpp)
  for (let y = 0; y < H; y++) {
    const f = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1))
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[y * stride + x - bpp] : 0, up = y ? px[(y - 1) * stride + x] : 0
      const c = x >= bpp && y ? px[(y - 1) * stride + x - bpp] : 0
      let v = line[x]
      if (f === 1) v += a
      else if (f === 2) v += up
      else if (f === 3) v += (a + up) >> 1
      else if (f === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c }
      px[y * stride + x] = v & 255
    }
  }
  const at = (x, y) => {
    const k = (y * W + x) * bpp
    let r, g, bl, al = 255
    if (type === 6) [r, g, bl, al] = [px[k], px[k + 1], px[k + 2], px[k + 3]]
    else if (type === 2) [r, g, bl] = [px[k], px[k + 1], px[k + 2]]
    else if (type === 0) r = g = bl = px[k]
    else if (type === 4) { r = g = bl = px[k]; al = px[k + 1] }
    else { const i = px[k]; [r, g, bl] = [palette[i * 3], palette[i * 3 + 1], palette[i * 3 + 2]]; if (trns && i < trns.length) al = trns[i] }
    return { hex: '#' + [r, g, bl].map((v) => v.toString(16).padStart(2, '0')).join(''), a: al }
  }
  return { W, H, at }
}
