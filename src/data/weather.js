// The weather of San Pedro Sula, by month (data/story/calendar.js monthOf). Each morning rolls the
// day's sky and, maybe, one spell of rain (world/weather.js):
//   sky:  soleado | caluroso | nublado (odds)
//   rain: the chance of rain that day, and which kind: llovizna | lluvia | tormenta (odds)
//   temp: [coolest, hottest] in °C on a plain sunny day
// Feb–Apr sunny and warming up; Apr–May very hot; May–Jun rainy season with afternoon storms;
// Jul–Aug the canícula (drier, hot); Sep–Oct the wettest; Nov–Jan "fresco", cloudy, with llovizna.
export const KINDS = ['soleado', 'caluroso', 'nublado', 'llovizna', 'lluvia', 'tormenta']
export const RAINS = ['llovizna', 'lluvia', 'tormenta']

export const MONTHS = [
  { sky: { soleado: 5, nublado: 5 }, rain: 0.45, kinds: { llovizna: 8, lluvia: 2 }, temp: [20, 27] }, // enero
  { sky: { soleado: 7, nublado: 3 }, rain: 0.25, kinds: { llovizna: 8, lluvia: 2 }, temp: [21, 29] }, // febrero
  { sky: { soleado: 7, caluroso: 2, nublado: 1 }, rain: 0.1, kinds: { llovizna: 3, lluvia: 7 }, temp: [22, 32] }, // marzo
  { sky: { soleado: 4, caluroso: 5, nublado: 1 }, rain: 0.12, kinds: { lluvia: 6, tormenta: 4 }, temp: [24, 35] }, // abril
  { sky: { soleado: 4, caluroso: 4, nublado: 2 }, rain: 0.5, kinds: { lluvia: 4, tormenta: 6 }, temp: [25, 36] }, // mayo
  { sky: { soleado: 4, caluroso: 2, nublado: 4 }, rain: 0.6, kinds: { lluvia: 4, tormenta: 6 }, temp: [24, 33] }, // junio
  { sky: { soleado: 5, caluroso: 3, nublado: 2 }, rain: 0.3, kinds: { lluvia: 6, tormenta: 4 }, temp: [24, 33] }, // julio (canícula)
  { sky: { soleado: 5, caluroso: 3, nublado: 2 }, rain: 0.3, kinds: { lluvia: 6, tormenta: 4 }, temp: [24, 34] }, // agosto (canícula)
  { sky: { soleado: 4, caluroso: 2, nublado: 4 }, rain: 0.6, kinds: { lluvia: 5, tormenta: 5 }, temp: [23, 32] }, // septiembre
  { sky: { soleado: 3, caluroso: 1, nublado: 6 }, rain: 0.65, kinds: { lluvia: 6, tormenta: 4 }, temp: [22, 30] }, // octubre
  { sky: { soleado: 4, nublado: 6 }, rain: 0.5, kinds: { llovizna: 6, lluvia: 4 }, temp: [21, 28] }, // noviembre
  { sky: { soleado: 4, nublado: 6 }, rain: 0.55, kinds: { llovizna: 85, lluvia: 15 }, temp: [19, 25] }, // diciembre
]

// When the rain comes and how long it lasts (game hours). Showers and storms come in the
// afternoon; llovizna any time and longer.
export const SPELLS = {
  llovizna: { start: [8.5, 17], hours: [1.5, 4] },
  lluvia: { start: [12.5, 17.5], hours: [0.75, 2.5] },
  tormenta: { start: [13, 17.5], hours: [0.75, 2] },
}
export const RAMP = 0.25 // game hours for rain (and its clouds) to come in or clear up
// "Se fue la luz": some storms cut the power once, for a while, during the storm (game hours).
export const CUT = { chance: 0.4, hours: [1 / 3, 2 / 3] }

const weighted = (odds, rand) => {
  const total = Object.values(odds).reduce((a, b) => a + b, 0)
  let r = rand() * total
  for (const [k, w] of Object.entries(odds)) if ((r -= w) < 0) return k
  return Object.keys(odds)[0]
}
const between = (rand, [a, b]) => a + rand() * (b - a)

// A day's weather: { month, sky, spell: { kind, from, to } | null, cut: { from, to } | null }.
export function rollDay(month, rand = Math.random) {
  const m = MONTHS[month]
  const sky = weighted(m.sky, rand)
  let spell = null, cut = null
  if (rand() < m.rain) {
    const kind = weighted(m.kinds, rand)
    const from = between(rand, SPELLS[kind].start)
    spell = { kind, from, to: Math.min(20.5, from + between(rand, SPELLS[kind].hours)) }
    if (kind === 'tormenta' && rand() < CUT.chance) {
      const at = spell.from + RAMP + rand() * Math.max(0, spell.to - spell.from - 2 * RAMP)
      cut = { from: at, to: at + between(rand, CUT.hours) }
    }
  }
  return { month, sky, spell, cut }
}

// A forced day (dev ?weather=, the W key): that sky, or that rain all day. 'apagon': a storm
// with the power going out a moment after `hours` (to try the cut).
export const FORCED = [...KINDS, 'apagon']
export function forcedDay(month, kind, hours = 8) {
  if (kind === 'apagon') return { month, sky: 'nublado', spell: { kind: 'tormenta', from: 0, to: 24 }, cut: { from: hours + 0.05, to: hours + 0.05 + CUT.hours[0] } }
  if (RAINS.includes(kind)) return { month, sky: 'nublado', spell: { kind, from: 0, to: 24 }, cut: null }
  return { month, sky: kind, spell: null, cut: null }
}

// The temperature at an hour: coolest at opening, hottest around 3 p. m.; hotter on a caluroso
// day, cooler under clouds, and it drops while it rains (rain: 0..1).
export function temperature(day, hours, rain = 0) {
  const [lo, hi] = MONTHS[day.month].temp
  const peak = Math.max(0, Math.sin(Math.min(1, Math.max(0, (hours - 7) / 16)) * Math.PI)) // 0 at 7, 1 at 3 p. m., 0 at 11 p. m.
  let t = lo + (hi - lo) * peak ** 0.8
  if (day.sky === 'caluroso') t += 2 * peak
  if (day.sky === 'nublado') t -= 2 * peak
  t -= rain * (day.spell?.kind === 'llovizna' ? 2 : 4)
  return Math.round(t)
}

// ---- Lines (Honduran Spanish; neutral: no usted or vos, no gender) ----
// A customer's remark after greeting, now and then: in the rain, on a scorching afternoon.
export const RAIN_REMARKS = ['¡Qué aguacero, vaya!', 'Uf, me agarró la lluvia.', 'Está lloviendo bien feo.', 'Vengo hecho sopa... digo, mojadito.', 'Ese aguacero no para.']
export const DRIZZLE_REMARKS = ['Está chispeando.', 'Esa llovizna moja más de lo que parece.', 'Uy, vengo mojadito sin darme cuenta.']
export const HEAT_REMARKS = ['¡Uf, qué calor hace!', 'Afuera está que arde.', 'Qué sol más fuerte, vaya.', '¡Este calor está bárbaro!']
// The clerk on a scorching afternoon (less often with a fan).
export const HEAT_LINES = ['¡Qué calor!', 'Me estoy derritiendo...', 'Este calor no se aguanta.', 'Un fresco de algo me caería bien.']
// "Se fue la luz".
export const POWER_OUT_LINES = ['¡Ay no, se fue la luz!', '¡Se fue la luz! Ni modo...', '¡Otra vez se fue la luz!']
export const POWER_OUT_CUSTOMER = ['¡Ay, se fue la luz!', 'Ni modo, a esperar que vuelva.', 'Siempre que llueve así...', 'Bueno, aquí espero.']
export const POWER_BACK_LINES = ['¡Volvió la luz!', '¡Ya hay luz! A trabajar.', '¡Por fin volvió la luz!']
export const NO_POWER = 'No hay luz...'
