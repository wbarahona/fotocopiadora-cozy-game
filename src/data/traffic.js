// When customers come in. After one leaves, the shop stays empty for a random gap
// (real seconds; 1 game hour = 1 real minute) that depends on the time of day, like a real
// copy shop: quiet mornings and afternoons, a lunch rush and an after-school rush.
// `students`: chance that the next customer is a student in uniform.
export const TRAFFIC = [
  { until: 9, gap: [10, 20], students: 0.05 }, // opening, a few early people
  { until: 11.5, gap: [20, 40], students: 0.05 }, // quiet morning
  { until: 13.5, gap: [5, 12], students: 0.25 }, // lunch rush (office workers)
  { until: 15.5, gap: [20, 40], students: 0.1 }, // quiet afternoon
  { until: 18, gap: [5, 12], students: 0.7 }, // after-school rush
  { until: 24, gap: [18, 30], students: 0.1 }, // calm evening
]
export const FIRST_CUSTOMER = [20, 40] // seconds after opening

const between = ([a, b], rand) => a + rand() * (b - a)
export const trafficAt = (hours) => TRAFFIC.find((t) => hours < t.until) ?? TRAFFIC.at(-1)
export const nextGap = (hours, rand = Math.random) => between(trafficAt(hours).gap, rand)
export const firstGap = (rand = Math.random) => between(FIRST_CUSTOMER, rand)
export const isStudentTime = (hours, rand = Math.random) => rand() < trafficAt(hours).students
