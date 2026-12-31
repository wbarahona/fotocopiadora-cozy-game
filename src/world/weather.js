// Today's weather (data/weather.js), following the clock: how cloudy, how much rain, how hot,
// lightning and thunder in a tormenta. Rolled each morning from the month's odds; saved with the
// day. Everything reads now() (lighting, rain, the HUD, the street).
import { rollDay, forcedDay, temperature, RAMP, FORCED } from '../data/weather.js'
import { monthOf } from '../data/story/calendar.js'
import { sfx } from '../audio/audio.js'

const CLOUDS_EARLY = 0.75 // game hours the clouds gather before the rain (and linger after)
const OVERCAST = { nublado: 0.5, llovizna: 0.6, lluvia: 0.85, tormenta: 1 }
const WET_IN = 0.75
const DRY_OUT = 1.5
const FLASH_TIME = 0.18 // seconds a lightning flash lasts
const RAIN_SOUND = { llovizna: 'drizzle', lluvia: 'rain', tormenta: 'rain' }
const RAIN_LOOP = 1.9 // the rain sound (2.2 s, 0.3 s fades) is replayed this often: each fades in as the last fades out

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const between = (a, b) => a + Math.random() * (b - a)

// storyDay(): the story's day (its month). saved: the saved day's weather. forced: a kind (dev).
export function createWeather({ clock, storyDay, saved = null, forced = null }) {
  let rolled = saved?.storyDay === storyDay() ? saved : { ...rollDay(monthOf(storyDay())), storyDay: storyDay() }
  let force = null, forcedAt = clock.hours
  const setForce = (kind) => {
    force = FORCED.includes(kind) ? kind : null
    forcedAt = clock.hours
  }
  setForce(forced)
  const day = () => (force ? forcedDay(rolled.month, force, forcedAt) : rolled)

  let flash = 0 // 0..1, the lightning's light
  let boltIn = between(3, 8) // seconds to the next lightning
  let thunderIn = null // seconds from the flash to its thunder
  let near = false
  let soundIn = 0
  let time = 0 // advances with update: rain and puddles move with it (and stop when time stops)

  // How much it's raining (0..1) at an hour, with the spell's ramps; and its clouds, earlier.
  function levels(hours) {
    const d = day()
    const s = d.spell
    let rain = 0, clouds = 0, wet = 0
    if (s) {
      rain = clamp01((hours - s.from) / RAMP) * clamp01((s.to - hours) / RAMP)
      // Puddles fill up in the first WET_IN hours and dry up DRY_OUT hours after (a llovizna only
      // darkens the road a little: no puddles).
      wet = clamp01((hours - s.from) / WET_IN) * (hours < s.to ? 1 : clamp01(1 - (hours - s.to) / DRY_OUT)) * (s.kind === 'llovizna' ? 0.25 : 1)
      clouds = clamp01((hours - (s.from - CLOUDS_EARLY)) / CLOUDS_EARLY) * clamp01((s.to + CLOUDS_EARLY - hours) / CLOUDS_EARLY)
    }
    const overcast = Math.max(OVERCAST[d.sky] ?? 0, clouds * (s ? OVERCAST[s.kind] : 0))
    // A caluroso day: warm from the morning, scorching from 2 to 5:30, gone by nightfall; clouds cool it.
    const heat = d.sky === 'caluroso' ? (0.4 + 0.6 * clamp01((hours - 11) / 3)) * clamp01((18.75 - hours) / 1) * (1 - overcast) : 0
    // Heat shimmer over the asphalt on a caluroso day: from 10 a. m. to 6 p. m. (fading in and out).
    const shimmer = d.sky === 'caluroso' ? clamp01((hours - 10) / 0.5) * clamp01((18 - hours) / 0.5) * (1 - overcast) : 0
    return { rain, overcast, heat, wet, shimmer }
  }

  function now() {
    const d = day()
    const { rain, overcast, heat, wet, shimmer } = levels(clock.hours)
    const raining = rain > 0.15 ? d.spell.kind : null
    const kind = raining ?? (overcast > 0.45 ? 'nublado' : d.sky)
    const cut = d.cut && clock.hours >= d.cut.from && clock.hours < d.cut.to
    return { kind, raining, rain, overcast, heat, wet, shimmer, flash, time, storm: raining === 'tormenta', powerOut: !!cut }
  }

  function update(dt) {
    time += dt
    const w = now()
    flash = Math.max(0, flash - dt / FLASH_TIME)
    if (w.raining) {
      if ((soundIn -= dt) <= 0) {
        soundIn = RAIN_LOOP
        sfx(RAIN_SOUND[w.raining])
      }
    } else soundIn = 0
    if (thunderIn !== null && (thunderIn -= dt) <= 0) {
      thunderIn = null
      sfx(near ? 'thunder' : 'rumble')
    }
    if (!w.storm || w.rain < 0.5) return
    if ((boltIn -= dt) <= 0) {
      boltIn = between(5, 14)
      near = Math.random() < 0.4
      flash = near ? 1 : 0.55
      thunderIn = near ? between(0.2, 0.6) : between(1, 2.5)
    }
  }

  return {
    now,
    update,
    temperature: () => temperature(day(), clock.hours, levels(clock.hours).rain),
    // The HUD's icon: the kind, or the moon on a clear night.
    icon() {
      const k = now().kind
      return (k === 'soleado' || k === 'caluroso') && clock.hours >= 18 ? 'noche' : k
    },
    newDay() {
      rolled = { ...rollDay(monthOf(storyDay())), storyDay: storyDay() }
      boltIn = between(3, 8)
    },
    // The power's out right now (a storm's cut).
    powerOut: () => {
      const c = day().cut
      return !!c && clock.hours >= c.from && clock.hours < c.to
    },
    // Dev: force a kind for the whole day (null: back to the rolled one). Returns what's on.
    cycle() {
      const i = force ? FORCED.indexOf(force) : -1
      setForce(i + 1 < FORCED.length ? FORCED[i + 1] : null)
      return force
    },
    day,
    snapshot: () => ({ ...rolled }),
    inspect: () => ({ day: day(), ...now(), temp: temperature(day(), clock.hours, levels(clock.hours).rain), force }),
  }
}
