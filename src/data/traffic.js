// When customers come in, like a real copy shop over the day: quiet mornings and afternoons, a
// lunch rush and an after-school rush. Times are real seconds (1 game hour = 1 real minute).
// gap: seconds from one customer coming in to the next one (not from one leaving), so the shop
// keeps a natural flow. max: how many customers can be in at once (the ciber's seated ones
// don't count). Besides, a new one only walks in while nobody else is still waiting to be
// attended (see game.js), so a medium-speed player gets "two being served, one waiting" at a rush.
// students: chance that the next customer is a student in uniform.
export const TRAFFIC = [
  { until: 9, gap: [10, 30], max: 1, students: 0.05 }, // opening, a few early people
  { until: 11.5, gap: [10, 35], max: 2, students: 0.05 }, // quiet morning
  { until: 13.5, gap: [4, 15], max: 3, students: 0.25 }, // lunch rush (office workers)
  { until: 15.5, gap: [10, 35], max: 2, students: 0.1 }, // quiet afternoon
  { until: 18, gap: [4, 15], max: 3, students: 0.7 }, // after-school rush
  { until: 24, gap: [10, 30], max: 2, students: 0.1 }, // calm evening
]
export const FIRST_CUSTOMER = [10, 30] // seconds after opening
export const MAX_WAITING = 1 // customers waiting to be attended before another walks in
export const FREED_SPOT = [2, 5] // seconds before someone takes a spot that just freed up

const between = ([a, b], rand) => a + rand() * (b - a)
export const trafficAt = (hours) => TRAFFIC.find((t) => hours < t.until) ?? TRAFFIC.at(-1)
export const nextGap = (hours, rand = Math.random) => between(trafficAt(hours).gap, rand)
export const firstGap = (rand = Math.random) => between(FIRST_CUSTOMER, rand)
export const maxCustomers = (hours) => trafficAt(hours).max
export const freedSpot = (rand = Math.random) => between(FREED_SPOT, rand)
export const isStudentTime = (hours, rand = Math.random) => rand() < trafficAt(hours).students
