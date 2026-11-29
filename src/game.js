import { createRoom, TILE } from './world/room.js'
import { SHOP } from './world/shop.js'
import { createClerk } from './entities/clerk.js'
import { createMarker } from './entities/marker.js'
import { createCustomer } from './entities/customer.js'
import { createShopState } from './state.js'
import { createHud } from './ui/hud.js'
import { createClosedCard } from './ui/closedCard.js'
import { createCornerButton } from './ui/viewButton.js'
import { createStreet } from './street/street.js'
import { BAR_H } from './ui/hud.js'
import { createClock, LAST_CUSTOMER } from './world/clock.js'
import { sampleLighting, createLightMap, lightCone, rgb } from './world/lighting.js'
import { TUBE, WINDOW_GLASS } from './art/props.js'
import { createHelpCard } from './ui/helpCard.js'
import { createCopierGame } from './minigames/copier.js'
import { copyJobPrice } from './data/catalog.js'
import { createSupplyCard } from './ui/supplyCard.js'
import { createDeliveryMan, deliveryLook } from './entities/deliveryMan.js'
import { createMachines } from './world/machines.js'
import { createBodega } from './ui/bodega.js'
import { createPrintGame } from './minigames/printJob.js'
import { MACHINES, PRINT_PRICE, PRINT_SECONDS_PER_PAGE, SCAN_PRICE, PLOT_PRICE, bindPrice, WARN_AT, STRIKES_TO_BREAK, MIN_WEAR_TO_SERVICE, REPAIR_HOURS, MAINTENANCE_TASKS, repairCost } from './data/machines.js'
import { createScanGame } from './minigames/scanJob.js'
import { createBindGame } from './minigames/bindJob.js'
import { createPlotGame } from './minigames/plotJob.js'
import { createMaintenanceGame } from './minigames/maintenance.js'
import { createConfirm } from './ui/confirm.js'
import { tecnicoLook, withCarriedBox } from './entities/deliveryMan.js'
import { createCharacter } from './entities/character.js'
import { randomLine, CUSTOMER_THANKS, CLERK_THANKS, CLERK_OFFER, CLERK_SORRY, REJECTED, STILL_WAITING } from './data/dialogue.js'
import { drawSprite } from './engine/sprite.js'
import { caseClutter, CLUTTER_PER_CASE, BOX_STACK, WRENCH_ICON, OUT_OF_ORDER, TOOLBOX } from './art/items.js'
import { PALETTE } from './art/palette.js'
import { drawText as drawLabel } from './ui/draw.js'

const BACKGROUND = '#1a1420'
const NEXT_CUSTOMER_DELAY = 3
const CARD_BELOW_ROW = 7 // the card sits below this room row, so the characters stay visible
const TUBE_ALPHA = 0.5
const INDOOR_LIGHT = [222, 216, 200] // the shop's ceiling lights at night: one even, warm light
const DELIVERY_HOURS = 1 // game hours from ordering to the boxes arriving
const FULL_STOCK = 90 // total units that make the display cases look packed
const CHEAT_MONEY = 1000 // dev only: press F

// options.clock: { speed, startHour } (developer URL params, see devParams.js)
export function createGame(screen, input, options = {}) {
  const room = createRoom(SHOP)
  const shop = createShopState()
  const characters = []

  // Collision: walls, furniture and other characters. The door is walkable for customers.
  const world = {
    isBlocked: (x, y, self) =>
      (room.isSolid(x, y) && !(self?.canUseDoor && room.isDoor(x, y))) ||
      characters.some((c) => c !== self && c.occupies(x, y)),
  }

  const clerk = createClerk(SHOP.start, world)
  characters.push(clerk)
  const marker = createMarker()
  const clock = createClock(options.clock)
  const hud = createHud(screen, shop, clock)
  const closedCard = createClosedCard(screen)
  const lightMap = createLightMap(screen)
  const viewButton = createCornerButton(screen, 'left')
  const supplyButton = createCornerButton(screen, 'right')
  const supplyCard = createSupplyCard(screen, { shop, clock })
  // Street view: the shop pauses and the clock stops while you look around the block.
  const street = createStreet(screen, { clock, shopOpen: () => !clock.over })
  let view = 'shop' // 'shop' | 'street'
  let moneyAtOpen = shop.money
  const card = createHelpCard(screen)
  const confirm = createConfirm(screen)
  const counters = room.objects.filter((o) => o.id.startsWith('vitrina'))
  const machines = createMachines({
    room,
    shop,
    shopDef: SHOP,
    isOccupied: (x, y) => characters.some((c) => c.occupies(x, y)),
    clerkTile: () => clerk.tile,
  })
  const bodegaButton = createCornerButton(screen, 'center')
  const bodega = createBodega(screen, {
    shop,
    api: {
      machines,
      // Screen point → room tile (and its screen position), or null outside the room.
      toTile(x, y) {
        const cam = camera()
        const tx = Math.floor((x - cam.x) / TILE), ty = Math.floor((y - cam.y) / TILE)
        return room.inBounds(tx, ty) ? { tx, ty, sx: cam.x + tx * TILE, sy: cam.y + ty * TILE } : null
      },
      // Not while working or holding a finished job, nor a mueble with a machine on it.
      canLift: (entry) => entry.status === 'idle' && !machines.holdsSomething(entry),
      onSold(amount) {
        shop.money += amount
        if (amount) hud.gain(amount)
      },
    },
  })

  let time = 0
  let transaction = null // { customer, stage: 'offer' | 'sell' | 'copy' | 'print', copiesDone, sent, printed }
  let minigame = null
  let customerTimer = SHOP.firstCustomerDelay
  const timers = [] // { t, fn }
  const later = (t, fn) => timers.push({ t, fn })

  // Room centered on screen; extra space stays dark.
  const camera = () => ({
    x: Math.floor((screen.width - room.pixelWidth) / 2),
    y: Math.floor((screen.height - room.pixelHeight) / 2),
  })

  // ---- Customers ------------------------------------------------------------

  function spawnCustomer() {
    characters.push(
      createCustomer({ ...SHOP.entrance, world, room, counters, canDo, onReach: onInteract, onGiveUp, onGone: removeCustomer }),
    )
  }

  // Customer ran out of patience: drop any card that was open for them.
  function onGiveUp(customer) {
    if (transaction?.customer === customer) {
      transaction = null
      card.close()
    }
  }

  function removeCustomer(customer) {
    characters.splice(characters.indexOf(customer), 1)
    customerTimer = NEXT_CUSTOMER_DELAY
  }

  // ---- Transactions -----------------------------------------------------------

  // The clerk reached a customer across the counter.
  function onHelp(helper, customer) {
    if (!transaction) {
      transaction = { customer, stage: 'offer', copiesDone: false }
      card.open(customer, shop.inventory, whyNot)
      clerk.say(randomLine(CLERK_OFFER), 2)
    } else if (transaction.customer === customer && transaction.stage === 'copy') {
      if (transaction.copiesDone) finish(copyJobPrice(customer.request))
      else customer.say(randomLine(STILL_WAITING), 2)
    } else if (transaction.customer === customer && transaction.stage === 'print') {
      const { pages, color } = customer.request
      if (transaction.printed) finish(pages * PRINT_PRICE[color ? 'color' : 'bn'])
      else customer.say(randomLine(STILL_WAITING), 2)
    } else if (transaction.customer === customer && ['scan', 'bind', 'plot'].includes(transaction.stage)) {
      if (transaction.done) finish(servicePrice(customer.request))
      else customer.say(randomLine(STILL_WAITING), 2)
    }
  }

  function onCardAction(action) {
    const { customer } = transaction
    const want = customer.request
    if (action.type === 'accept') {
      customer.patiencePaused = true
      customer.setEmote(null)
      if (want.type === 'compra') {
        transaction.stage = 'sell'
        card.setMode('sell')
      } else if (want.type === 'impresion') {
        transaction.stage = 'print'
        card.setMode('copy', 'Vaya a la computadora.')
      } else if (want.type === 'escaneo') {
        transaction.stage = 'scan'
        card.setMode('copy', 'Vaya al escáner.')
      } else if (want.type === 'empastado') {
        transaction.stage = 'bind'
        card.setMode('copy', 'Vaya a la encuadernadora.')
      } else if (want.type === 'ploteo') {
        transaction.stage = 'plot'
        card.setMode('copy', 'Vaya a la computadora.')
      } else {
        transaction.stage = 'copy'
        card.setMode('copy', 'Vaya a la fotocopiadora.')
      }
    } else if (action.type === 'reject') {
      // Clerk apologizes for the reason, the customer answers and leaves.
      customer.state = 'served'
      customer.setEmote(null)
      card.close()
      clerk.say(randomLine(CLERK_SORRY[rejectReason(want)]), 2.2)
      later(1.4, () => customer.say(randomLine(REJECTED), 2.5))
      later(2.6, () => customer.leave())
      transaction = null
    } else if (action.type === 'sell') {
      action.item.stock -= want.qty
      finish(want.qty * action.item.price)
    }
  }

  // What the shop can do with the machines it has placed.
  const hasColorCopier = () => machines.working('copier').some((e) => MACHINES[e.type].color)
  const has = (kind) => machines.working(kind).length > 0 // broken machines don't count
  const hasPrinting = () => has('pc') && has('printer')
  // Services the shop can offer now (customers ask for those more often).
  const canDo = (type) =>
    ({ impresion: hasPrinting(), escaneo: has('scanner') && has('pc'), empastado: has('binder'), ploteo: has('plotter') && has('pc') })[type] ?? false

  const servicePrice = (want) =>
    want.type === 'escaneo' ? want.pages * SCAN_PRICE : want.type === 'empastado' ? bindPrice(want.pages) : want.qty * PLOT_PRICE[want.kind]

  // null if the shop can take the job, or why not (shown on the card).
  // The kind of machine a request needs, and whether every one of those is broken.
  const NEEDS = { copia: 'copier', impresion: 'printer', escaneo: 'scanner', empastado: 'binder', ploteo: 'plotter' }
  const allBroken = (want) => {
    const kind = NEEDS[want.type]
    return kind && machines.ofKind(kind).length > 0 && !has(kind)
  }

  function whyNot(want) {
    if (want.type === 'servicio') return 'Todavía no hago eso.'
    if (allBroken(want)) return 'La máquina está arruinada.'
    if (want.type === 'copia' && !machines.ofKind('copier').length) return 'No hay fotocopiadora en la tienda.'
    if (want.type === 'copia' && want.color && !hasColorCopier()) return 'Ocupa una copiadora a color.'
    if (want.type === 'impresion' && !hasPrinting()) return 'Ocupa computadora e impresora.'
    if (want.type === 'escaneo' && !canDo('escaneo')) return 'Ocupa escáner y computadora.'
    if (want.type === 'empastado' && !canDo('empastado')) return 'Ocupa una encuadernadora.'
    if (want.type === 'ploteo' && !canDo('ploteo')) return 'Ocupa plotter y computadora.'
    return null
  }

  function rejectReason(want) {
    if (want.type === 'servicio') return 'servicio'
    if (allBroken(want)) return 'arruinada'
    if (want.type === 'impresion' && !hasPrinting()) return 'sinImpresora'
    if (want.type === 'escaneo' && !canDo('escaneo')) return 'sinEscaner'
    if (want.type === 'empastado' && !canDo('empastado')) return 'sinEncuadernadora'
    if (want.type === 'ploteo' && !canDo('ploteo')) return 'sinPlotter'
    if (want.type === 'copia' && want.color && !hasColorCopier()) return 'sinColor'
    if (want.type !== 'compra') return 'otro'
    const item = shop.inventory.find((i) => i.id === want.item)
    if (!item) return 'noVende'
    if (item.stock === 0) return 'agotado'
    if (item.stock < want.qty) return 'insuficiente'
    return 'otro'
  }

  // Customer pays, both say thanks, customer leaves.
  function finish(amount) {
    const { customer } = transaction
    transaction = null
    customer.state = 'served'
    customer.setEmote(null)
    shop.money += amount
    hud.gain(amount)
    card.close()
    customer.say(randomLine(CUSTOMER_THANKS), 2)
    later(1, () => clerk.say(randomLine(CLERK_THANKS), 2))
    later(1.6, () => customer.leave())
  }

  function startCopying(model, entry) {
    const { qty, color, twoSided, doc } = transaction.customer.request
    minigame = createCopierGame(screen, {
      qty,
      color,
      twoSided,
      doc,
      model,
      worn: entry.wear >= WARN_AT, // streaky copies
      onDone: () => {
        minigame = null
        transaction.copiesDone = true
        card.setHint(`Entréguele las copias a ${transaction.customer.name}.`)
        useMachine(entry)
      },
    })
  }

  // PC minigame; then the printer prints by itself and the prints wait in its tray.
  function startPrinting() {
    const { pages, color, file } = transaction.customer.request
    minigame = createPrintGame(screen, {
      file,
      pages,
      color,
      onDone: () => {
        minigame = null
        transaction.sent = true
        const printer = machines.working('printer')[0]
        printer.status = 'printing'
        printer.timeLeft = pages * PRINT_SECONDS_PER_PAGE
        card.setHint('La impresora está imprimiendo...')
      },
    })
  }

  // Scanner and binder: their minigame, then the job is ready to hand over.
  function startMinigame(create, thing, entry) {
    minigame = create(screen, {
      pages: transaction.customer.request.pages,
      onDone: () => {
        minigame = null
        transaction.done = true
        card.setHint(`Entréguele ${thing} a ${transaction.customer.name}.`)
        useMachine(entry)
      },
    })
  }

  // Plotter: send the file from the PC, then load and run the plotter, roll the sheet up.
  function sendToPlotter() {
    const { kind, qty, file } = transaction.customer.request
    minigame = createPrintGame(screen, {
      file,
      pages: qty,
      color: kind === 'lona',
      device: 'Plotter',
      summary: kind === 'plano' ? `${qty} ${qty === 1 ? 'plano' : 'planos'}` : '1 lona',
      onDone: () => {
        minigame = null
        transaction.sent = true
        machines.working('plotter')[0].status = 'queued'
        card.setHint('Vaya al plotter.')
      },
    })
  }

  function startPlotting(plotter) {
    const { kind, qty } = transaction.customer.request
    minigame = createPlotGame(screen, {
      kind,
      qty,
      onDone: () => {
        minigame = null
        plotter.status = 'idle'
        transaction.done = true
        useMachine(plotter)
        card.setHint(`Entréguele ${kind === 'plano' ? 'los planos' : 'la lona'} a ${transaction.customer.name}.`)
      },
    })
  }

  function updatePrinters(dt) {
    for (const p of machines.ofKind('printer')) {
      if (p.status !== 'printing' || (p.timeLeft -= dt) > 0) continue
      p.status = 'ready'
      if (transaction?.stage === 'print') card.setHint('Recoja las hojas en la impresora.')
    }
  }

  function openNextDay() {
    closedCard.hide()
    clock.nextDay()
    moneyAtOpen = shop.money
    customerTimer = SHOP.firstCustomerDelay
  }

  // ---- World taps -------------------------------------------------------------

  // Interaction trigger: a character reached an object and is facing it.
  function onInteract(character, object) {
    console.info('[interact]', character === clerk ? 'clerk' : 'character', '→', object.id)
    if (character !== clerk) return
    if (object === boxes) return unpack()
    const entry = machines.entryOf(object)
    if (!entry) return
    if (entry.status === 'broken') return askRepair(entry)
    if (transaction && jobStep(entry)) return
    offerMaintenance(entry)
  }

  // The next step of the current job at this machine. Returns false if it's not part of the job.
  function jobStep(entry) {
    const model = MACHINES[entry.type]
    const want = transaction.customer.request
    if (model.kind === 'copier' && transaction.stage === 'copy' && !transaction.copiesDone) {
      if (want.color && !model.color) clerk.say('Esta no saca a color.', 2)
      else startCopying(model, entry)
    } else if (model.kind === 'pc' && transaction.stage === 'print' && !transaction.sent) startPrinting()
    else if (model.kind === 'pc' && transaction.stage === 'plot' && !transaction.sent) sendToPlotter()
    else if (model.kind === 'plotter' && transaction.stage === 'plot' && entry.status === 'queued') startPlotting(entry)
    else if (model.kind === 'scanner' && transaction.stage === 'scan' && !transaction.done && has('pc')) startMinigame(createScanGame, 'la memoria', entry)
    else if (model.kind === 'binder' && transaction.stage === 'bind' && !transaction.done) startMinigame(createBindGame, 'el trabajo', entry)
    else if (model.kind === 'printer' && transaction.stage === 'print' && entry.status === 'ready') {
      entry.status = 'idle'
      transaction.printed = true
      card.setHint(`Entréguele las hojas a ${transaction.customer.name}.`)
      useMachine(entry) // the job is over for the printer
    } else return false
    return true
  }

  // ---- Wear, maintenance, repairs --------------------------------------------
  const effects = [] // { kind: 'boom' | 'sparks', entry, t }

  // A job finished on this machine: it wears. Used while warning: a strike; enough strikes: it breaks.
  function useMachine(entry) {
    const rate = MACHINES[entry.type].wear
    if (!rate) return
    if (entry.wear >= WARN_AT) entry.strikes++
    entry.wear = Math.min(100, entry.wear + rate)
    if (entry.strikes >= STRIKES_TO_BREAK) {
      entry.status = 'broken'
      effects.push({ kind: 'boom', entry, t: 1.4 })
      later(0.4, () => clerk.say('¡Púchica, se arruinó la máquina!', 2.5))
    }
  }

  function offerMaintenance(entry) {
    const tasks = MAINTENANCE_TASKS[MACHINES[entry.type].kind]
    if (!tasks) return
    if (entry.wear < MIN_WEAR_TO_SERVICE) return clerk.say('Todavía está bien.', 1.6)
    const kit = shop.inventory.find((i) => i.id === 'kit')
    if (!kit.stock) return clerk.say('Ocupo un kit de mantenimiento.', 2.2)
    kit.stock--
    minigame = createMaintenanceGame(screen, {
      tasks,
      name: MACHINES[entry.type].name,
      onDone: () => {
        minigame = null
        entry.wear = 0
        entry.strikes = 0
        clerk.say('¡Quedó como nueva!', 2)
      },
    })
  }

  // Broken: call the técnico (paid now, one call per machine, one técnico at a time).
  function askRepair(entry) {
    if (shop.repair) return clerk.say(shop.repair.uid === entry.uid ? 'Ya viene el técnico.' : 'El técnico ya viene por otra.', 2)
    const cost = repairCost(entry.type)
    confirm.show(MACHINES[entry.type].name, `¿Llamar al técnico? L${cost}`, () => {
      if (shop.money < cost) return clerk.say('No me alcanza para el técnico.', 2)
      shop.money -= cost
      hud.spend(cost)
      shop.repair = { uid: entry.uid, hoursLeft: REPAIR_HOURS, state: 'onTheWay' }
      clerk.say('Ya llamé al técnico.', 2)
    })
  }

  function updateRepair(dt) {
    const r = shop.repair
    if (!r || clock.over) return
    if (r.state === 'onTheWay') {
      r.hoursLeft -= (dt * clock.speed) / 60 // keeps counting in street view, like deliveries
      if (r.hoursLeft > 0) return
      if (view === 'street') {
        r.state = 'onStreet'
        street.deliver(tecnicoLook(), () => (r.state = 'entering'), TOOLBOX)
      } else tecnicoInShop()
    }
    if (r.state === 'entering' && view === 'shop') tecnicoInShop()
  }

  // The técnico walks to the machine, works a moment with sparks, fixes it and leaves.
  function tecnicoInShop() {
    const r = shop.repair
    r.state = 'inShop'
    const entry = shop.machines.find((e) => e.uid === r.uid)
    const obj = machines.objectOf(entry)
    const tech = withCarriedBox(createCharacter({ look: tecnicoLook(), ...SHOP.entrance, facing: 'up', world }), TOOLBOX)
    tech.canUseDoor = true
    characters.push(tech)
    tech.goTo(room.accessTiles(obj), () => {
      tech.carrying = false
      tech.say('A ver, ¿qué tiene la máquina?', 2)
      effects.push({ kind: 'sparks', entry, t: 3 })
      later(3, () => {
        entry.status = 'idle'
        entry.wear = 0
        entry.strikes = 0
        tech.carrying = true
        tech.say('¡Listo, ya quedó!', 2.5)
        later(1.2, () => clerk.say('¡Muchas gracias!', 2))
        later(1.8, () => tech.goTo([SHOP.entrance], () => characters.splice(characters.indexOf(tech), 1)))
        shop.repair = null
      })
    })
  }

  // Wrench and smoke on worn machines, a sign on broken ones, the boom and the técnico's sparks.
  function drawMachineStatus(ctx, cam) {
    for (const entry of shop.machines) {
      const obj = machines.objectOf(entry)
      if (!obj || !MACHINES[entry.type].wear) continue
      const { x, y } = room.objectPixel(obj, cam)
      const w = 16 * (MACHINES[entry.type].w ?? 1)
      const smoke = (n) => {
        ctx.fillStyle = PALETTE.g
        for (let i = 0; i < n; i++) {
          const k = (time * 0.8 + i / n) % 1
          ctx.globalAlpha = 0.7 * (1 - k)
          ctx.fillRect(Math.round(x + w / 2 - 2 + Math.sin(k * 6 + i) * 3), Math.round(y - 2 - k * 12), 3, 3)
        }
        ctx.globalAlpha = 1
      }
      if (entry.status === 'broken') {
        smoke(3)
        drawSprite(ctx, OUT_OF_ORDER, x + Math.floor((w - 12) / 2), y + 4)
      } else if (entry.wear >= WARN_AT) {
        // Wrench on a yellow badge that bobs, so a worn machine is easy to spot.
        smoke(2)
        const bx = x + w - 7, by = y - 8 - (Math.floor(time * 2) % 2)
        ctx.fillStyle = PALETTE.k
        ctx.fillRect(bx - 1, by - 1, 11, 11)
        ctx.fillStyle = PALETTE.y
        ctx.fillRect(bx, by, 9, 9)
        drawSprite(ctx, WRENCH_ICON, bx + 1, by + 1)
      }
    }
    for (const f of effects) {
      const obj = machines.objectOf(f.entry)
      if (!obj) continue
      const { x, y } = room.objectPixel(obj, cam)
      const w = 16 * (MACHINES[f.entry.type].w ?? 1)
      if (f.kind === 'boom') {
        if (f.t > 1.1) {
          ctx.fillStyle = PALETTE.t
          ctx.fillRect(x - 6, y - 6, w + 12, 30)
        }
        drawLabel(ctx, '¡PUM!', x + w / 2 - 12, y - 14 - Math.round((1.4 - f.t) * 8), 'r', { bold: true })
      } else if (f.kind === 'sparks') {
        ctx.fillStyle = PALETTE.y
        for (let i = 0; i < 4; i++) if (Math.floor(time * 12 + i * 3) % 3 === 0) ctx.fillRect(x + ((i * 5 + Math.floor(time * 20)) % w), y + 6 + ((i * 7) % 12), 2, 2)
      }
    }
  }

  function helpCustomer(customer) {
    if (transaction && transaction.customer !== customer) return
    customer.stopTalking()
    const { x, y } = customer.tile
    marker.show(x, y)
    // Clerk side of the display cases, closest to the customer first.
    const spots = counters
      .flatMap((c) => room.accessTiles({ ...c, use: ['up'] }))
      .filter((t) => !world.isBlocked(t.x, t.y, clerk))
      .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))
    if (spots.length) clerk.goTo([spots[0]], () => onHelp(clerk, customer))
  }

  // Waiting customer under a tap (room pixels); the one in front wins.
  function customerAt(wx, wy) {
    return characters
      .filter((c) => c.waiting && c.hitTest(wx, wy))
      .sort((a, b) => b.pixel().py - a.pixel().py)[0]
  }

  function handleWorldTap(wx, wy) {
    const customer = customerAt(wx, wy)
    if (customer) return helpCustomer(customer)
    const tx = Math.floor(wx / TILE)
    const ty = Math.floor(wy / TILE)
    if (!room.inBounds(tx, ty)) return
    marker.show(tx, ty)
    const object = room.objectAt(tx, ty)
    if (object?.interactable) {
      // Walk to the nearest side it can be used from, then face it and interact.
      clerk.goTo(room.accessTiles(object), () => onInteract(clerk, object))
    } else {
      // Free tile, wall or decoration: go there, or as close as possible.
      clerk.walkTo(tx, ty)
    }
  }

  // The view button shows unless you're in the middle of serving someone.
  const canSwitchView = () => !minigame && !card.visible && !supplyCard.visible && !bodega.visible && !confirm.visible

  function handlePointer(e) {
    // Dev cheat: F adds money (only in `npm run dev`, never in a build).
    if (e.type === 'key') {
      if (e.key === 'f' && import.meta.env.DEV) {
        shop.money += CHEAT_MONEY
        hud.gain(CHEAT_MONEY)
      }
      return
    }
    if (minigame) return minigame.pointer(e)
    if (confirm.visible) {
      if (e.type === 'down') confirm.tap(e.x, e.y)
      return
    }
    if (e.type === 'down' && canSwitchView() && viewButton.hit(e.x, e.y)) {
      view = view === 'shop' ? 'street' : 'shop'
      return
    }
    if (bodega.visible) return bodega.pointer(e)
    if (supplyCard.visible) {
      if (e.type !== 'down') return
      const result = supplyCard.tap(e.x, e.y)
      if (result?.type === 'order') placeOrder(result)
      if (result?.type === 'buyMachine') buyMachine(result.machine)
      return
    }
    if (e.type === 'down' && view === 'shop' && canSwitchView() && bodegaButton.hit(e.x, e.y)) {
      bodega.open()
      return
    }
    if (e.type === 'down' && view === 'shop' && canSwitchView() && supplyButton.hit(e.x, e.y)) {
      supplyCard.open()
      return
    }
    if (view === 'street') return street.pointer(e)
    if (e.type !== 'down') return
    const closed = closedCard.tap(e.x, e.y)
    if (closed === 'next') return openNextDay()
    if (closed) return
    const result = card.tap(e.x, e.y)
    if (result && result !== 'consumed') return onCardAction(result)
    if (result === 'consumed' || card.modal) return
    const cam = camera()
    handleWorldTap(e.x - cam.x, e.y - cam.y)
  }

  // Display cases show a jumble of goods: the more total stock, the more crammed they look.
  function drawCaseGoods(ctx, o, x, y) {
    const index = counters.indexOf(o)
    if (index < 0) return
    const total = shop.inventory.reduce((sum, item) => sum + (item.id === 'kit' ? 0 : item.stock), 0)
    const count = Math.round(Math.min(1, total / FULL_STOCK) * CLUTTER_PER_CASE) - (index % 2)
    for (const [sprite, dx, dy] of caseClutter(index, Math.max(0, count))) drawSprite(ctx, sprite, x + dx, y + dy)
  }

  // ---- Supplies ---------------------------------------------------------------
  let boxes = null // the delivered boxes, waiting by the door

  // Machines go to the bodega; the player places them.
  function buyMachine(type) {
    shop.money -= MACHINES[type].price
    hud.spend(MACHINES[type].price)
    machines.buy(type)
  }

  function placeOrder(order) {
    shop.money -= order.cost
    hud.spend(order.cost)
    shop.delivery = { supplier: order.supplier, items: order.items, hoursLeft: DELIVERY_HOURS, state: 'onTheWay' }
    supplyCard.clearCart()
    supplyCard.close()
    clerk.say('¡Listo, ya hice el pedido!', 2)
  }

  // The delivery man walks into the shop with the boxes.
  function deliverInShop() {
    const d = shop.delivery
    d.state = 'inShop'
    const drop = SHOP.deliveryDrops.find((p) => !world.isBlocked(p.box.x, p.box.y) && !world.isBlocked(p.stand.x, p.stand.y)) ?? SHOP.deliveryDrops[0]
    const man = createDeliveryMan({
      supplier: d.supplier,
      world,
      start: SHOP.entrance,
      drop,
      later,
      say: (c, text) => c.say(text, 3),
      onDrop: (tile) => {
        boxes = room.addObject({ id: 'cajas', sprite: BOX_STACK, ...tile, interactable: true, use: ['up', 'down', 'left', 'right'] })
        d.state = 'dropped'
        later(1.4, () => clerk.say('¡Gracias!', 2))
      },
      onGone: () => characters.splice(characters.indexOf(man), 1),
    })
    characters.push(man)
  }

  // Tap the boxes: the clerk unpacks and everything goes to the shelves and the cases.
  function unpack() {
    const d = shop.delivery
    for (const [id, qty] of Object.entries(d.items)) shop.inventory.find((i) => i.id === id).stock += qty
    room.removeObject(boxes)
    boxes = null
    shop.delivery = null
    clerk.say('¡A acomodar todo!', 2)
  }

  function updateDelivery(dt) {
    const d = shop.delivery
    if (!d || clock.over) return
    if (d.state === 'onTheWay') {
      d.hoursLeft -= (dt * clock.speed) / 60 // keeps counting in street view too
      if (d.hoursLeft > 0) return
      if (view === 'street') {
        d.state = 'onStreet'
        street.deliver(deliveryLook(d.supplier), () => (d.state = 'entering'))
      } else deliverInShop()
    }
    // He went in while you watched the street: he's inside when you come back.
    if (d.state === 'entering' && view === 'shop') deliverInShop()
  }

  // ---- Loop -------------------------------------------------------------------

  function update(dt) {
    time += dt
    for (const e of input.consumeEvents()) handlePointer(e)
    hud.update(dt)
    supplyCard.update(dt)
    bodega.update(dt)
    // Ordering supplies or arranging the bodega stops time: clock, customers and deliveries wait.
    if (supplyCard.visible || bodega.visible) return
    updateDelivery(dt)
    updateRepair(dt)
    if (view === 'street') {
      street.update(dt) // shop and clock are paused
      return
    }

    clock.update(dt)
    if (customerTimer !== null && (customerTimer -= dt) <= 0) {
      customerTimer = null
      if (clock.hours < LAST_CUSTOMER) spawnCustomer()
    }
    // Closing time: once the last customer is gone, show the day's summary.
    if (clock.over && !closedCard.visible && !transaction && characters.length === 1) {
      closedCard.show(clock.day, shop.money - moneyAtOpen)
    }
    for (let i = timers.length - 1; i >= 0; i--) {
      if ((timers[i].t -= dt) <= 0) timers.splice(i, 1)[0].fn()
    }

    updatePrinters(dt)
    for (let i = effects.length - 1; i >= 0; i--) if ((effects[i].t -= dt) <= 0) effects.splice(i, 1)
    for (const c of [...characters]) c.update(dt)
    marker.update(dt)
    if (marker.tile && !clerk.busy) marker.hide()
    card.update(dt)
    minigame?.update(dt)
  }

  // Sky behind the window glass, by time of day (stars at night).
  function drawSky(ctx, cam, light) {
    const win = SHOP.decals.find((d) => d.window)
    const gx = cam.x + win.x + WINDOW_GLASS.dx, gy = cam.y + win.y + WINDOW_GLASS.dy
    const { w, h, treesFrom } = WINDOW_GLASS
    for (let r = 0; r < treesFrom; r++) {
      const t = r / (treesFrom - 1)
      ctx.fillStyle = rgb(light.skyTop.map((v, i) => Math.round(v + (light.skyBottom[i] - v) * t)))
      ctx.fillRect(gx, gy + r, w, 1)
    }
    if (light.stars > 0.5) {
      ctx.fillStyle = '#fffaf0'
      for (const [sx, sy] of [[3, 2], [9, 5], [15, 1], [21, 4], [25, 8], [12, 9], [5, 8]]) ctx.fillRect(gx + sx, gy + sy, 1, 1)
    }
    ctx.fillStyle = rgb(light.trees)
    ctx.fillRect(gx, gy + treesFrom, w, h - treesFrom)
    ctx.fillStyle = rgb(light.trees.map((v) => Math.round(v * 0.75)))
    for (let x = 0; x < w; x += 4) ctx.fillRect(gx + x, gy + treesFrom - 1 - ((x / 4) % 2), 3, 2)
  }

  // Light map: ambient + daylight from the door and window; at night the ceiling lights
  // light the whole shop evenly (the door and front windows still show the night outside).
  function drawLights(lctx, cam, light) {
    const L = SHOP.lights
    const win = SHOP.decals.find((d) => d.window)
    const at = (l) => ({ ...l, cx: cam.x + l.cx, cy: cam.y + l.cy })
    // Light stays inside the room (walls included).
    const bounds = { x0: cam.x, y0: cam.y, x1: cam.x + room.pixelWidth, y1: cam.y + room.pixelHeight }
    if (light.lampsOn) {
      lctx.fillStyle = rgb(INDOOR_LIGHT)
      lctx.fillRect(cam.x, cam.y, room.pixelWidth, room.pixelHeight)
      lctx.fillStyle = rgb(light.ambient)
      for (const o of L.outside) lctx.fillRect(cam.x + o.x, cam.y + o.y, o.w, o.h)
    }
    if (light.sunPower > 0) {
      lightCone(lctx, at(L.door), light.sun, light.sunPower, bounds)
      for (const w of L.frontWindows) lightCone(lctx, at(w), light.sun, light.sunPower * 0.7, bounds)
      lightCone(lctx, at(L.window), light.sun, light.sunPower * 0.6, bounds)
    }
    // Emissive: the sky keeps its own colors; lit tubes stay bright.
    lctx.fillStyle = '#ffffff'
    lctx.fillRect(cam.x + win.x + WINDOW_GLASS.dx, cam.y + win.y + WINDOW_GLASS.dy, WINDOW_GLASS.w, WINDOW_GLASS.h)
    if (light.lampsOn) for (const t of L.tubes) lctx.fillRect(cam.x + t.x - 11, cam.y + t.y - 2, 22, 5)
  }

  function render() {
    const { ctx, width, height } = screen
    if (minigame) return minigame.draw(ctx)
    if (view === 'street') {
      street.draw(ctx, { topMin: BAR_H + 1 })
      hud.draw(ctx)
      viewButton.draw(ctx, 'Tienda')
      supplyButton.hide()
      bodegaButton.hide()
      return
    }
    const cam = camera()
    const light = sampleLighting(clock.hours)

    ctx.fillStyle = BACKGROUND
    ctx.fillRect(0, 0, width, height)

    room.drawBase(ctx, cam, (c) => drawSky(c, cam, light))

    // Y-sort furniture and characters (by the bottom of their tile) so they overlap correctly.
    const drawables = room.objects.map((o) => ({ y: room.sortY(o), draw: () => room.drawObject(ctx, o, cam, drawCaseGoods) }))
    for (const c of characters) drawables.push({ y: c.pixel().py + TILE, draw: () => c.draw(ctx, cam) })
    drawables.sort((a, b) => a.y - b.y)
    for (const d of drawables) d.draw()

    room.drawCeiling(ctx, cam, time)
    // Ceiling tubes are see-through, like the fan.
    ctx.globalAlpha = TUBE_ALPHA
    for (const t of SHOP.lights.tubes) drawSprite(ctx, light.lampsOn ? TUBE.on : TUBE.off, cam.x + t.x - 11, cam.y + t.y - 2)
    ctx.globalAlpha = 1

    // Lighting covers the world only; UI below stays readable.
    lightMap.apply(ctx, light.ambient, (lctx) => drawLights(lctx, cam, light))

    drawMachineStatus(ctx, cam)
    marker.draw(ctx, cam)
    for (const c of characters) c.drawBubble(ctx, cam, width)
    card.draw(ctx, cam.y + CARD_BELOW_ROW * TILE + 6)
    hud.draw(ctx)
    supplyCard.draw(ctx)
    bodega.draw(ctx)
    closedCard.draw(ctx)
    confirm.draw(ctx)
    if (canSwitchView()) {
      viewButton.draw(ctx, 'Calle')
      bodegaButton.draw(ctx, 'Bodega', 'O')
      supplyButton.draw(ctx, 'Surtir', 'v')
    } else {
      viewButton.hide()
      bodegaButton.hide()
      supplyButton.hide()
    }
  }

  // Read-only peek at the game state (for dev tools and tests).
  const inspect = () => ({ shop, characters, clerk, transaction, card, minigame, clock, closedCard, street, view, supplyCard, bodega, machines, confirm, boxes: () => boxes, camera: camera() })

  return { update, render, inspect }
}
