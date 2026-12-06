// Consoles for rent (parodies): PleiSteicho (the older one) and Ecsbos (the newer one, with the
// shooter too). Mostly kids rent them by time, at the ciber's prices; sometimes two come together
// and play a match. The clerk starts the time on the station's TV, in Console Admin (minigames/consolaAdmin.js).
import { CIBER_PRICES } from './ciber.js'

export const MAX_CONSOLAS = 3 // stations (their own limit, apart from the ciber's compus)
export const CONSOLAS = {
  pleisteicho: { name: 'PleiSteicho', games: ['futbol', 'carritos', 'peleas'] },
  ecsbos: { name: 'Ecsbos', games: ['futbol', 'carritos', 'peleas', 'disparos'] },
}
export const CONSOLA_IDS = Object.keys(CONSOLAS)
export const priceFor = (minutes) => CIBER_PRICES[minutes] ?? Math.round((minutes / 60) * CIBER_PRICES[60])
export const MORE_CHANCE = 0.25 // once per session: "¡Otra partida, porfa!"

const TIMES = { 15: 'quince minutos', 30: 'media hora', 60: 'una hora' }
const pick = (list, rand) => list[Math.floor(rand() * list.length)]
const voice = (line, register = 'usted') => (line && typeof line === 'object' && 'u' in line ? line[register === 'vos' ? 'v' : 'u'] : line)

// {c}: the console's name (or "una consola"), {t}: how long.
const ADULT = [
  { u: '¿Me alquila el {c} {t}?', v: '¿Me alquilás el {c} {t}?' },
  { u: '¿Tiene {c} libre? Quiero {t}.', v: '¿Tenés {c} libre? Quiero {t}.' },
]
const ADULT_PAIR = [{ u: '¿Nos alquila el {c} {t}? Somos dos.', v: '¿Nos alquilás el {c} {t}? Somos dos.' }]
const STUDENT = ['¿Me alquila el {c} {t}, porfa?', 'Quiero jugar {t} en el {c}.', '¿Hay {c} libre? Quiero {t}.']
const STUDENT_PAIR = ['¿Nos alquila el {c} {t}? Somos dos.', '¿Podemos jugar {t} en el {c}? Venimos los dos.']

// A request: { type: 'consola', model: a CONSOLAS id or null (any), minutes, price, pair, text }.
export function consolaRequest(rand = Math.random, { student = false, register = 'usted' } = {}) {
  const model = rand() < 0.6 ? pick(CONSOLA_IDS, rand) : null
  const minutes = pick([15, 30, 30, 60], rand)
  const pair = rand() < (student ? 0.4 : 0.1)
  const list = student ? (pair ? STUDENT_PAIR : STUDENT) : pair ? ADULT_PAIR : ADULT
  const text = voice(pick(list, rand), register)
    .replace('{c}', model ? CONSOLAS[model].name : 'una consola')
    .replace('el una consola', 'una consola')
    .replace('{t}', TIMES[minutes])
  return { type: 'consola', model, minutes, price: priceFor(minutes), pair, text, ...(student && { student: true }) }
}

// The clerk starts the time.
export const START_LINES = ['¡Listo, a jugar!', '¡Ahí está! Que se diviertan.', '¡Dale, ya está corriendo el tiempo!']
// Playing: what they shout now and then.
export const GAME_SHOUTS = ['¡Gol!', '¡Pasámelo!', '¡Te gané!', '¡Nooo!', '¡Revancha!', '¡Dale, dale!', '¡Ya casi!']
// Less time on the dial than they asked for: they notice, and pay only for what they got.
export const SHORT_LINES = [{ u: '¡Oiga, me dio menos tiempo!', v: '¡Oí, me diste menos tiempo!' }, 'Ay, se acabó rapidito...']
export const STUDENT_SHORT_LINES = ['Disculpe... me dio menos tiempo.', 'Ay, se acabó rapidito...']
// Their time is up: some beg for one more game.
export const MORE_LINES = [{ u: '¡Otra partida, porfa! Póngame {t} más.', v: '¡Otra partida, porfa! Poneme {t} más.' }, '¡Ya casi gano! ¿Me pone {t} más?']
export const STUDENT_MORE_LINES = ['¡Otra partida, porfa! ¿Me pone {t} más?', '¡Ya casi gano! ¿Me da {t} más, porfa?']
export const MORE_THANKS = ['¡Gracias!', '¡Buenísimo!', '¡A seguirle!']
export const DONE_LINES = [{ u: '¡Qué buena partida! ¿Cuánto le debo?', v: '¡Qué buena partida! ¿Cuánto te debo?' }, 'Se acabó el tiempo. ¿Cuánto es?']
export const STUDENT_DONE_LINES = ['¡Qué buena partida! ¿Cuánto le debo?', 'Ya se acabó. ¿Cuánto es?']
export const moreMinutes = (rand = Math.random) => (rand() < 0.6 ? 15 : 30)
export const timeText = (minutes) => TIMES[minutes] ?? `${minutes} minutos`
