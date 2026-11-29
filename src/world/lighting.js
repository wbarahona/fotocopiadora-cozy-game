// Time-of-day lighting: ambient color, sky, sunlight through the door and window,
// and the shop's ceiling lights. Lights are drawn into a light map that multiplies the scene.

// What each moment of the day looks like. Values blend between keyframes.
// ambient: how the shop is lit (white = as drawn). sun: daylight color and strength.
const KEYFRAMES = [
  { h: 8.0, ambient: [212, 188, 176], skyTop: [236, 156, 150], skyBottom: [252, 212, 160], trees: [92, 132, 84], sun: [255, 206, 150], sunPower: 0.55 }, // amanecer
  { h: 9.0, ambient: [228, 226, 230], skyTop: [110, 182, 238], skyBottom: [186, 228, 250], trees: [106, 168, 79], sun: [255, 246, 222], sunPower: 0.75 }, // día
  { h: 16.5, ambient: [228, 226, 230], skyTop: [110, 182, 238], skyBottom: [186, 228, 250], trees: [106, 168, 79], sun: [255, 246, 222], sunPower: 0.75 },
  { h: 17.25, ambient: [222, 178, 152], skyTop: [118, 92, 164], skyBottom: [250, 150, 90], trees: [80, 104, 70], sun: [255, 160, 90], sunPower: 0.6 }, // atardecer
  { h: 18.0, ambient: [122, 112, 164], skyTop: [44, 42, 96], skyBottom: [124, 82, 124], trees: [40, 56, 52], sun: [180, 120, 160], sunPower: 0.15 },
  { h: 18.6, ambient: [74, 78, 124], skyTop: [16, 20, 48], skyBottom: [32, 38, 74], trees: [20, 30, 36], sun: [0, 0, 0], sunPower: 0 }, // noche
  { h: 20.0, ambient: [70, 74, 120], skyTop: [14, 18, 44], skyBottom: [28, 34, 68], trees: [18, 28, 34], sun: [0, 0, 0], sunPower: 0 },
]
export const LAMPS_ON_AT = 17.75

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`
const scale = (c, k) => c.map((v) => Math.round(v * k))

// Lighting values for an hour, blended between keyframes.
export function sampleLighting(hours) {
  let i = KEYFRAMES.findIndex((k) => k.h > hours)
  if (i === -1) i = KEYFRAMES.length - 1
  const a = KEYFRAMES[Math.max(0, i - 1)], b = KEYFRAMES[i]
  const t = b.h === a.h ? 1 : Math.min(1, Math.max(0, (hours - a.h) / (b.h - a.h)))
  const out = { lampsOn: hours >= LAMPS_ON_AT, stars: Math.min(1, Math.max(0, (hours - 18.2) / 0.6)) }
  for (const key of ['ambient', 'skyTop', 'skyBottom', 'trees', 'sun']) out[key] = mix(a[key], b[key], t)
  out.sunPower = a.sunPower + (b.sunPower - a.sunPower) * t
  return out
}

// Fills one row of a light shape, clipped to bounds { x0, y0, x1, y1 } (the room).
function row(ctx, x, y, w, b) {
  if (b && (y < b.y0 || y >= b.y1)) return
  const left = b ? Math.max(x, b.x0) : x
  const right = b ? Math.min(x + w, b.x1) : x + w
  if (right > left) ctx.fillRect(left, y, right - left, 1)
}

// Stepped (pixel-art) light shapes, added onto the light map.
function addBands(ctx, color, power, bands, rowWidth, rows, bounds) {
  // bands: [{ upTo: 0..1 of the shape, k: brightness }], brightest last.
  ctx.globalCompositeOperation = 'lighter'
  for (const band of bands) {
    ctx.fillStyle = rgb(scale(color, power * band.k))
    for (let r = 0; r < rows * band.upTo; r++) {
      const { x, w, y } = rowWidth(r)
      row(ctx, x, y, w, bounds)
    }
  }
  ctx.globalCompositeOperation = 'source-over'
}

// A cone of light from (cx, cy) spreading toward dir ('up' | 'down').
export function lightCone(ctx, { cx, cy, w0, w1, length, dir }, color, power, bounds) {
  const rows = length
  const rowWidth = (r) => {
    const w = Math.round(w0 + ((w1 - w0) * r) / rows)
    return { x: Math.round(cx - w / 2), w, y: dir === 'up' ? cy - r : cy + r }
  }
  addBands(ctx, color, power, [{ upTo: 1, k: 0.35 }, { upTo: 0.66, k: 0.35 }, { upTo: 0.33, k: 0.3 }], rowWidth, rows, bounds)
}

// Light map: ambient everywhere, lights added, then multiplied over the scene.
export function createLightMap(screen) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  return {
    // draw(lctx): adds lights. emissive: rects that keep their own colors (sky, lit tubes).
    apply(target, ambient, draw) {
      if (canvas.width !== screen.width || canvas.height !== screen.height) {
        canvas.width = screen.width
        canvas.height = screen.height
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = rgb(ambient)
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      draw(ctx)
      target.globalCompositeOperation = 'multiply'
      target.drawImage(canvas, 0, 0)
      target.globalCompositeOperation = 'source-over'
    },
  }
}

export { rgb }
