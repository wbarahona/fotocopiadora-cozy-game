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
// Adults: { u, v } for "usted" or "vos" (data/dialogue.js, VOS_GREETINGS).
const TEMPLATES = [
  { u: '¿Me da {t} de internet?', v: '¿Me das {t} de internet?' },
  'Ocupo {t} de internet, porfa.',
  { u: '¿Tiene compu libre? Quiero {t}.', v: '¿Tenés compu libre? Quiero {t}.' },
]
const STUDENT_TEMPLATES = [
  '¿Me da {t} de internet para la tarea?',
  '¿Me presta una compu? Quiero {t}.',
  'Deme {t} de internet, porfa.',
]
const pick = (list, rand) => list[Math.floor(rand() * list.length)]

// The "usted" or "vos" version of a line (same as voice() in data/dialogue.js).
const voice = (line, register = 'usted') => (line && typeof line === 'object' && 'u' in line ? line[register === 'vos' ? 'v' : 'u'] : line)

export function internetRequest(rand, student = false, register = 'usted') {
  const minutes = pick([15, 30, 30, 60], rand)
  const text = voice(pick(student ? STUDENT_TEMPLATES : TEMPLATES, rand), register).replace('{t}', TIMES[minutes])
  return { type: 'internet', minutes, price: CIBER_PRICES[minutes], text, ...(student && { student: true }) }
}

export const SEND_LINES = ['Pase a la compu {n}.', 'Le puse la máquina {n}.', 'Siéntese en la compu {n}.']
export const DONE_LINES = [{ u: 'Ya terminé, ¿cuánto le debo?', v: 'Ya terminé, ¿cuánto te debo?' }, 'Se me acabó el tiempo. ¿Cuánto es?', { u: '¿Me cobra el internet, porfa?', v: '¿Me cobrás el internet, porfa?' }]

// ---- Clientes necios: cut them from Control Ciber and charge the full price -----------
export const NECIO_CHANCE = 1 / 6 // sessions that turn out like this (one at a time)
// 'bulla': music out loud. 'gritos': shouts while playing. 'paginas': adult pages; only adults,
// never students, and the screen only ever shows big abstract blocks.
export const NECIOS = ['bulla', 'gritos', 'paginas']
export const NECIO_SCREEN = { bulla: 'musica', gritos: 'juego', paginas: 'paginas' }
export const NOISE_PATIENCE = 1.5 // with noise, the counter's customer loses patience this much faster
export const SHOUTS = ['¡Púchica, me mataron!', '¡Disparále, disparále!', '¡Corré, corré, corré!', '¡Nooo, otra vez!', '¡Tomá, por maje!', '¡Cubrime, cubrime!']
export const CUT_CLERK = {
  bulla: ['¡Bájele a esa bulla, pues! ¡Se acabó!', '¡Esto no es discoteca! ¡Pague y váyase!'],
  gritos: ['¡Aquí no es cancha para andar gritando!', '¡Ya estuvo bueno de gritos! ¡Pague!'],
  paginas: ['¡Aquí no se viene a ver esas cochinadas!', '¡Qué barbaridad! ¡Respete el negocio!'],
}
// Lines to the clerk can be { m, f }, by the clerk's gender (toClerk in entities/clerk.js).
export const CUT_PAY = {
  bulla: [{ u: 'Ya pues, aquí tiene...', v: 'Ya pues, aquí tenés...' }, { m: 'Qué amargado... ¿cuánto es?', f: 'Qué amargada... ¿cuánto es?' }],
  gritos: ['¡Pero si ya iba ganando!', { u: 'Ya, ya... ¿cuánto le debo?', v: 'Ya, ya... ¿cuánto te debo?' }],
  paginas: [{ u: 'Ay, qué pena... cóbrese.', v: 'Ay, qué pena... cobrate.' }, { u: 'Se abrió sola, le juro...', v: 'Se abrió sola, te juro...' }],
}
export const CUT_INNOCENT = [{ u: '¿Y yo qué hice? ¡No le pago nada!', v: '¿Y yo qué hice? ¡No te pago nada!' }, { m: '¡Abusivo! ¡Aquí no vuelvo!', f: '¡Abusiva! ¡Aquí no vuelvo!' }, '¡Si yo estaba en lo mío! ¡No pago!']
// Students cut off: polite with the clerk, a grown-up (the necio ones say sorry; 'paginas' is
// never a student).
export const STUDENT_CUT_PAY = {
  bulla: ['Perdón, ya le bajo... ¿cuánto es?', 'Ay, perdón... aquí tiene.'],
  gritos: ['¡Pero si ya iba ganando!', 'Perdón... ¿cuánto le debo?'],
}
export const STUDENT_CUT_INNOCENT = ['Pero... yo no estaba haciendo nada.', '¿Y por qué? Si estaba haciendo la tarea...', 'Ay... bueno, ya me voy.']
export const CUT_OOPS = ['Ay no, me equivoqué...', 'Púchica, no era esa...']
export const NEIGHBOR_LINES = ['¡Ay no! ¿Qué está viendo?', '¡Qué asco, mire esa pantalla!']
export const NEIGHBOR_LEAVES = [{ u: 'Mejor me voy. ¿Cuánto le debo?', v: 'Mejor me voy. ¿Cuánto te debo?' }, { u: 'Aquí no se puede estar. Cóbreme.', v: 'Aquí no se puede estar. Cobrame.' }]

// ---- When their time is up: some ask for more, or to print what they did -------------------
export const MORE_CHANCE = 0.2 // once per customer
export const PRINT_CHANCE = 0.25 // only with a working printer
export const ASK_ANNOYED = 20 // seconds waiting on their chair for it...
export const ASK_GIVE_UP = 40 // ...and then they just come to pay what they used
const MORE_LINES = [{ u: '¿Me pone {t} más?', v: '¿Me ponés {t} más?' }, { u: 'Deme {t} más, porfa.', v: 'Dame {t} más, porfa.' }, { u: '¡No he terminado! Póngame {t} más.', v: '¡No he terminado! Poneme {t} más.' }]
const PRINT_LINES = [{ u: '¿Me imprime esto? Son {p}. Ya se lo mandé.', v: '¿Me imprimís esto? Son {p}. Ya te lo mandé.' }, { u: 'Le mandé a imprimir {p}, porfa.', v: 'Te mandé a imprimir {p}, porfa.' }, 'Ocupo imprimir {p} de lo que hice.']
const PRINT_COLOR = ' A color.'
export const MORE_THANKS = ['¡Gracias!', '¡Buenísimo, gracias!', '¡Cabal, gracias!']
export const GAVE_UP = [{ u: 'Mejor déjelo así. ¿Cuánto le debo?', v: 'Mejor dejalo así. ¿Cuánto te debo?' }, { u: 'Ya no, gracias. Cóbreme.', v: 'Ya no, gracias. Cobrame.' }]
export const SENT_LINES = ['¡Ya le sale!', 'Ya se está imprimiendo.']

export function moreRequest(rand = Math.random, register = 'usted') {
  const minutes = rand() < 0.6 ? 15 : 30
  return { kind: 'more', minutes, price: CIBER_PRICES[minutes], text: voice(pick(MORE_LINES, rand), register).replace('{t}', TIMES[minutes]) }
}

// color: whether the shop can print in color now.
export function printRequest(color, rand = Math.random, register = 'usted') {
  const inColor = color && rand() < 0.35
  const pages = 1 + Math.floor(rand() * 8)
  const p = pages === 1 ? 'una página' : pages === 2 ? 'dos páginas' : pages === 3 ? 'tres páginas' : `${pages} páginas`
  return { kind: 'print', type: 'impresion', net: true, pages, color: inColor, file: inColor ? 'FOTOS' : 'TRABAJO', text: voice(pick(PRINT_LINES, rand), register).replace('{p}', p) + (inColor ? PRINT_COLOR : '') }
}
