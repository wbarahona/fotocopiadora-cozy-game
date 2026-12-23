// Fact sheets ("Ficha") for the equipment and decoration in Surtir → Mejoras and the Bodega:
// built from the machine data, so a new machine gets one by itself. Rows that don't apply are
// left out. Decoration, the ciber compu, the consoles and the mueble get an "about" line instead.
import { MACHINES } from './machines.js'
import { PAPERS, papersOf } from './paper.js'
import { inkKind } from './ink.js'
import { CIBER_PRICES } from './ciber.js'

const DOES = {
  copier: 'Copias',
  printer: 'Impresiones',
  scanner: 'Escaneos a una memoria USB',
  multi: 'Copias, impresiones y escaneos',
  plotter: 'Planos y lonas',
  binder: 'Encuadernado con espiral',
  hardcover: 'Empastado, pasta dura',
  pc: 'Manda a imprimir, escanear y al plotter; controla el ciber',
}

const PAPER_NAMES = { carta: 'Resma bond', oficio: 'Resma oficio', plano: 'Rollo bond', lona: 'Rollo de lona' }

const INK_NAMES = {
  toner: ['Tóner negro', 'Tóner negro y de color'],
  cartucho: ['Cartucho negro', 'Cartuchos negro y de color'],
  botella: ['Tinta negra en botella', 'Tinta negra y de color, en botella'],
  plotter: ['Cartuchos de plotter', 'Cartuchos de plotter, negro y de color'],
}

const ciberPrices = () => Object.entries(CIBER_PRICES).map(([min, price]) => `${min} minutos L${price}`).join(', ')

// What the ones without machine rows are for.
const ABOUT = {
  ciber: () => `Alquila internet a los clientes: ${ciberPrices()}. El tiempo se da desde la computadora (Control Ciber). Lleva su silla.`,
  pleisteicho: () => `Alquila ratos de juego, sobre todo a los estudiantes: fútbol, carritos y peleas. ${ciberPrices()}. Lleva tele y asiento.`,
  ecsbos: () => `Alquila ratos de juego, sobre todo a los estudiantes: fútbol, carritos, peleas y uno de disparos. ${ciberPrices()}. Lleva tele y asiento.`,
  mueble: () => 'Un pedazo más de mostrador: da espacio para otra máquina de mesa.',
  planta: () => 'Alegra la tienda. Hay que regarla: sin agua se pone amarilla, luego café, y a los 7 días se seca.',
  garrafon: () => 'Agua para cuando le da sed a quien atiende.',
  trapeador: () => 'Para trapear las manchas que dejan los clientes. Tóquelo, y luego toque cada mancha.',
  banca: () => 'Una banca de madera para la clientela.',
  ventilador: () => 'Un ventilador de pie que da vueltas. Aire fresco para el calor.',
  basurero: () => 'Un basurero de aluminio.',
  palmera: () => 'Una palmera en maceta. No ocupa agua.',
  revistero: () => 'Revistas para entretenerse mientras esperan.',
  sabila: () => 'Una mata de sábila con su cinta roja, para la buena suerte.',
  pecera: () => 'Una pecera con pececitos nadando.',
  bobaloos: () => 'Un frasco de chicles: al pagar, algunos clientes se llevan uno por L2, más que todo los estudiantes.',
  bandera: () => 'La bandera de Honduras en su asta.',
}

const speedOf = (m) => {
  const s = m.speed ?? 1
  return s < 1 ? 'Lenta' : s < 1.4 ? 'Normal' : s < 2 ? 'Rápida' : 'Muy rápida'
}
const wearOf = (m) => (!m.wear ? 'No se gasta' : m.wear <= 0.3 ? 'Poco' : m.wear <= 0.5 ? 'Normal' : m.wear <= 1 ? 'Rápido' : 'Muy rápido')
const placeOf = (m) =>
  m.place === 'table' ? 'La mesa de atrás' : m.place === 'floor' ? (m.w > 1 ? 'El piso de atrás, 2 espacios' : 'El piso de atrás') : m.place === 'ciber' ? 'El lado de los clientes' : 'Cualquier parte del piso'

// { about: string | null, rows: [[label, value]] }
export function factsOf(type) {
  const m = MACHINES[type]
  const rows = []
  const row = (label, value) => value && rows.push([label, value])
  const about = ABOUT[type]?.() ?? null
  const { kind } = m
  const copies = kind === 'copier' || kind === 'multi'
  const prints = kind === 'printer' || kind === 'multi'

  if (m.brand) row('Marca', m.brand === 'barata' ? 'China, sin marca' : m.brand)
  row('Hace', m.auto ? 'Perfora y pone el espiral de una vez' : DOES[kind])
  if (copies || prints) row('Color', m.color ? 'A color y en blanco y negro' : 'Solo blanco y negro')
  if (kind === 'plotter') row('Color', 'Planos en blanco y negro, lonas a color')
  if (copies) row('Tamaños', m.maxSize === 'carta' ? 'Solo carta (su vidrio no da para oficio)' : 'Carta y oficio')
  else if (prints) row('Tamaños', 'Carta')
  if (kind === 'scanner') row('Hojas', 'Una a la vez')
  if (copies) row('Dos lados', m.duplex ? 'Automático' : 'Volteando la hoja a mano')
  if (copies || prints) row('Velocidad', speedOf(m))
  else if (m.slow) row('Velocidad', kind === 'pc' ? 'Lenta, arranca cada vez' : 'Lenta')
  const ink = inkKind(m)
  if (ink) row('Tinta', INK_NAMES[ink][kind === 'plotter' || m.color ? 1 : 0])
  const papers = papersOf(m)
  if (papers.length) row('Papel', papers.map((p, k) => { const n = PAPER_NAMES[p] ?? PAPERS[p].label; return k ? n.toLowerCase() : n }).join(' y '))
  if (kind === 'printer' || kind === 'scanner' || kind === 'plotter') row('Necesita', 'Una computadora')
  if (kind === 'multi') row('Necesita', 'Una computadora para imprimir y escanear (copia sola)')
  if (kind === 'ciber') row('Necesita', 'La computadora del mostrador')
  if (kind !== 'deco' && kind !== 'counter' && kind !== 'ciber' && kind !== 'consola' && kind !== 'pc') row('Se gasta', wearOf(m))
  row('Va en', placeOf(m))
  return { about, rows }
}
