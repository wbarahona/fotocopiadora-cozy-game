// Minimal Aseprite (.ase / .aseprite) reader: the first frame, with its visible layers stacked
// (normal blending, layer and cel opacity). RGBA, grayscale and indexed color modes; raw and
// compressed cels. Same result shape as readPNG: { W, H, at(x, y) → { hex, a } }.
// Format: https://github.com/aseprite/aseprite/blob/main/docs/ase-file-specs.md
import zlib from 'node:zlib'
import fs from 'node:fs'

export function readASE(path) {
  const b = fs.readFileSync(path)
  if (b.readUInt16LE(4) !== 0xa5e0) throw new Error(`${path}: not an Aseprite file`)
  const W = b.readUInt16LE(8), H = b.readUInt16LE(10), depth = b.readUInt16LE(12)
  const transparent = b[28]
  const px = new Float64Array(W * H * 4) // straight RGBA, 0..255
  const layers = []
  let palette = []

  // First frame only.
  let o = 128
  const frameSize = b.readUInt32LE(o)
  const chunks = b.readUInt16LE(o + 6) === 0xffff ? b.readUInt32LE(o + 12) : b.readUInt16LE(o + 6) || b.readUInt32LE(o + 12)
  let c = o + 16
  const cels = []
  for (let k = 0; k < chunks && c < o + frameSize; k++) {
    const size = b.readUInt32LE(c), type = b.readUInt16LE(c + 4), d = c + 6
    if (type === 0x2004) layers.push({ visible: (b.readUInt16LE(d) & 1) === 1, kind: b.readUInt16LE(d + 2), opacity: b[d + 12] })
    if (type === 0x2019) {
      const first = b.readUInt32LE(d + 4), last = b.readUInt32LE(d + 8)
      let e = d + 20
      for (let i = first; i <= last; i++) {
        const flags = b.readUInt16LE(e)
        palette[i] = [b[e + 2], b[e + 3], b[e + 4], b[e + 5]]
        e += 6
        if (flags & 1) e += 2 + b.readUInt16LE(e) // has a name
      }
    }
    if (type === 0x2005) {
      const celType = b.readUInt16LE(d + 7)
      const cel = { layer: b.readUInt16LE(d), x: b.readInt16LE(d + 2), y: b.readInt16LE(d + 4), opacity: b[d + 6], type: celType }
      if (celType === 0 || celType === 2) {
        cel.w = b.readUInt16LE(d + 16)
        cel.h = b.readUInt16LE(d + 18)
        const data = b.subarray(d + 20, c + size)
        cel.data = celType === 2 ? zlib.inflateSync(data) : data
        cels.push(cel)
      }
    }
    c += size
  }

  const bpp = depth / 8
  const color = (data, i) => {
    if (depth === 32) return [data[i], data[i + 1], data[i + 2], data[i + 3]]
    if (depth === 16) return [data[i], data[i], data[i], data[i + 1]]
    const idx = data[i]
    if (idx === transparent && layers.length) return [0, 0, 0, 0]
    return palette[idx] ?? [0, 0, 0, 0]
  }
  for (const cel of cels) {
    const layer = layers[cel.layer]
    if (!layer?.visible || layer.kind !== 0) continue
    const alpha = (cel.opacity / 255) * (layer.opacity ? layer.opacity / 255 : 1)
    for (let y = 0; y < cel.h; y++)
      for (let x = 0; x < cel.w; x++) {
        const X = cel.x + x, Y = cel.y + y
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue
        const [r, g, bl, a0] = color(cel.data, (y * cel.w + x) * bpp)
        const a = (a0 / 255) * alpha
        if (!a) continue
        const k = (Y * W + X) * 4
        const under = px[k + 3] / 255
        const out = a + under * (1 - a)
        for (const [j, v] of [[0, r], [1, g], [2, bl]]) px[k + j] = (v * a + px[k + j] * under * (1 - a)) / out
        px[k + 3] = out * 255
      }
  }
  const at = (x, y) => {
    const k = (y * W + x) * 4
    return { hex: '#' + [0, 1, 2].map((j) => Math.round(px[k + j]).toString(16).padStart(2, '0')).join(''), a: Math.round(px[k + 3]) }
  }
  return { W, H, at }
}
