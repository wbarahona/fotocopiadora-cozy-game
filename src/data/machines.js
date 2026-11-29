// Machines for the shop (upgrades). Bought in "Surtir → Mejoras", kept in the bodega,
// placed behind the counter. place: 'floor' (free floor tile) or 'table' (back counter tile).
// Brands are parodies: Kanon (Canon), Rikoh (Ricoh), Deyl (Dell), Epzon (Epson).
export const MACHINES = {
  'copiadora-basica': {
    name: 'Copiadora básica', kind: 'copier', place: 'floor', price: 0,
    shake: 1, speed: 1, color: false, duplex: false, features: 'Blanco y negro',
  },
  'copiadora-kanon': {
    name: 'Copiadora Kanon', kind: 'copier', place: 'floor', price: 3000,
    shake: 0.4, speed: 1.6, color: true, duplex: false, features: 'A color, rápida',
  },
  'copiadora-rikoh': {
    name: 'Copiadora Rikoh', kind: 'copier', place: 'floor', price: 9000,
    shake: 0, speed: 2.5, color: true, duplex: true, features: 'Color, dúplex',
  },
  computadora: { name: 'Computadora Deyl', kind: 'pc', place: 'table', price: 3500, features: 'Para imprimir' },
  impresora: { name: 'Impresora Epzon', kind: 'printer', place: 'table', price: 2500, features: 'Imprime a color' },
  escaner: { name: 'Escáner Kanon', kind: 'scanner', place: 'table', price: 1500, features: 'Escanea a una USB' },
  encuadernadora: { name: 'Encuadernadora', kind: 'binder', place: 'floor', price: 1200, features: 'Espiral' },
  plotter: { name: 'Plotter Epzon', kind: 'plotter', place: 'floor', w: 2, price: 15000, features: 'Planos y lonas' },
  // A counter section: placed on the floor, it holds one table machine on top.
  mueble: { name: 'Mueble', kind: 'counter', place: 'floor', price: 500, features: 'Más espacio' },
}

export const SELL_BACK = 0.5 // selling from the bodega pays half of what you paid
export const PRINT_PRICE = { bn: 3, color: 8 } // per page
export const PRINT_SECONDS_PER_PAGE = 0.4
export const SCAN_PRICE = 5 // per page
export const PLOT_PRICE = { plano: 80, lona: 150 } // each
export const bindPrice = (pages) => (pages <= 40 ? 40 : 60)
