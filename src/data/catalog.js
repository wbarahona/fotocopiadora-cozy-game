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

// Everything the shop can stock. price: selling price (L). start: stock on day one.
// icon: how it's drawn (see art/items.js). one/many: how customers ask for it. max: most they ask for.
export const ITEMS = [
  // paper
  { id: 'resma', name: 'Resma bond', price: 120, start: 3, icon: ['ream', 'r'], one: 'una resma de papel bond', many: '{n} resmas de papel bond', max: 2 },
  { id: 'resma-oficio', name: 'Resma oficio', price: 140, icon: ['ream', 'b'], one: 'una resma tamaño oficio', many: '{n} resmas tamaño oficio', max: 2 },
  { id: 'cartulina-roja', name: 'Cartulina roja', price: 10, start: 5, icon: ['sheet', 'r'], one: 'una cartulina roja', many: '{n} cartulinas rojas', max: 3 },
  { id: 'cartulina-azul', name: 'Cartulina azul', price: 10, start: 5, icon: ['sheet', 'b'], one: 'una cartulina azul', many: '{n} cartulinas azules', max: 3 },
  { id: 'cartulina-amarilla', name: 'Cartulina amarilla', price: 10, start: 5, icon: ['sheet', 'y'], one: 'una cartulina amarilla', many: '{n} cartulinas amarillas', max: 3 },
  { id: 'cartulina-verde', name: 'Cartulina verde', price: 10, start: 5, icon: ['sheet', 'v'], one: 'una cartulina verde', many: '{n} cartulinas verdes', max: 3 },
  { id: 'cartulina-blanca', name: 'Cartulina blanca', price: 10, start: 5, icon: ['sheet', 'w'], one: 'una cartulina blanca', many: '{n} cartulinas blancas', max: 3 },
  { id: 'papel-lustre', name: 'Papel lustre', price: 3, start: 10, icon: ['sheet', 'i'], one: 'un pliego de papel lustre', many: '{n} pliegos de papel lustre', max: 5 },
  { id: 'foami', name: 'Foami', price: 15, start: 4, icon: ['sheet', 'T'], one: 'un pliego de foami', many: '{n} pliegos de foami', max: 3 },
  // writing
  { id: 'pluma-azul', name: 'Pluma azul', price: 8, start: 6, icon: ['pen', 'b'], one: 'una pluma azul', many: '{n} plumas azules', max: 3 },
  { id: 'pluma-roja', name: 'Pluma roja', price: 8, start: 6, icon: ['pen', 'r'], one: 'una pluma roja', many: '{n} plumas rojas', max: 3 },
  { id: 'pluma-negra', name: 'Pluma negra', price: 8, start: 6, icon: ['pen', 'k'], one: 'una pluma negra', many: '{n} plumas negras', max: 3 },
  { id: 'lapiz', name: 'Lápiz', price: 5, start: 6, icon: ['pencil', 'y'], one: 'un lápiz', many: '{n} lápices', max: 4 },
  { id: 'marcador', name: 'Marcador', price: 25, start: 3, icon: ['marker', 'k'], one: 'un marcador', many: '{n} marcadores', max: 3 },
  // Shown as "Fosforescente" in lists so it fits; customers say the full name.
  { id: 'fosforescente', name: 'Fosforescente', price: 20, start: 2, icon: ['marker', 'y'], one: 'un marcador fosforescente', many: '{n} marcadores fosforescentes', max: 3 },
  { id: 'corrector', name: 'Corrector', price: 30, start: 2, icon: ['bottle', 'w'], one: 'un corrector', many: '{n} correctores', max: 2 },
  // notebooks
  { id: 'cuaderno-espiral', name: 'Cuaderno espiral', price: 35, start: 2, icon: ['notebook', 'B'], one: 'un cuaderno espiral', many: '{n} cuadernos espiral', max: 3 },
  { id: 'cuaderno-cosido', name: 'Cuaderno cosido', price: 40, start: 2, icon: ['notebook', 'r'], one: 'un cuaderno cosido', many: '{n} cuadernos cosidos', max: 3 },
  // desk
  { id: 'folder', name: 'Fólder manila', price: 4, start: 10, icon: ['folder', 'l'], one: 'un fólder manila', many: '{n} fólderes manila', max: 5 },
  { id: 'sobre', name: 'Sobre manila', price: 5, start: 10, icon: ['envelope', 'l'], one: 'un sobre manila', many: '{n} sobres manila', max: 4 },
  { id: 'grapas', name: 'Caja de grapas', price: 25, start: 2, icon: ['box', 'g'], one: 'una caja de grapas', many: '{n} cajas de grapas', max: 2 },
  { id: 'grapadora', name: 'Grapadora', price: 120, icon: ['stapler', 'k'], one: 'una grapadora', many: '{n} grapadoras', max: 1 },
  { id: 'clips', name: 'Cajita de clips', price: 15, start: 2, icon: ['box', 'b'], one: 'una cajita de clips', many: '{n} cajitas de clips', max: 2 },
  { id: 'tape', name: 'Tape', price: 25, start: 2, icon: ['tape', 'c'], one: 'un tape', many: '{n} tapes', max: 2 },
  { id: 'masking', name: 'Masking tape', price: 30, start: 2, icon: ['tape', 'l'], one: 'un masking tape', many: '{n} masking tapes', max: 2 },
  { id: 'resistol', name: 'Resistol', price: 20, start: 3, icon: ['bottle', 'y'], one: 'un resistol', many: '{n} resistoles', max: 2 },
  { id: 'pega', name: 'Pega en barra', price: 25, start: 3, icon: ['stick', 'P'], one: 'una pega en barra', many: '{n} pegas en barra', max: 2 },
  { id: 'tijera', name: 'Tijera', price: 35, icon: ['scissors', 'r'], one: 'una tijera', many: '{n} tijeras', max: 2 },
  { id: 'regla', name: 'Regla', price: 15, start: 3, icon: ['ruler', 'c'], one: 'una regla', many: '{n} reglas', max: 2 },
  { id: 'borrador', name: 'Borrador', price: 5, start: 6, icon: ['eraser', 'P'], one: 'un borrador', many: '{n} borradores', max: 3 },
  { id: 'sacapuntas', name: 'Sacapuntas', price: 8, start: 6, icon: ['sharpener', 'b'], one: 'un sacapuntas', many: '{n} sacapuntas', max: 2 },
  { id: 'crayolas', name: 'Crayolas', price: 45, start: 3, icon: ['crayons', 'y'], one: 'una caja de crayolas', many: '{n} cajas de crayolas', max: 2 },
  { id: 'calculadora', name: 'Calculadora', price: 180, icon: ['calculator', 'K'], one: 'una calculadora', many: '{n} calculadoras', max: 1 },
  { id: 'mochila', name: 'Mochila', price: 270, start: 1, icon: ['bag', 'b'], one: 'una mochila', many: '{n} mochilas', max: 1 },
  { id: 'usb', name: 'Memoria USB', price: 108, start: 2, icon: ['usb', 'b'], one: 'una memoria USB', many: '{n} memorias USB', max: 1 },
  // Ink (data/ink.js): sold to customers, and used in the shop's own machines. rare: asked for now and then.
  { id: 'cartucho-negro', name: 'Cartucho negro', price: 190, start: 1, icon: ['ink', 'k'], one: 'un cartucho negro para impresora', many: '{n} cartuchos negros', max: 2 },
  { id: 'cartucho-color', name: 'Cartucho color', price: 260, icon: ['ink', 'cmy'], one: 'un cartucho de color para impresora', many: '{n} cartuchos de color', max: 2 },
  { id: 'botella-negra', name: 'Tinta negra', price: 120, icon: ['bottle', 'k'], one: 'una botella de tinta negra', many: '{n} botellas de tinta negra', max: 2 },
  { id: 'botella-color', name: 'Tinta de color', price: 150, icon: ['bottle', 'cmy'], one: 'tinta de color en botella', many: '{n} botellas de tinta de color', max: 2 },
  { id: 'toner-negro', name: 'Tóner negro', price: 300, start: 1, icon: ['toner', 'k'], one: 'un tóner negro para copiadora', many: '{n} tóneres negros', max: 1, rare: true },
  { id: 'toner-color', name: 'Tóner color', price: 600, icon: ['toner', 'cmy'], one: 'un tóner de color', many: '{n} tóneres de color', max: 1, rare: true },
  { id: 'plotter-negro', name: 'Plotter negro', price: 600, icon: ['plotCart', 'k'], one: 'un cartucho negro de plotter', many: '{n} cartuchos de plotter', max: 1, rare: true },
  { id: 'plotter-color', name: 'Plotter color', price: 900, icon: ['plotCart', 'cmy'], one: 'un cartucho de color de plotter', many: '{n} cartuchos de color de plotter', max: 1, rare: true },
  // school
  { id: 'estuche', name: 'Estuche', price: 60, start: 2, icon: ['case', 'i'], one: 'un estuche', many: '{n} estuches', max: 1 },
  { id: 'temperas', name: 'Témperas', price: 55, start: 2, icon: ['paints', 'w'], one: 'una caja de témperas', many: '{n} cajas de témperas', max: 1 },
  { id: 'pincel', name: 'Pincel', price: 15, start: 4, icon: ['brush', 'l'], one: 'un pincel', many: '{n} pinceles', max: 3 },
  { id: 'geometrico', name: 'J. geométrico', price: 50, start: 2, icon: ['square', 'c'], one: 'un juego geométrico', many: '{n} juegos geométricos', max: 1 },
  { id: 'compas', name: 'Compás', price: 45, start: 2, icon: ['compass', 'g'], one: 'un compás', many: '{n} compases', max: 1 },
  { id: 'crepe', name: 'Papel crepé', price: 8, start: 6, icon: ['sheet', 'P'], one: 'un pliego de papel crepé', many: '{n} pliegos de papel crepé', max: 4 },
  { id: 'libro-naturales', name: 'Libro Naturales', price: 90, start: 2, icon: ['book', 'v'], kids: true, one: 'un Libro de Ciencias Naturales', many: '{n} Libros de Ciencias Naturales', max: 1 },
  { id: 'libro-sociales', name: 'Libro Sociales', price: 90, start: 2, icon: ['book', 'o'], kids: true, one: 'un Libro de Estudios Sociales', many: '{n} Libros de Estudios Sociales', max: 1 },
  { id: 'libro-espanol', name: 'Libro Español', price: 90, start: 2, icon: ['book', 'r'], kids: true, one: 'un Libro de Español', many: '{n} Libros de Español', max: 1 },
  // office (more)
  { id: 'perforadora', name: 'Perforadora', price: 150, icon: ['punch', 'K'], one: 'una perforadora', many: '{n} perforadoras', max: 1 },
  { id: 'archivador', name: 'Archivador', price: 95, icon: ['binder', 'b'], one: 'un archivador', many: '{n} archivadores', max: 2 },
  { id: 'post-it', name: 'Post-it', price: 35, icon: ['postit', 'y'], one: 'unos post-it', many: '{n} paquetes de post-it', max: 3 },
  { id: 'tape-ancho', name: 'Tape ancho', price: 45, icon: ['tape', 'o'], one: 'un tape ancho', many: '{n} tapes anchos', max: 2 },
  { id: 'sobre-blanco', name: 'Sobre blanco', price: 3, icon: ['whiteEnvelope', 'w'], one: 'un sobre blanco', many: '{n} sobres blancos', max: 5 },
  { id: 'folder-plastico', name: 'Fólder plástico', price: 15, icon: ['plasticFolder', 'C'], one: 'un fólder plástico con broche', many: '{n} fólderes plásticos con broche', max: 4 },
  { id: 'pizarra', name: 'Pizarra acrílica', price: 140, icon: ['board', 'w'], one: 'una pizarra acrílica', many: '{n} pizarras acrílicas', max: 1 },
  { id: 'marcador-pizarra', name: 'Marcador pizarra', price: 35, icon: ['marker', 'b'], one: 'un marcador de pizarra', many: '{n} marcadores de pizarra', max: 3 },
  { id: 'borrador-pizarra', name: 'Borrador pizarra', price: 40, icon: ['boardEraser', 'K'], one: 'un borrador de pizarra', many: '{n} borradores de pizarra', max: 1 },
  { id: 'agenda', name: 'Agenda', price: 120, icon: ['notebook', 'K'], one: 'una agenda', many: '{n} agendas', max: 1 },
  // writing (more)
  { id: 'portaminas', name: 'Portaminas', price: 35, icon: ['pencil', 'C'], one: 'un portaminas', many: '{n} portaminas', max: 2 },
  { id: 'minas', name: 'Minas', price: 15, icon: ['leads', 'k'], one: 'un tubito de minas', many: '{n} tubitos de minas', max: 2 },
  { id: 'pluma-gel', name: 'Pluma de gel', price: 20, icon: ['pen', 'i'], one: 'una pluma de gel', many: '{n} plumas de gel', max: 3 },
  { id: 'lapices-color', name: 'Lápices de color', price: 60, icon: ['colorPencils', 'v'], one: 'una caja de lápices de color', many: '{n} cajas de lápices de color', max: 2 },
  // school and crafts (more)
  { id: 'plastilina', name: 'Plastilina', price: 25, icon: ['clay', 'r'], kids: true, one: 'una plastilina', many: '{n} plastilinas', max: 2 },
  { id: 'silicon-barra', name: 'Silicón en barra', price: 10, icon: ['stick', 'G'], one: 'un silicón en barra', many: '{n} silicones en barra', max: 4 },
  { id: 'pistola-silicon', name: 'Pistola de silicón', price: 100, icon: ['glueGun', 'y'], one: 'una pistola de silicón', many: '{n} pistolas de silicón', max: 1 },
  { id: 'calc-cientifica', name: 'Calc. científica', price: 450, icon: ['sciCalc', 'B'], one: 'una calculadora científica', many: '{n} calculadoras científicas', max: 1 },
  // phone and computer accessories
  { id: 'cable-usb', name: 'Cable USB', price: 90, icon: ['cable', 'K'], one: 'un cable USB para el celular', many: '{n} cables USB', max: 2 },
  { id: 'cargador', name: 'Cargador', price: 180, icon: ['charger', 'w'], one: 'un cargador de celular', many: '{n} cargadores de celular', max: 1 },
  { id: 'audifonos', name: 'Audífonos', price: 150, icon: ['headphones', 'k'], one: 'unos audífonos', many: '{n} pares de audífonos', max: 1 },
  { id: 'mouse', name: 'Mouse', price: 160, icon: ['mouse', 'K'], one: 'un mouse', many: '{n} mouse', max: 1 },
  // For the shop itself (not for sale to customers): one per machine maintenance.
  { id: 'kit', name: 'Kit mantenimiento', price: 220, start: 4, icon: ['kit', 'r'], forShop: true },
  // Plotter rolls (for the shop's plotter, not sold to customers): see data/paper.js.
  { id: 'rollo-bond', name: 'Rollo bond', price: 300, icon: ['roll', 'w'], forShop: true },
  { id: 'rollo-lona', name: 'Rollo de lona', price: 900, icon: ['roll', 'G'], forShop: true },
]
export const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]))

// The shop's stock, one entry per catalog item.
export const INVENTORY = ITEMS.map(({ id, name, price, start = 0 }) => ({ id, name, price, stock: start }))

// Goods customers ask for, as they'd say them. Everything here is sold by some supplier.
// kids: only students ask for it. rare: asked for now and then (toner, plotter cartridges).
export const GOODS = ITEMS.filter((i) => !i.forShop).map(({ id, one, many, max, kids = false, rare = false }) => ({ id, one, many, max, kids, rare }))

// Suppliers (parodies of real Honduran stores). factor: buy price vs. selling price.
// pack: units per pack (PrecioListo only sells in packs). color: delivery polo/cap (looks.js TOP_COLOR).
// Every supplier closes at 7:00 p. m.
export const SUPPLIERS = [
  {
    id: 'ofis-dipo', name: 'Ofis Dipo', color: 'rojo', factor: 0.7, pack: 1,
    items: ITEMS.map((i) => i.id).filter((id) => !['foami', 'papel-lustre', 'crepe'].includes(id)),
  },
  {
    id: 'precio-listo', name: 'PrecioListo', color: 'azul', factor: 0.5, pack: 10, packs: { resma: 5, 'resma-oficio': 5, usb: 5, 'cable-usb': 5, audifonos: 5 },
    items: ['post-it', 'sobre-blanco', 'marcador-pizarra', 'pluma-gel', 'minas', 'silicon-barra', 'cable-usb', 'audifonos', 'resma', 'resma-oficio', 'pluma-azul', 'pluma-roja', 'pluma-negra', 'lapiz', 'folder', 'sobre', 'cuaderno-espiral', 'borrador', 'grapas', 'clips', 'usb'],
  },
  {
    id: 'utiles-de-catrachos', name: 'Útiles de Catrachos', color: 'celeste', factor: 0.6, pack: 1,
    items: ['portaminas', 'minas', 'pluma-gel', 'lapices-color', 'plastilina', 'silicon-barra', 'calc-cientifica', 'agenda', 'archivador', 'post-it', 'folder-plastico', 'cuaderno-espiral', 'cuaderno-cosido', 'lapiz', 'pluma-azul', 'pluma-negra', 'pluma-roja', 'borrador', 'sacapuntas', 'regla', 'tijera', 'resistol', 'pega', 'crayolas', 'marcador', 'fosforescente', 'corrector', 'tape', 'mochila', 'estuche', 'geometrico', 'compas', 'libro-naturales', 'libro-sociales', 'libro-espanol'],
  },
  {
    id: 'abz-escolar', name: 'ABZ Escolar', color: 'amarillo', factor: 0.6, pack: 1,
    items: ['lapices-color', 'plastilina', 'silicon-barra', 'pistola-silicon', 'post-it', 'marcador-pizarra', 'cartulina-roja', 'cartulina-azul', 'cartulina-amarilla', 'cartulina-verde', 'cartulina-blanca', 'papel-lustre', 'foami', 'crayolas', 'resistol', 'pega', 'tijera', 'marcador', 'mochila', 'temperas', 'pincel', 'crepe', 'libro-naturales', 'libro-sociales', 'libro-espanol'],
  },
  {
    id: 'dispropa', name: 'Dispropa', color: 'verde', factor: 0.6, pack: 1,
    items: ['perforadora', 'archivador', 'tape-ancho', 'sobre-blanco', 'folder-plastico', 'pizarra', 'marcador-pizarra', 'borrador-pizarra', 'agenda', 'cable-usb', 'cargador', 'audifonos', 'mouse', 'kit', 'rollo-bond', 'rollo-lona', 'resma', 'resma-oficio', 'folder', 'sobre', 'grapas', 'grapadora', 'clips', 'tape', 'masking', 'calculadora', 'corrector', 'usb', 'cartucho-negro', 'cartucho-color', 'botella-negra', 'botella-color'],
  },
]
export const SUPPLIERS_CLOSE = 19 // 7:00 p. m.

// Price per unit from a supplier (at least L1). Packs: price per pack = unit × pack size.
export const unitCost = (supplier, itemId) => Math.max(1, Math.round(ITEM[itemId].price * supplier.factor))
export const packSize = (supplier, itemId) => supplier.packs?.[itemId] ?? supplier.pack
export const packCost = (supplier, itemId) => unitCost(supplier, itemId) * packSize(supplier, itemId)
