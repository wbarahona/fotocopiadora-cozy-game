// The ciber: prices, limits, what people do on the compus and what they say.
export const CIBER_PRICES = { 15: 10, 30: 18, 60: 30 } // game minutes → L
export const MAX_COMPUS = 6 // they fit in Control Ciber's list
export const LAST_INTERNET = 19 // no internet requests after 7 p. m. (an hour must fit before closing)
export const ACTIVITIES = ['web', 'tarea', 'chat', 'musica', 'juego']

// Which way whoever sits at a compu looks: toward the wall its desk is against (its tile tells),
// or up in the middle of the floor. Their chair is on the other side.
export const compuFacing = ({ x, y }) => (x === 1 ? 'left' : x === 10 ? 'right' : y === 12 ? 'down' : 'up')
const CHAIR_AT = { left: [1, 0], right: [-1, 0], down: [0, -1], up: [0, 1] }
export function chairOf(tile) {
  const [dx, dy] = CHAIR_AT[compuFacing(tile)]
  return { x: tile.x + dx, y: tile.y + dy }
}

const TIMES = { 15: 'quince minutos', 30: 'media hora', 60: 'una hora' }
const TEMPLATES = [
  '¿Me da {t} de internet?',
  'Ocupo {t} de internet, porfa.',
  '¿Tiene compu libre? Quiero {t}.',
]
const STUDENT_TEMPLATES = [
  '¿Me da {t} de internet para la tarea?',
  '¿Me presta una compu? Quiero {t}.',
  'Deme {t} de internet, porfa.',
]
const pick = (list, rand) => list[Math.floor(rand() * list.length)]

export function internetRequest(rand, student = false) {
  const minutes = pick([15, 30, 30, 60], rand)
  const text = pick(student ? STUDENT_TEMPLATES : TEMPLATES, rand).replace('{t}', TIMES[minutes])
  return { type: 'internet', minutes, price: CIBER_PRICES[minutes], text, ...(student && { student: true }) }
}

export const SEND_LINES = ['Pase a la compu {n}.', 'Le puse la máquina {n}.', 'Siéntese en la compu {n}.']
export const DONE_LINES = ['Ya terminé, ¿cuánto le debo?', 'Se me acabó el tiempo. ¿Cuánto es?', '¿Me cobra el internet, porfa?']

// ---- Clientes necios: cut them from Control Ciber and charge the full price -----------
export const NECIO_CHANCE = 1 / 6 // sessions that turn out like this (one at a time)
// 'bulla': music out loud. 'gritos': shouts while playing. 'paginas': adult pages; only adults,
// never students, and the screen only ever shows big abstract blocks.
export const NECIOS = ['bulla', 'gritos', 'paginas']
export const NECIO_SCREEN = { bulla: 'musica', gritos: 'juego', paginas: 'paginas' }
export const NOISE_PATIENCE = 1.5 // with noise, the counter's customer loses patience this much faster
export const SHOUTS = ['¡Púchica, me mataron!', '¡Disparále, disparále!', '¡Corré, corré, corré!', '¡Nooo, otra vez!', '¡Tomá, por maje!', '¡Cubrime, cubrime!']
export const CUT_CLERK = {
  bulla: ['¡Bájele a esa bulla, hombre! ¡Se acabó!', '¡Esto no es discoteca! ¡Pague y váyase!'],
  gritos: ['¡Aquí no es cancha para andar gritando!', '¡Ya estuvo bueno de gritos! ¡Pague!'],
  paginas: ['¡Aquí no se viene a ver esas cochinadas!', '¡Qué barbaridad! ¡Respete el negocio!'],
}
export const CUT_PAY = {
  bulla: ['Ya pues, aquí tiene...', 'Qué amargado... ¿cuánto es?'],
  gritos: ['¡Pero si ya iba ganando!', 'Ya, ya... ¿cuánto le debo?'],
  paginas: ['Ay, qué pena... cóbrese.', 'Se abrió sola, le juro...'],
}
export const CUT_INNOCENT = ['¿Y yo qué hice? ¡No le pago nada!', '¡Abusivo! ¡Aquí no vuelvo!', '¡Si yo estaba en lo mío! ¡No pago!']
export const CUT_OOPS = ['Ay no, me equivoqué...', 'Púchica, no era esa...']
export const NEIGHBOR_LINES = ['¡Ay no! ¿Qué está viendo?', '¡Qué asco, mire esa pantalla!']
export const NEIGHBOR_LEAVES = ['Mejor me voy. ¿Cuánto le debo?', 'Aquí no se puede estar. Cóbreme.']
