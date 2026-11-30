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
    plantDays: 0, // days since the plant was watered (yellow at 2, brown at 4, dead at 7)
  }
}
