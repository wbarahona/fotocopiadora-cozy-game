// The story's year: 2005, in 4 trimesters of 20 game days (80 days), following the Honduran school
// year from 1 February to 31 December. Each game day is about 4.2 days of the calendar. After day
// 80: free play.
export const YEAR = 2005
export const DAYS_PER_TRIMESTER = 20
export const STORY_DAYS = 80
const YEAR_SPAN = 333 // days from 1 February to 31 December (day 1 to day 80)
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const ORDINAL = ['Primer', 'Segundo', 'Tercer', 'Cuarto']

// The calendar date a story day falls on: { day, month (name), year, weekday }.
export function dateOf(storyDay) {
  const d = new Date(Date.UTC(YEAR, 1, 1) + Math.round(((Math.min(storyDay, STORY_DAYS) - 1) * YEAR_SPAN) / (STORY_DAYS - 1)) * 86400000)
  return { day: d.getUTCDate(), month: MONTHS[d.getUTCMonth()], year: d.getUTCFullYear(), weekday: WEEKDAYS[d.getUTCDay()] }
}
export const trimesterOf = (storyDay) => Math.min(4, Math.ceil(Math.min(storyDay, STORY_DAYS) / DAYS_PER_TRIMESTER))
export const trimesterName = (t) => `${ORDINAL[t - 1]} trimestre`
export const yearDone = (storyDay) => storyDay > STORY_DAYS
// The month (0 = enero) a day falls in; after the year (free play) the months keep cycling.
export const monthOf = (storyDay) => MONTHS.indexOf(dateOf(((Math.max(1, storyDay) - 1) % STORY_DAYS) + 1).month)
