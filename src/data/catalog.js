// What the shop sells, prices (lempiras) and starting stock.

export const STARTING_MONEY = 100

// Originals customers bring to copy. size sets the price; label is how they say it.
export const ORIGINALS = {
  identidad: { size: 'carta', label: 'la identidad' },
  recibo: { size: 'mediaCarta', label: 'este recibo' },
  constancia: { size: 'carta', label: 'esta constancia' },
  carta: { size: 'carta', label: 'esta carta' },
  partida: { size: 'carta', label: 'la partida de nacimiento' },
  contrato: { size: 'oficio', label: 'este contrato' },
  escritura: { size: 'oficio', label: 'esta escritura' },
}

// Price per copy, per side, by paper size. Two-sided copies cost double.
export const COPY_PRICE = {
  mediaCarta: { bn: 1, color: 5 },
  carta: { bn: 2, color: 10 },
  oficio: { bn: 3, color: 15 },
}

export function copyJobPrice({ doc, color, twoSided, qty }) {
  return COPY_PRICE[ORIGINALS[doc].size][color ? 'color' : 'bn'] * (twoSided ? 2 : 1) * qty
}

export const INVENTORY = [
  { id: 'resma', name: 'Resma bond', price: 150, stock: 3 },
  { id: 'cartulina-roja', name: 'Cartulina roja', price: 10, stock: 5 },
  { id: 'cartulina-azul', name: 'Cartulina azul', price: 10, stock: 5 },
  { id: 'cartulina-amarilla', name: 'Cartulina amarilla', price: 10, stock: 5 },
  { id: 'pluma-azul', name: 'Pluma azul', price: 8, stock: 3 },
  { id: 'pluma-roja', name: 'Pluma roja', price: 8, stock: 3 },
  { id: 'pluma-negra', name: 'Pluma negra', price: 8, stock: 3 },
]

// Goods customers ask for, as they'd say them. id: matching inventory item, or null if the shop doesn't sell it.
export const GOODS = [
  { id: 'resma', one: 'una resma de papel bond', many: '{n} resmas de papel bond', max: 2 },
  { id: 'cartulina-roja', one: 'una cartulina roja', many: '{n} cartulinas rojas', max: 3 },
  { id: 'cartulina-azul', one: 'una cartulina azul', many: '{n} cartulinas azules', max: 3 },
  { id: 'cartulina-amarilla', one: 'una cartulina amarilla', many: '{n} cartulinas amarillas', max: 3 },
  { id: 'pluma-azul', one: 'una pluma azul', many: '{n} plumas azules', max: 3 },
  { id: 'pluma-roja', one: 'una pluma roja', many: '{n} plumas rojas', max: 3 },
  { id: 'pluma-negra', one: 'una pluma negra', many: '{n} plumas negras', max: 3 },
  { id: null, one: 'un tape', many: '{n} tapes', max: 2 },
  { id: null, one: 'un fólder manila', many: '{n} fólderes manila', max: 3 },
  { id: null, one: 'un sobre manila', many: '{n} sobres manila', max: 3 },
  { id: null, one: 'un cuaderno', many: '{n} cuadernos', max: 2 },
  { id: null, one: 'una caja de grapas', many: '{n} cajas de grapas', max: 2 },
  { id: null, one: 'una grapadora', many: '{n} grapadoras', max: 1 },
  { id: null, one: 'un resistol', many: '{n} resistoles', max: 2 },
  { id: null, one: 'un borrador', many: '{n} borradores', max: 3 },
  { id: null, one: 'un sacapuntas', many: '{n} sacapuntas', max: 2 },
  { id: null, one: 'un marcador', many: '{n} marcadores', max: 3 },
  { id: null, one: 'una cajita de clips', many: '{n} cajitas de clips', max: 2 },
]
