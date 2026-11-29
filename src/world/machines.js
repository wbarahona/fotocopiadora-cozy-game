// The shop's machines: placed behind the counter (room objects) or stored in the bodega.
import { MACHINES, SELL_BACK } from '../data/machines.js'
import { machineSprite } from '../art/machines.js'

const DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]]

// isOccupied(x, y): a character is standing there. clerkTile(): where the clerk is.
export function createMachines({ room, shop, shopDef, isOccupied, clerkTile }) {
  let nextUid = 1
  const objects = new Map() // uid -> room object

  function addToRoom(entry) {
    const table = MACHINES[entry.type].place === 'table'
    objects.set(
      entry.uid,
      room.addObject({
        id: entry.type,
        machine: entry,
        x: entry.x,
        y: entry.y,
        solid: !table, // the counter under it is already solid
        interactable: true,
        use: table ? ['down'] : ['up', 'down', 'left', 'right'],
        dy: table ? -9 : 0, // sits on top of the counter
        getSprite: () => machineSprite(entry.type, entry.status),
      }),
    )
  }

  function removeFromRoom(entry) {
    room.removeObject(objects.get(entry.uid))
    objects.delete(entry.uid)
  }

  for (const { type, x, y } of shopDef.startMachines) {
    const entry = { uid: nextUid++, type, x, y, paid: 0, status: 'idle' }
    shop.machines.push(entry)
    addToRoom(entry)
  }

  const inArea = (x, y) => {
    const a = shopDef.backArea
    return x >= a.x0 && x <= a.x1 && y >= a.y0 && y <= a.y1
  }
  const isTable = (x, y) => shopDef.tableTiles.some((t) => t.x === x && t.y === y)

  // Would a floor machine at (x, y) still let the clerk get around? He must reach the
  // counter gap and at least one usable side of everything he can use.
  function keepsPaths(x, y) {
    const blocked = (bx, by) => (bx === x && by === y) || room.isSolid(bx, by)
    const start = clerkTile()
    const seen = new Set([`${start.x},${start.y}`])
    const queue = [start]
    while (queue.length) {
      const c = queue.shift()
      for (const [dx, dy] of DIRS) {
        const n = { x: c.x + dx, y: c.y + dy }
        const k = `${n.x},${n.y}`
        if (seen.has(k) || blocked(n.x, n.y) || !inArea(n.x, n.y) && n.y > shopDef.backArea.y1 + 1) continue
        seen.add(k)
        queue.push(n)
      }
    }
    const reach = (t) => seen.has(`${t.x},${t.y}`) && !(t.x === x && t.y === y)
    const gap = [{ x: 9, y: 5 }, { x: 10, y: 5 }]
    if (!gap.some(reach)) return false
    return room.objects
      .filter((o) => o.interactable && o.y <= shopDef.backArea.y1 + 1 && !(o.x === x && o.y === y))
      .every((o) => room.accessTiles({ ...o, use: o.use.includes('up') && o.y === shopDef.backArea.y1 + 1 ? ['up'] : o.use }).some(reach))
  }

  return {
    placed: () => shop.machines,
    ofKind: (kind) => shop.machines.filter((e) => MACHINES[e.type].kind === kind),
    entryOf: (object) => object?.machine ?? null,
    at: (x, y) => shop.machines.find((e) => e.x === x && e.y === y) ?? null,

    canPlace(type, x, y) {
      if (MACHINES[type].place === 'table') return isTable(x, y) && !shop.machines.some((e) => e.x === x && e.y === y)
      return inArea(x, y) && !room.isSolid(x, y) && !isOccupied(x, y) && keepsPaths(x, y)
    },

    // Buying puts it in the bodega.
    buy(type) {
      shop.bodega.push({ uid: nextUid++, type, paid: MACHINES[type].price })
    },
    // From the bodega onto the floor/counter.
    place(stored, x, y) {
      shop.bodega.splice(shop.bodega.indexOf(stored), 1)
      const entry = { ...stored, x, y, status: 'idle' }
      shop.machines.push(entry)
      addToRoom(entry)
      return entry
    },
    // Lift a placed machine (to move it or store it).
    pickUp(entry) {
      removeFromRoom(entry)
      shop.machines.splice(shop.machines.indexOf(entry), 1)
      return entry
    },
    // Put a lifted machine down (same or new spot).
    putDown(entry, x, y) {
      Object.assign(entry, { x, y })
      shop.machines.push(entry)
      addToRoom(entry)
    },
    store(entry) {
      shop.bodega.push({ uid: entry.uid, type: entry.type, paid: entry.paid })
    },
    sell(stored) {
      shop.bodega.splice(shop.bodega.indexOf(stored), 1)
      return Math.round(stored.paid * SELL_BACK)
    },
    sellValue: (stored) => Math.round(stored.paid * SELL_BACK),
  }
}
