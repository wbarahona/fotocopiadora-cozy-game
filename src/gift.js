// Saves from before the Chinese line and the lower prices get, once: the Chinese machines for
// the kinds they don't have (placed where they fit, otherwise in the bodega), 3 kits, the
// difference for machines bought at the old prices, and a L300 gift card.
import { findPath } from './world/pathfinding.js'
import { MACHINES, provides } from './data/machines.js'

export const GIFT_MONEY = 300
export const GIFT_KITS = 3
const OLD_PRICES = {
  encuadernadora: 1200, computadora: 3500, impresora: 2500, escaner: 1500, 'copiadora-kanon': 3000, 'multi-epzon': 4500,
  'multi-kanon': 8500, 'copiadora-rikoh': 9000, empastadora: 6000, plotter: 15000, ciber: 2500,
}
const CHINESE = [['pc', 'compu-china'], ['printer', 'impresora-china'], ['scanner', 'escaner-chino'], ['binder', 'encuadernadora-china']]

// Changes the shop and returns what the card says: { money, lines }.
export function giveGift({ shop, machines, shopDef, room }) {
  const lines = []
  // Refund, and what they paid becomes the new price (so selling it back is fair too).
  let refund = 0
  for (const e of [...shop.machines, ...shop.bodega]) {
    if (e.paid !== OLD_PRICES[e.type]) continue
    refund += e.paid - MACHINES[e.type].price
    e.paid = MACHINES[e.type].price
  }

  // The first free tile where it fits and the clerk can use it: along the back wall first.
  const reachable = (x, y) => !room.isSolid(x, y + 1) && findPath(shopDef.start, [{ x, y: y + 1 }], (tx, ty) => room.isSolid(tx, ty)) !== null
  const spot = (type) => {
    const a = shopDef.backArea
    for (const y of [2, 3]) for (let x = a.x0; x <= a.x1; x++) if (machines.canPlace(type, x, y) && reachable(x, y)) return { x, y }
    return null
  }
  const give = (type) => {
    machines.buy(type)
    const entry = shop.bodega.at(-1)
    entry.paid = 0 // a present: it sells for nothing
    const at = spot(type)
    if (!at) return false
    machines.place(entry, at.x, at.y)
    return true
  }
  const owned = (kind) => [...shop.machines, ...shop.bodega].some((e) => provides(e.type, kind))
  const given = []
  let stored = false
  for (const [kind, type] of CHINESE) {
    if (owned(kind)) continue
    given.push(MACHINES[type].name)
    if (MACHINES[type].place === 'table' && !spot(type)) give('mueble') // more counter for it
    if (!give(type)) stored = true
  }
  shop.inventory.find((i) => i.id === 'kit').stock += GIFT_KITS
  shop.money += GIFT_MONEY + refund

  if (given.length) lines.push(`¡Llegó equipo chino! ${given.join(', ')}.`)
  lines.push(`También ${GIFT_KITS} kits de mantenimiento.`)
  if (refund) lines.push(`Bajaron los precios: le devolvemos L${refund}.`)
  if (stored) lines.push('Lo que no cupo está en la bodega.')
  return { money: GIFT_MONEY, lines }
}
