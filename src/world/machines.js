// The shop's machines: placed behind the counter (room objects) or stored in the bodega.
import { MACHINES, SELL_BACK, isDecor, isSeated, provides } from '../data/machines.js'
import { fullPaper } from '../data/paper.js'
import { fullInk, starterInk } from '../data/ink.js'
import { MAX_CONSOLAS } from '../data/consolas.js'
import { MAX_COMPUS, chairOf, compuFacing } from '../data/ciber.js'
import { CHAIR } from '../art/ciber.js'
import { machineSprite } from '../art/machines.js'

const DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]]

// isOccupied(x, y): a character is standing there. clerkTile(): where the clerk is.
export function createMachines({ room, shop, shopDef, isOccupied, clerkTile }) {
  let nextUid = 1
  const objects = new Map() // uid -> room object
  const chairs = new Map() // uid -> a compu's chair (the tile below its desk)

  const widthOf = (type) => MACHINES[type].w ?? 1
  const isTableMachine = (e) => MACHINES[e.type].place === 'table'

  // Whatever is put on a stain sweeps it away (nobody could reach it under there). This runs
  // for a loaded save's machines too.
  function sweepUnder(entry) {
    const tiles = Array.from({ length: widthOf(entry.type) }, (_, i) => ({ x: entry.x + i, y: entry.y }))
    if (isSeated(entry.type)) tiles.push(chairOf(entry))
    for (const t of tiles) delete shop.dirt[`${t.x},${t.y}`]
  }

  function addToRoom(entry) {
    sweepUnder(entry)
    if (isSeated(entry.type)) {
      // A console station is tapped to set its timer dial (a ciber compu is run from the PC).
      const tappable = MACHINES[entry.type].kind === 'consola' ? { interactable: true, use: ['up', 'down', 'left', 'right'] } : {}
      objects.set(entry.uid, room.addObject({ id: entry.type, machine: entry, x: entry.x, y: entry.y, ...tappable, getSprite: () => machineSprite(entry.type, 'idle', entry) }))
      chairs.set(entry.uid, room.addObject({ id: 'silla', sprite: CHAIR[compuFacing(entry)], ...chairOf(entry) }))
      return
    }
    if (isDecor(entry.type)) {
      const m = MACHINES[entry.type]
      objects.set(
        entry.uid,
        room.addObject({
          id: entry.type,
          machine: entry,
          x: entry.x,
          y: entry.y,
          w: widthOf(entry.type),
          interactable: Boolean(m.use),
          use: m.use ?? [],
          getSprite: () => machineSprite(entry.type, 'idle', entry),
        }),
      )
      return
    }
    const table = isTableMachine(entry)
    objects.set(
      entry.uid,
      room.addObject({
        id: entry.type,
        machine: entry,
        x: entry.x,
        y: entry.y,
        w: widthOf(entry.type),
        solid: !table, // the counter under it is already solid
        interactable: MACHINES[entry.type].kind !== 'counter',
        use: table ? ['down'] : ['up', 'down', 'left', 'right'],
        // Table machines sit on top of the counter; cheap ones rattle while they work.
        get dy() {
          const working = MACHINES[entry.type].rattle && (entry.status === 'working' || entry.status === 'printing' || entry.testRun)
          return (table ? -9 : 0) - (working ? Math.floor((globalThis.performance?.now?.() ?? 0) / 70) % 2 : 0)
        },
        getSprite: () => machineSprite(entry.type, entry.status),
      }),
    )
  }

  function removeFromRoom(entry) {
    room.removeObject(objects.get(entry.uid))
    objects.delete(entry.uid)
    if (chairs.has(entry.uid)) room.removeObject(chairs.get(entry.uid))
    chairs.delete(entry.uid)
  }

  // A loaded save already lists its machines; a new game starts with the shop's default ones.
  if (shop.machines.length) {
    for (const entry of shop.machines) addToRoom(entry)
    nextUid = Math.max(0, ...shop.machines.map((e) => e.uid), ...shop.bodega.map((e) => e.uid)) + 1
  } else {
    for (const { type, x, y } of shopDef.startMachines) {
      const entry = { uid: nextUid++, type, x, y, paid: 0, status: 'idle', wear: 0, strikes: 0, paper: fullPaper(MACHINES[type]), ink: fullInk(MACHINES[type]) } // the shop's machines come loaded
      shop.machines.push(entry)
      addToRoom(entry)
    }
  }

  // Decorations: any floor tile inside the shop except the doorway and mat, the customers'
  // spots at the display cases and the register, and the counter row.
  const SHOP_INSIDE = { x0: 1, y0: 2, x1: 10, y1: 12 }
  const decorSpot = (x, y) =>
    x >= SHOP_INSIDE.x0 && x <= SHOP_INSIDE.x1 && y >= SHOP_INSIDE.y0 && y <= SHOP_INSIDE.y1 && y !== 5 && y !== 6 && !(y === 12 && x >= 4 && x <= 6)
  // Customers must still get from the door to every display-case spot and the register, and
  // the clerk around the counter gap; everything usable in the customer area keeps a free side.
  // newSeat: the chair of a compu being placed. Every chair keeps a reachable side.
  function keepsCustomerPaths(tiles, newSeat = null) {
    const taken = (bx, by) => tiles.some((t) => t.x === bx && t.y === by)
    const blocked = (bx, by) => taken(bx, by) || room.isSolid(bx, by)
    const start = shopDef.entrance
    const seen = new Set([`${start.x},${start.y - 1}`])
    const queue = [{ x: start.x, y: start.y - 1 }]
    while (queue.length) {
      const c = queue.shift()
      for (const [dx, dy] of DIRS) {
        const n = { x: c.x + dx, y: c.y + dy }
        const k = `${n.x},${n.y}`
        if (seen.has(k) || n.y < 6 || n.y > 12 || blocked(n.x, n.y)) continue
        seen.add(k)
        queue.push(n)
      }
    }
    const reach = (t) => seen.has(`${t.x},${t.y}`)
    const needed = [1, 2, 3, 4, 5, 6, 7, 8].map((x) => ({ x, y: 6 }))
    if (!needed.every(reach) || ![{ x: 9, y: 6 }, { x: 10, y: 6 }].some(reach)) return false
    const seats = shop.machines.filter((e) => isSeated(e.type)).map(chairOf)
    if (newSeat) seats.push(newSeat)
    if (!seats.every((s) => DIRS.some(([dx, dy]) => seen.has(`${s.x + dx},${s.y + dy}`)))) return false
    // (a console station is used from its seat, already checked above: stations can stand side by side)
    return room.objects.filter((o) => o.interactable && o.y >= 6 && !(o.machine && isSeated(o.machine.type)) && !tiles.some((t) => t.x === o.x && t.y === o.y)).every((o) => room.accessTiles(o).some(reach))
  }

  const inArea = (x, y) => {
    const a = shopDef.backArea
    return x >= a.x0 && x <= a.x1 && y >= a.y0 && y <= a.y1
  }
  // Counter tiles that can hold a table machine: the back counter and placed muebles.
  const isTable = (x, y) =>
    shopDef.tableTiles.some((t) => t.x === x && t.y === y) ||
    shop.machines.some((e) => MACHINES[e.type].kind === 'counter' && e.x === x && e.y === y)
  const tableItemAt = (x, y) => shop.machines.find((e) => isTableMachine(e) && e.x === x && e.y === y) ?? null

  // Would a floor machine on these tiles still let the clerk get around? From the counter gap
  // (not from wherever he is: out in the customer area the search found nothing and every
  // spot was red) he must reach at least one usable side of everything he can use, and
  // himself if he's behind the counter (not walled in).
  function keepsPaths(tiles) {
    const taken = (bx, by) => tiles.some((t) => t.x === bx && t.y === by)
    const blocked = (bx, by) => taken(bx, by) || room.isSolid(bx, by)
    const gap = [{ x: 9, y: 5 }, { x: 10, y: 5 }]
    const queue = gap.filter((t) => !blocked(t.x, t.y))
    if (!queue.length) return false
    const seen = new Set(queue.map((t) => `${t.x},${t.y}`))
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
    const reach = (t) => seen.has(`${t.x},${t.y}`) && !taken(t.x, t.y)
    const clerk = clerkTile()
    if (inArea(clerk.x, clerk.y) && !reach(clerk)) return false
    return room.objects
      .filter((o) => o.interactable && o.y <= shopDef.backArea.y1 + 1)
      .every((o) => room.accessTiles({ ...o, use: o.use.includes('up') && o.y === shopDef.backArea.y1 + 1 ? ['up'] : o.use }).some(reach))
  }

  return {
    placed: () => shop.machines,
    sweepUnder,
    ofKind: (kind) => shop.machines.filter((e) => provides(e.type, kind)),
    entryOf: (object) => object?.machine ?? null,
    objectOf: (entry) => objects.get(entry.uid),
    // Placed machines of a kind that work (not broken).
    working: (kind) => shop.machines.filter((e) => provides(e.type, kind) && e.status !== 'broken'),
    // The machine on a tile: a table machine first (it's on top), then floor ones (wide ones too).
    at: (x, y) => tableItemAt(x, y) ?? shop.machines.find((e) => (e.y === y && x >= e.x && x < e.x + widthOf(e.type)) || (isSeated(e.type) && chairOf(e).x === x && chairOf(e).y === y)) ?? null,
    // A mueble with a machine on it can't be lifted.
    holdsSomething: (entry) => MACHINES[entry.type].kind === 'counter' && tableItemAt(entry.x, entry.y) !== null,
    width: widthOf,

    canPlace(type, x, y) {
      if (MACHINES[type].place === 'table') return isTable(x, y) && !tableItemAt(x, y)
      const tiles = Array.from({ length: widthOf(type) }, (_, i) => ({ x: x + i, y }))
      if (MACHINES[type].place === 'ciber') {
        // Desk (or a console's TV stand) and its seat, in the customer area; each kind has its limit.
        const spots = [{ x, y }, chairOf({ x, y })]
        const kind = MACHINES[type].kind
        const count = shop.machines.filter((e) => MACHINES[e.type].kind === kind).length
        return spots.every((t) => t.y >= 7) && count < (kind === 'consola' ? MAX_CONSOLAS : MAX_COMPUS) && spots.every((t) => decorSpot(t.x, t.y) && !room.isSolid(t.x, t.y) && !isOccupied(t.x, t.y)) && keepsPaths(spots) && keepsCustomerPaths(spots, spots[1])
      }
      if (MACHINES[type].place === 'decor')
        return tiles.every((t) => decorSpot(t.x, t.y) && !room.isSolid(t.x, t.y) && !isOccupied(t.x, t.y)) && keepsPaths(tiles) && keepsCustomerPaths(tiles)
      return tiles.every((t) => inArea(t.x, t.y) && !room.isSolid(t.x, t.y) && !isOccupied(t.x, t.y)) && keepsPaths(tiles)
    },

    // Buying puts it in the bodega.
    buy(type) {
      shop.bodega.push({ uid: nextUid++, type, paid: MACHINES[type].price, wear: 0, strikes: 0, paper: {}, ink: starterInk(MACHINES[type]) }) // bought ones: empty trays, starter ink
    },
    // From the bodega onto the floor/counter.
    place(stored, x, y) {
      shop.bodega.splice(shop.bodega.indexOf(stored), 1)
      const entry = { wear: 0, strikes: 0, ...stored, x, y, status: 'idle' }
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
      shop.bodega.push({ uid: entry.uid, type: entry.type, paid: entry.paid, wear: entry.wear, strikes: entry.strikes, days: entry.days, paper: entry.paper, ink: entry.ink }) // wear, paper, ink (and a plant's days) stay with it
    },
    sell(stored) {
      const value = this.sellValue(stored)
      shop.bodega.splice(shop.bodega.indexOf(stored), 1)
      return value
    },
    // A dead plant is worth nothing (it just gets thrown away).
    // The Chinese line the shop started with (paid nothing) still fetches a little (scrap).
    sellValue: (stored) => (stored.type === 'planta' && (stored.days ?? 0) >= 7 ? 0 : stored.paid ? Math.round(stored.paid * SELL_BACK) : MACHINES[stored.type].scrap ?? 0),
  }
}
