// Developer options from the URL, e.g. ?speed=10&hour=17.5
//   speed: how many times faster the clock runs (only the clock; walking and patience stay normal)
//   hour:  time the first day starts at (8 to 20, decimals allowed: 17.5 = 5:30 p. m.)
//   karma: the story's hidden karma (-100 to 100); storyday: start the story on that day
//   weather: the whole day's weather (soleado, caluroso, nublado, llovizna, lluvia, tormenta)
// Missing or invalid values are ignored.
import { SHIFT_START, SHIFT_END } from './world/clock.js'

export function readDevParams(search = window.location.search) {
  const params = new URLSearchParams(search)
  const number = (name, min, max) => {
    const v = Number.parseFloat(params.get(name))
    return Number.isFinite(v) && v >= min && v <= max ? v : undefined
  }
  return {
    speed: number('speed', 0.1, 1000),
    startHour: number('hour', SHIFT_START, SHIFT_END),
    karma: number('karma', -100, 100), // the story's hidden karma
    storyDay: number('storyday', 1, 200), // start the story on this day (new games)
    weather: params.get('weather') ?? undefined, // checked by world/weather.js
  }
}
