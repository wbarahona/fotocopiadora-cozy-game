import { ORIGINALS } from './catalog.js'
// Prices were raised ×1.6 (equipment and decoration) when customers started coming more often
// (data/traffic.js): an economy simulation of a medium player keeps upgrades paced (Kanon ~day 6,
// empastadora ~day 33, Rikoh ~day 50). scrap: what a Chinese one (or the básica) the shop
// started with sells for (bought ones sell for half of what was paid, SELL_BACK).
// Machines for the shop (upgrades). Bought in "Surtir → Mejoras", kept in the bodega,
// placed behind the counter. place: 'floor' (free floor tile) or 'table' (back counter tile).
// Brands are parodies: Kanon (Canon), Rikoh (Ricoh), Deyl (Dell), Epzon (Epson).
// brand: the name on the lid in the minigames ('barata' is a drawn logo, see art/brands.js).
// wear: % added per job. Paced so the básica first warns (70%) after about 2 weeks of
// normal play (~7 copy jobs a day); better machines last longer.
export const MACHINES = {
  'copiadora-basica': {
    name: 'Copiadora básica', brand: 'barata', kind: 'copier', place: 'floor', price: 0, scrap: 60,
    shake: 1, speed: 1, color: false, duplex: false, wear: 0.7, features: 'Blanco y negro',
  },
  'copiadora-kanon': {
    name: 'Copiadora Kanon', brand: 'Kanon', kind: 'copier', place: 'floor', price: 2900,
    shake: 0.4, speed: 1.6, color: true, duplex: false, wear: 0.4, features: 'A color, rápida',
  },
  'copiadora-rikoh': {
    name: 'Copiadora Rikoh', brand: 'Rikoh', kind: 'copier', place: 'floor', price: 9600,
    shake: 0, speed: 2.5, color: true, duplex: true, wear: 0.25, features: 'Color, dúplex',
  },
  computadora: { name: 'Computadora Deyl', kind: 'pc', place: 'table', price: 2400, features: 'Para imprimir' },
  impresora: { name: 'Impresora Epzon', kind: 'printer', place: 'table', price: 1900, color: true, wear: 0.4, features: 'Imprime a color' },
  // An Epzon with a "sistema continuo" (bottles and tubes, fitted by hand: how shops did it in the
  // 2000s): costs more, but its ink is very cheap per page (data/ink.js).
  'impresora-tanque': { name: 'Impresora Epzon continua', brand: 'Epzon', kind: 'printer', place: 'table', price: 3000, color: true, tank: true, wear: 0.4, features: 'Tinta en botella' },
  escaner: { name: 'Escáner Kanon', brand: 'Kanon', kind: 'scanner', place: 'table', price: 1300, wear: 0.3, features: 'Escanea a una USB' },
  encuadernadora: { name: 'Encuadernadora', kind: 'binder', place: 'floor', price: 1100, wear: 0.3, features: 'Espiral' },
  // Punches and puts the spiral on in one go (auto: the minigame has a red lever to punch and a
  // blue one to set the spiral; the book comes out bound). Felos: a parody of Fellowes.
  'encuadernadora-auto': { name: 'Encuadernadora Felos', brand: 'Felos', kind: 'binder', place: 'floor', price: 1300, auto: true, wear: 0.25, features: 'Espiral automático' },
  plotter: { name: 'Plotter Epzon', kind: 'plotter', place: 'floor', w: 2, price: 12800, color: true, wear: 0.5, features: 'Planos y lonas' },
  // The Chinese line (便宜货): what a new shop starts with. Cheap, slow (slow: the PC boots every
  // time, the scanner crawls; speed: printing), B/N only, rattles and wears 4-5 times faster.
  'compu-china': { name: 'Compu china', brand: 'barata', kind: 'pc', place: 'table', price: 350, scrap: 35, slow: true, features: 'Lenta' },
  'impresora-china': { name: 'Impresora china', brand: 'barata', kind: 'printer', place: 'table', price: 250, scrap: 25, color: false, speed: 0.5, rattle: true, wear: 1.6, features: 'Blanco y negro' },
  'escaner-chino': { name: 'Escáner chino', brand: 'barata', kind: 'scanner', place: 'table', price: 150, scrap: 15, slow: true, rattle: true, wear: 1.5, features: 'Lento' },
  'encuadernadora-china': { name: 'Encuadernadora china', brand: 'barata', kind: 'binder', place: 'floor', price: 200, scrap: 20, rattle: true, wear: 1.5, features: 'Espiral' },
  // All-in-one (heavy duty, big floor machines like office copiers): prints from the PC, scans to a USB, copies in color and B/N. One job at
  // a time. `also`: what it counts as. maxSize: the biggest original its glass takes.
  'multi-epzon': {
    name: 'Multifuncional Epzon', brand: 'Epzon', kind: 'multi', also: ['printer', 'scanner', 'copier'], place: 'floor', price: 5100,
    shake: 0.2, speed: 1.4, color: true, duplex: false, maxSize: 'carta', wear: 0.3, features: 'Todo en uno, carta',
  },
  'multi-kanon': {
    name: 'Multifuncional Kanon Pro', brand: 'Kanon Pro', kind: 'multi', also: ['printer', 'scanner', 'copier'], place: 'floor', price: 9600,
    shake: 0, speed: 2, color: true, duplex: true, wear: 0.25, features: 'Todo en uno, oficio',
  },
  empastadora: { name: 'Empastadora', kind: 'hardcover', place: 'floor', price: 5600, wear: 0.35, features: 'Pasta dura' },
  // An internet compu for customers (the ciber): desk and chair (two tiles) in the customer
  // area, turned toward the wall it's against (data/ciber.js). Managed from the PC (minigames/ciberControl.js).
  ciber: { name: 'Compu de ciber', kind: 'ciber', place: 'ciber', price: 2400, features: 'Para alquilar' },
  // Consoles for rent (parodies): a TV on a low stand with the console, and a seat, placed like a
  // ciber compu. Kids (mostly) rent them by time; see data/consolas.js. The newer one also has
  // the shooter. Cheap (secondhand consoles, as they were): each session only brings L10–30.
  pleisteicho: { name: 'PleiSteicho', kind: 'consola', place: 'ciber', price: 1200, features: 'Fútbol, carros, peleas' },
  ecsbos: { name: 'Ecsbos', kind: 'consola', place: 'ciber', price: 1800, features: 'Y uno de disparos' },
  // A counter section: placed on the floor, it holds one table machine on top.
  mueble: { name: 'Mueble', kind: 'counter', place: 'floor', price: 800, features: 'Más espacio' },

  // Decoration (Mejoras → Decoración): placed on any free floor tile of the shop that doesn't
  // block anyone's way. use: sides the clerk uses it from (only the ones with a chore).
  planta: { name: 'Planta', kind: 'deco', place: 'decor', price: 240, use: ['left', 'down'], features: 'Hay que regarla' },
  garrafon: { name: 'Garrafón de agua', kind: 'deco', place: 'decor', price: 480, use: ['left', 'right'], features: 'Para la sed' },
  trapeador: { name: 'Trapeador', kind: 'deco', place: 'decor', price: 50, use: ['left', 'up', 'right'], features: 'Para limpiar' },
  banca: { name: 'Banca', kind: 'deco', place: 'decor', w: 2, price: 640, features: 'Para esperar' },
  ventilador: { name: 'Ventilador de pie', kind: 'deco', place: 'decor', price: 130, features: 'Aire fresco' },
  basurero: { name: 'Basurero', kind: 'deco', place: 'decor', price: 130, features: 'De aluminio' },
  palmera: { name: 'Palmera', kind: 'deco', place: 'decor', price: 200, features: 'No ocupa agua' },
  revistero: { name: 'Revistero', kind: 'deco', place: 'decor', price: 200, features: 'Revistas' },
  sabila: { name: 'Mata de sábila', kind: 'deco', place: 'decor', price: 320, features: 'Para la buena suerte' },
  pecera: { name: 'Pecera', kind: 'deco', place: 'decor', price: 1400, features: 'Con pececitos' },
  // Customers sometimes take one (L2 each, see game.js): it pays for itself little by little.
  bobaloos: { name: 'Frasco de bobaloos', kind: 'deco', place: 'decor', price: 100, features: 'Chicles, L2 cada uno' },
  bandera: { name: 'Bandera de Honduras', kind: 'deco', place: 'decor', price: 480, features: 'En su asta' },
}
export const isDecor = (type) => MACHINES[type]?.kind === 'deco'
// Devices placed with a seat in front (a ciber compu, a console station).
export const isSeated = (type) => MACHINES[type]?.place === 'ciber'
// Does this machine work as `kind`? (an all-in-one is a printer, a scanner and a copier)
export const provides = (type, kind) => MACHINES[type]?.kind === kind || Boolean(MACHINES[type]?.also?.includes(kind))
// Can this copier (or all-in-one) take this copy job? Color, and the original's size on its glass.
export const fitsCopy = (model, want) => (!want.color || model.color) && !(model.maxSize === 'carta' && ORIGINALS[want.doc]?.size === 'oficio')

export const SELL_BACK = 0.5 // selling from the bodega pays half of what you paid

// Wear: each job adds the machine's `wear` (%). From WARN_AT it shows a wrench and smoke;
// using it STRIKES_TO_BREAK times while warning breaks it (at the end of that job).
export const WARN_AT = 70
export const STRIKES_TO_BREAK = 3
export const MIN_WEAR_TO_SERVICE = 20 // below this, maintenance isn't needed yet
export const REPAIR_HOURS = 2 // game hours for the técnico to arrive
export const repairCost = (type) => (MACHINES[type].price ? Math.max(50, Math.round(MACHINES[type].price * 0.25)) : 100)
// Maintenance tasks by kind of machine (see minigames/maintenance.js).
export const MAINTENANCE_TASKS = {
  copier: ['wipe', 'rollers', 'jam'],
  printer: ['jam', 'rollers'],
  plotter: ['jam', 'rollers'],
  scanner: ['wipe'],
  binder: ['chad'],
  hardcover: ['wipe', 'jam'],
  multi: ['wipe', 'rollers', 'jam'],
}
export const PRINT_PRICE = { bn: 3, color: 8 } // per page
export const PRINT_SECONDS_PER_PAGE = 0.4
export const SCAN_PRICE = 5 // per page
export const PLOT_PRICE = { plano: 240, lona: 450 } // each (the plotter is expensive: its jobs pay like it)
export const bindPrice = (pages) => (pages <= 40 ? 40 : 60)
export const hardcoverPrice = (pages) => (pages <= 100 ? 300 : 400) // empastado, pasta dura
