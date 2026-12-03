// Recargas: mobile top-ups and internet packages, sent from a cheap phone per carrier (bought in
// Surtir → Mejoras → Recargas) that keeps its own saldo (prepaid balance, bought with a discount:
// that's how the shop earns). Carriers are parodies: Tigro (blue square) and Clarito (red circle).
// The code: *123# + the customer's number + #, Send; then the amount (or the package), Send; check, Send.

export const CARRIERS = {
  tigro: { name: 'Tigro', prefix: '9' }, // Tigro numbers start with 9
  clarito: { name: 'Clarito', prefix: '3' }, // Clarito numbers start with 3
}
export const CARRIER_IDS = Object.keys(CARRIERS)
export const CODE = '*123#'
export const PHONE_PRICE = 400 // the phone with its chip (×1.6 with the other equipment)
export const SALDO_PACKS = [250, 500] // saldo you can load at once
export const SALDO_DISCOUNT = 0.05 // saldo costs 5% less than what it sends
export const saldoCost = (face) => Math.round(face * (1 - SALDO_DISCOUNT))

// Internet packages (n: the key to pick it on the phone's list).
export const PAQUETES = [
  { n: 1, days: '1 día', price: 10 },
  { n: 2, days: '3 días', price: 20 },
  { n: 3, days: '7 días', price: 50 },
]
const ADULT_AMOUNTS = [20, 25, 30, 50, 50, 100]
const STUDENT_AMOUNTS = [10, 10, 20]

const pick = (list, rand) => list[Math.floor(rand() * list.length)]
const voice = (line, register = 'usted') => (line && typeof line === 'object' && 'u' in line ? line[register === 'vos' ? 'v' : 'u'] : line)

// A phone number of that carrier, as people say it: "9876-5432".
export function phoneNumber(carrier, rand = Math.random) {
  let n = CARRIERS[carrier].prefix
  for (let i = 0; i < 7; i++) n += Math.floor(rand() * 10)
  return n
}
export const showNumber = (n) => `${n.slice(0, 4)}-${n.slice(4)}`

// What customers say ({c}: carrier, {n}: number, {a}: amount, {d}: the package's days, {p}: its price).
// Adults: { u, v } for "usted" or "vos" (data/dialogue.js, VOS_GREETINGS); students always usted.
const TOPUP = [
  { u: '¿Me hace una recarga de {a}? Es {c}, al {n}.', v: '¿Me hacés una recarga de {a}? Es {c}, al {n}.' },
  'Ocupo una recarga {c} de {a}, al {n}, porfa.',
  { u: 'Recárgueme {a} al {n}, es {c}.', v: 'Recargame {a} al {n}, es {c}.' },
]
const PACKAGE = [
  { u: '¿Me pone un paquete {c} de {d}? Al {n}.', v: '¿Me ponés un paquete {c} de {d}? Al {n}.' },
  'Ocupo un paquete de {p}, de los de {d}. Es {c}, al {n}.',
]
const STUDENT_TOPUP = ['¿Me hace una recarga de {a}? Es {c}, al {n}.', 'Mi mami me mandó a recargarle {a}. Es {c}, al {n}.']
const STUDENT_PACKAGE = ['¿Me pone un paquete {c} de {d}? Al {n}, porfa.']

// A request: { type: 'recarga', carrier, number, amount } or, for a package, { ..., paquete: n }.
// price: what the customer pays (and what it takes from the saldo).
export function recargaRequest(rand = Math.random, { student = false, register = 'usted' } = {}) {
  const carrier = pick(CARRIER_IDS, rand)
  const number = phoneNumber(carrier, rand)
  const paquete = rand() < (student ? 0.25 : 0.35) ? pick(PAQUETES, rand) : null
  const amount = paquete ? paquete.price : pick(student ? STUDENT_AMOUNTS : ADULT_AMOUNTS, rand)
  const list = paquete ? (student ? STUDENT_PACKAGE : PACKAGE) : student ? STUDENT_TOPUP : TOPUP
  const text = voice(pick(list, rand), register)
    .replace('{c}', CARRIERS[carrier].name)
    .replace('{n}', showNumber(number))
    .replace('{a}', String(amount))
    .replace('{d}', paquete?.days ?? '')
    .replace('{p}', String(paquete?.price ?? ''))
  return { type: 'recarga', carrier, number, amount, paquete: paquete?.n ?? null, price: amount, text, ...(student && { student: true }) }
}

// Sent to a wrong number (or the wrong amount or package): the saldo is spent anyway.
export const WRONG_LINES = [
  { u: '¡No me llegó nada! ¿A qué número la mandó?', v: '¡No me llegó nada! ¿A qué número la mandaste?' },
  { u: 'Mire, aquí no me sale nada...', v: 'Mirá, aquí no me sale nada...' },
  '¡Esa no era! Ya me fijé y no me llegó.',
]
export const STUDENT_WRONG_LINES = ['Disculpe... no me llegó nada.', 'Fíjese que no me llegó...']
// Half of them ask to try again (and pay only for the good one)...
export const RETRY_LINES = [{ u: 'Hágala otra vez, porfa.', v: 'Hacela otra vez, porfa.' }, { u: 'Bueno, mándela de nuevo, pues.', v: 'Bueno, mandala de nuevo, pues.' }, { u: 'Otra vez, pero fíjese bien el número.', v: 'Otra vez, pero fijate bien el número.' }]
export const STUDENT_RETRY_LINES = ['¿Me la puede volver a hacer?', 'Disculpe, ¿la manda otra vez?']
// ...the other half leave annoyed, without paying.
export const LEAVE_LINES = ['¡No, ya no! Mejor me voy.', { u: '¡Ya perdí mi tiempo! Adiós.', v: '¡Ya me hiciste perder el tiempo! Adiós.' }, 'Ni modo, voy a recargar a otro lado.']
export const STUDENT_LEAVE_LINES = ['Mejor regreso otro día...', 'Ay... mejor ya me voy.']
export const CLERK_RETRY = ['¡Ay, perdón! Ya se la vuelvo a mandar.', '¡Púchica, disculpe! Ahorita se la hago bien.']
export const CLERK_OOPS = ['Púchica, se fue a otro número...', '¡Ay, me equivoqué de número!']
