// What customers say, in Honduran Spanish.

export const GREETINGS = [
  '¡Buenas!',
  '¡Buenas, buenas!',
  '¡Ideay! ¿Cómo está?',
  'Buenas, ¿qué tal?',
  '¡Hola, buenas!',
  '¡Qué onda!',
  'Buenas, con permiso.',
  '¡Buenas! ¿Está abierto?',
]

// Copy jobs. {n} becomes a number.
const COPY_JOBS = [
  '¿Me saca {n} copias de la identidad?',
  'Ocupo imprimir un trabajo, fíjese.',
  '¿Me escanea este papel, porfa?',
  'Una copia a color, ¿cuánto sale?',
  '¿Me empasta este trabajo?',
  'Ocupo {n} copias de esto, porfa.',
  '¿Me imprime unas fotos?',
]

// Office goods, as you'd ask for them.
const ITEMS = [
  'una pluma azul',
  'una pluma negra',
  'tape',
  'un fólder manila',
  'un sobre manila',
  'cartulina',
  'papel bond',
  'un cuaderno',
  'grapas',
  'una grapadora',
  'resistol',
  'un borrador',
  'un sacapuntas',
  'un marcador',
  'clips',
]

// {item} becomes one of the goods above.
const ITEM_REQUESTS = ['¿Tiene {item}?', 'Ocupo {item}, porfa.', 'Deme {item}, fíjese.', '¿Vende {item}?', '¿No tendrá {item}?']

const pick = (list, rand) => list[Math.floor(rand() * list.length)]

export const randomGreeting = (rand = Math.random) => pick(GREETINGS, rand)

export function randomRequest(rand = Math.random) {
  if (rand() < 0.5) return pick(COPY_JOBS, rand).replace('{n}', String(2 + Math.floor(rand() * 9)))
  return pick(ITEM_REQUESTS, rand).replace('{item}', pick(ITEMS, rand))
}
