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

// Lighting values for an hour, blended between keyframes, and the weather on top (world/weather.js
// now(): overcast 0..1, rain 0..1, heat 0..1, flash 0..1). tubesOn: the shop's ceiling lights,
// on at night and on dark rainy afternoons.
export function sampleLighting(hours, weather = null) {
  const out = sampleClear(hours)
  out.tubesOn = out.lampsOn
  if (weather) applyWeather(out, weather)
  return out
}

const GREY_SKY = [146, 152, 166]
const WARM_AIR = [255, 212, 158]
const FLASH = [232, 238, 255]
const lum = (c) => (c[0] + c[1] + c[2]) / 3

function applyWeather(out, { overcast: o = 0, rain = 0, heat = 0, flash = 0, storm = false, powerOut = false }) {
  if (o > 0) {
    // Clouds: greyer and dimmer (more in a storm); the sun fades; the sky turns grey, keeping its brightness.
    const l = lum(out.ambient)
    out.ambient = scale(mix(out.ambient, [l, l, l * 1.04], o * 0.5), 1 - 0.18 * o - (storm ? 0.12 : 0.05) * rain)
    for (const key of ['skyTop', 'skyBottom']) out[key] = mix(out[key], scale(GREY_SKY, Math.min(1.1, lum(out[key]) / 170)), o * 0.85)
    out.trees = scale(out.trees, 1 - 0.25 * o)
    out.sunPower *= 1 - 0.85 * o
    out.stars *= 1 - o
    if (o >= 0.8) out.tubesOn = true
  }
  if (heat > 0) {
    // A heatwave: warm, golden air; a hazy, pale sky; a stronger, orange sun.
    out.ambient = mix(out.ambient, WARM_AIR, heat * 0.3)
    out.sun = mix(out.sun, [255, 186, 104], heat * 0.55)
    out.sunPower += 0.15 * heat
    out.skyTop = mix(out.skyTop, [196, 196, 210], heat * 0.3)
    out.skyBottom = mix(out.skyBottom, [255, 204, 136], heat * 0.5)
    out.trees = mix(out.trees, [150, 150, 70], heat * 0.2)
  }
  // No power: the shop's tubes and the street's lamps, windows and signs stay dark.
  if (powerOut) {
    out.tubesOn = false
    out.blackout = true
  }
  if (flash > 0) {
    out.ambient = mix(out.ambient, FLASH, flash * 0.75)
    for (const key of ['skyTop', 'skyBottom']) out[key] = mix(out[key], FLASH, flash * 0.85)
  }
}

function sampleClear(hours) {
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

// A cone of light from (cx, cy) spreading toward dir ('up' | 'down' | 'left' | 'right').
export function lightCone(ctx, { cx, cy, w0, w1, length, dir }, color, power, bounds) {
  const bands = [{ upTo: 1, k: 0.35 }, { upTo: 0.66, k: 0.35 }, { upTo: 0.33, k: 0.3 }]
  const widthAt = (r) => Math.round(w0 + ((w1 - w0) * r) / length)
  if (dir === 'up' || dir === 'down') {
    const rowWidth = (r) => ({ x: Math.round(cx - widthAt(r) / 2), w: widthAt(r), y: dir === 'up' ? cy - r : cy + r })
    addBands(ctx, color, power, bands, rowWidth, length, bounds)
    return
  }
  // Sideways (headlights): one column per step.
  ctx.globalCompositeOperation = 'lighter'
  for (const band of bands) {
    ctx.fillStyle = rgb(scale(color, power * band.k))
    for (let r = 0; r < length * band.upTo; r++) {
      const h = widthAt(r), x = dir === 'right' ? cx + r : cx - r
      if (bounds && (x < bounds.x0 || x >= bounds.x1)) continue
      ctx.fillRect(x, Math.round(cy - h / 2), 1, h)
    }
  }
  ctx.globalCompositeOperation = 'source-over'
}

// An oval pool of light (street lamps on the ground, windows, taillights).
export function lightPool(ctx, cx, cy, rx, ry, color, power, bounds) {
  ctx.globalCompositeOperation = 'lighter'
  for (const [k, part] of [[0.4, 1], [0.35, 0.66], [0.3, 0.33]]) {
    ctx.fillStyle = rgb(scale(color, power * k))
    const a = rx * part, b = ry * part
    for (let dy = -Math.floor(b); dy <= b; dy++) {
      const half = Math.floor(a * Math.sqrt(Math.max(0, 1 - (dy * dy) / (b * b))))
      row(ctx, Math.round(cx - half), Math.round(cy + dy), half * 2, bounds)
    }
  }
  ctx.globalCompositeOperation = 'source-over'
}

// Light map: ambient everywhere, lights added, then multiplied over the scene.
export function createLightMap(screen) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  let lastKey = null
  return {
    // draw(lctx): adds lights. emissive: rects that keep their own colors (sky, lit tubes).
    // key: the light map is only rebuilt when it changes (the shop's lights only depend on the
    // game minute and the camera); null rebuilds it every frame (the street's moving headlights).
    // Laying it over the scene still happens every frame (one cheap drawImage).
    apply(target, ambient, draw, key = null) {
      let resized = false
      if (canvas.width !== screen.width || canvas.height !== screen.height) {
        canvas.width = screen.width
        canvas.height = screen.height
        resized = true
      }
      if (key === null || key !== lastKey || resized) {
        ctx.globalCompositeOperation = 'source-over'
        ctx.fillStyle = rgb(ambient)
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        draw(ctx)
        lastKey = key
      }
      target.globalCompositeOperation = 'multiply'
      target.drawImage(canvas, 0, 0)
      target.globalCompositeOperation = 'source-over'
    },
  }
}

export { rgb }
