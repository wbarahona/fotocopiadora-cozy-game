// Rain drawn in pixels: drops falling (slanted in a storm; a llovizna is a fine mist of tiny specks
// that you hardly see, but it soaks you all the same), little
// splashes on the ground, and puddles that grow while it rains and dry up after. Positions come
// from a hash of each drop's number and the weather's time, so nothing is stored.
const STYLE = {
  llovizna: { density: 0.006, speed: 55, len: 1, slant: 0.03, color: 'rgba(232,238,250,0.4)', noSplash: true },
  lluvia: { density: 0.0035, speed: 120, len: 2, slant: 0.06, color: 'rgba(236,242,252,0.6)' },
  tormenta: { density: 0.014, speed: 280, len: 6, slant: 0.35, color: 'rgba(228,238,255,0.8)' },
}
const SPLASH = 'rgba(214,226,244,0.7)'
const PUDDLE = '#4f607c'
const RIPPLE = 'rgba(200,214,236,0.6)'

// Heat shimmer: each pixel row of a band { x, y, w, h } slides sideways by a pixel or two, in
// waves that drift upward (hot air over asphalt). strength 0..1; time: the weather's time.
let shimmerCopy = null
export function drawShimmer(ctx, band, strength, time) {
  if (strength <= 0.05) return
  const w = Math.round(band.w), h = Math.round(band.h), y0 = Math.round(band.y)
  if (w <= 0 || h <= 0) return
  shimmerCopy ??= document.createElement('canvas')
  if (shimmerCopy.width !== w || shimmerCopy.height !== h) {
    shimmerCopy.width = w
    shimmerCopy.height = h
  }
  const copy = shimmerCopy.getContext('2d')
  copy.clearRect(0, 0, w, h)
  copy.drawImage(ctx.canvas, band.x, y0, w, h, 0, 0, w, h)
  const amp = 1.1 * strength // most rows wobble by a pixel now and then; at the peak a few by two
  for (let r = 0; r < h; r++) {
    const dx = Math.round(Math.sin(r * 0.9 + time * 4) * amp * 0.7 + Math.sin(r * 0.31 + time * 2) * amp * 0.5)
    if (dx) ctx.drawImage(shimmerCopy, 0, r, w, 1, band.x + dx, y0 + r, w, 1)
  }
}

const hash = (n) => {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453
  return s - Math.floor(s)
}

// Falling drops inside rect { x, y, w, h }. weather: world/weather.js now(). dense: more drops
// (small openings, like the shop's windows, look empty at the street's density).
export function drawRain(ctx, rect, weather, dense = 1) {
  const style = STYLE[weather.raining]
  if (!style || weather.rain <= 0) return
  const n = Math.round(rect.w * rect.h * style.density * weather.rain * dense)
  ctx.save()
  ctx.beginPath()
  ctx.rect(rect.x, rect.y, rect.w, rect.h)
  ctx.clip()
  ctx.fillStyle = style.color
  const span = rect.h + style.len
  for (let i = 0; i < n; i++) {
    const speed = style.speed * (0.85 + hash(i + 0.5) * 0.3)
    const fall = (hash(i) * span + weather.time * speed) % span
    const x0 = rect.x + hash(i + 0.25) * (rect.w + span * style.slant) - span * style.slant
    const y = rect.y + fall - style.len
    for (let k = 0; k < style.len; k++) ctx.fillRect(Math.round(x0 + (fall + k) * style.slant), Math.round(y + k), 1, 1)
  }
  ctx.restore()
}

// Little splashes on a strip of ground { x, y, w, h }: each one pops up somewhere new each time.
export function drawSplashes(ctx, strip, weather) {
  const style = STYLE[weather.raining]
  if (!style || style.noSplash || weather.rain <= 0) return
  const n = Math.round(strip.w * strip.h * style.density * 0.25 * weather.rain)
  ctx.fillStyle = SPLASH
  for (let i = 0; i < n; i++) {
    const t = weather.time * 3 + hash(i + 0.7) // one splash a third of a second
    const round = Math.floor(t), phase = t - round
    const x = Math.round(strip.x + hash(i * 31 + round) * strip.w), y = Math.round(strip.y + hash(i * 17 + round + 0.3) * strip.h)
    if (phase < 0.35) {
      ctx.fillRect(x - 1, y - 1, 1, 1)
      ctx.fillRect(x + 1, y - 1, 1, 1)
    } else if (phase < 0.6) ctx.fillRect(x, y, 1, 1)
  }
}

// Puddles at fixed spots [{ x, y, w }] (centers, in screen pixels), as big as wet (0..1) lets
// them; rings on them while it rains.
export function drawPuddles(ctx, spots, wet, weather) {
  if (wet <= 0.3) return // (a llovizna only darkens the road)
  ctx.globalAlpha = Math.min(0.55, wet * 0.6)
  ctx.fillStyle = PUDDLE
  spots.forEach((p) => {
    const w = Math.max(2, Math.round(p.w * wet)), h = Math.max(1, Math.round(w / 4))
    // A pixel ellipse: rows getting narrower at the top and bottom.
    for (let r = 0; r < h; r++) {
      const k = 1 - Math.abs((r + 0.5) / h - 0.5) * 2
      const rw = Math.max(1, Math.round(w * (0.6 + 0.4 * k)))
      ctx.fillRect(Math.round(p.x - rw / 2), Math.round(p.y - h / 2 + r), rw, 1)
    }
  })
  ctx.globalAlpha = 1
  if (!weather.raining || weather.rain <= 0) return
  ctx.fillStyle = RIPPLE
  spots.forEach((p, i) => {
    const w = Math.round(p.w * wet)
    if (w < 6) return
    const t = weather.time * 1.5 + hash(i)
    const ring = Math.round((t - Math.floor(t)) * 3) + 1
    const cx = Math.round(p.x + (hash(i + Math.floor(t)) - 0.5) * w * 0.5), cy = Math.round(p.y)
    ctx.fillRect(cx - ring, cy, 1, 1)
    ctx.fillRect(cx + ring, cy, 1, 1)
  })
}
