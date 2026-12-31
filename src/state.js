// The shop's money and stock for this session.
import { INVENTORY, STARTING_MONEY } from './data/catalog.js'

export function createShopState() {
  return {
    money: STARTING_MONEY,
    inventory: INVENTORY.map((item) => ({ ...item })),
    delivery: null, // pending order: { supplier, items: { id: qty }, hoursLeft, state }
    machines: [], // placed: { uid, type, x, y, paid, status }
    bodega: [], // stored: { uid, type, paid, wear, strikes }
    repair: null, // técnico on the way: { uid, hoursLeft, state }
    dirt: {}, // dirty floor tiles: { 'x,y': level 1-3 }
    mud: {}, // which of them are muddy footprints (rainy days): { 'x,y': variant }
    signOut: false, // the sidewalk sign is out (brought in at closing)
    phones: {}, // recargas: { tigro | clarito: { saldo } } for each carrier's phone bought
  }
}
