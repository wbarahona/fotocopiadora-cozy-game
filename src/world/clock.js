// Shift clock: 8:00 a. m. to 8:00 p. m. One game hour lasts one real minute.
export const SHIFT_START = 8
export const SHIFT_END = 20
export const LAST_CUSTOMER = 19.5 // no new customers after 7:30 p. m.
const SECONDS_PER_HOUR = 60

// speed: clock multiplier (dev); startHour: time it starts at; startDay: for loaded saves.
export function createClock({ speed = 1, startHour = SHIFT_START, startDay = 1 } = {}) {
  let hours = startHour
  let day = startDay
  return {
    get hours() {
      return hours
    },
    get day() {
      return day
    },
    get speed() {
      return speed
    },
    get over() {
      return hours >= SHIFT_END
    },
    update(dt) {
      hours = Math.min(SHIFT_END, hours + (dt * speed) / SECONDS_PER_HOUR)
    },
    nextDay() {
      day++
      hours = SHIFT_START
    },
    // For dev tools/tests.
    set(h) {
      hours = h
    },
  }
}

// "8:05 a. m.", "12:30 p. m."
export function formatTime(hours) {
  const total = Math.floor(hours * 60 + 1e-6) // tiny nudge so 8.1666… shows 8:10, not 8:09
  const h24 = Math.floor(total / 60) % 24
  const m = total % 60
  const h12 = h24 % 12 || 12
  return `${h12}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'a. m.' : 'p. m.'}`
}
