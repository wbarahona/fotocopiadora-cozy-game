import { createRoom, TILE } from './world/room.js'
import { SHOP } from './world/shop.js'
import { createClerk } from './entities/clerk.js'
import { createMarker } from './entities/marker.js'
import { createCustomer } from './entities/customer.js'
import { createShopState } from './state.js'
import { createHud } from './ui/hud.js'
import { createClosedCard } from './ui/closedCard.js'
import { createCornerButton } from './ui/viewButton.js'
import { drawText, textWidth } from './ui/draw.js'
import { createStreet } from './street/street.js'
import { BAR_H } from './ui/hud.js'
import { createClock, LAST_CUSTOMER } from './world/clock.js'
import { sampleLighting, createLightMap, lightCone, rgb } from './world/lighting.js'
import { TUBE, WINDOW_GLASS } from './art/props.js'
import { createHelpCard } from './ui/helpCard.js'
import { createCopierGame } from './minigames/copier.js'
import { copyJobPrice } from './data/catalog.js'
import { randomLine, CUSTOMER_THANKS, CLERK_THANKS, CLERK_OFFER, CLERK_SORRY, REJECTED, STILL_WAITING } from './data/dialogue.js'
import { drawSprite } from './engine/sprite.js'
import { MINIS } from './art/items.js'
import { DISPLAY_SLOTS } from './art/props.js'

const BACKGROUND = '#1a1420'
const NEXT_CUSTOMER_DELAY = 5
const CARD_BELOW_ROW = 7 // the card sits below this room row, so the characters stay visible
const TUBE_ALPHA = 0.5
const INDOOR_LIGHT = [222, 216, 200] // the shop's ceiling lights at night: one even, warm light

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
  const supplyButton = createCornerButton(screen, 'right') // re-supply: mechanic coming next
  let supplyNote = 0 // seconds left showing "Próximamente"
  // Street view: the shop pauses and the clock stops while you look around the block.
  const street = createStreet(screen, { clock, shopOpen: () => !clock.over })
  let view = 'shop' // 'shop' | 'street'
  let moneyAtOpen = shop.money
  const card = createHelpCard(screen)
  const counters = room.objects.filter((o) => o.id.startsWith('vitrina'))
  const copier = room.objects.find((o) => o.id === 'fotocopiadora')

  let time = 0
  let transaction = null // { customer, stage: 'offer' | 'sell' | 'copy', copiesDone }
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
      createCustomer({ ...SHOP.entrance, world, room, counters, onReach: onInteract, onGiveUp, onGone: removeCustomer }),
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
      card.open(customer, shop.inventory)
      clerk.say(randomLine(CLERK_OFFER), 2)
    } else if (transaction.customer === customer && transaction.stage === 'copy') {
      if (transaction.copiesDone) finish(copyJobPrice(customer.request))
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

  function rejectReason(want) {
    if (want.type === 'servicio') return 'servicio'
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

  function startCopying() {
    const { qty, color, twoSided, doc } = transaction.customer.request
    minigame = createCopierGame(screen, {
      qty,
      color,
      twoSided,
      doc,
      onDone: () => {
        minigame = null
        transaction.copiesDone = true
        card.setHint(`Entréguele las copias a ${transaction.customer.name}.`)
      },
    })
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
    if (character === clerk && object === copier && transaction?.stage === 'copy' && !transaction.copiesDone) startCopying()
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
  const canSwitchView = () => !minigame && !card.visible

  function handlePointer(e) {
    if (minigame) return minigame.pointer(e)
    if (e.type === 'down' && canSwitchView() && viewButton.hit(e.x, e.y)) {
      view = view === 'shop' ? 'street' : 'shop'
      return
    }
    if (e.type === 'down' && view === 'shop' && canSwitchView() && supplyButton.hit(e.x, e.y)) {
      supplyNote = 1.5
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

  // Goods inside a display case, matching the real stock: each item gets an equal share of
  // the slots, filled in proportion to how much is left.
  function drawCaseGoods(ctx, o, x, y) {
    if (!o.shows) return
    const per = Math.floor(DISPLAY_SLOTS.length / o.shows.length)
    o.shows.forEach((id, i) => {
      const item = shop.inventory.find((it) => it.id === id)
      const visible = item.stock > 0 ? Math.ceil((item.stock / item.capacity) * per) : 0
      for (let k = 0; k < visible; k++) {
        const slot = DISPLAY_SLOTS[o.shows.length === 1 ? k : i + k * o.shows.length]
        if (slot) drawSprite(ctx, MINIS[id], x + slot.dx, y + slot.dy)
      }
    })
  }

  // ---- Loop -------------------------------------------------------------------

  function update(dt) {
    time += dt
    for (const e of input.consumeEvents()) handlePointer(e)
    hud.update(dt)
    if (supplyNote > 0) supplyNote -= dt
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

    marker.draw(ctx, cam)
    for (const c of characters) c.drawBubble(ctx, cam, width)
    card.draw(ctx, cam.y + CARD_BELOW_ROW * TILE + 6)
    hud.draw(ctx)
    closedCard.draw(ctx)
    if (canSwitchView()) {
      viewButton.draw(ctx, 'Calle')
      supplyButton.draw(ctx, 'Surtir', 'v')
      if (supplyNote > 0) {
        const note = 'Próximamente'
        const r = supplyButton.rect
        drawText(ctx, note, Math.min(r.x, width - textWidth(note, { bold: true }) - 4), r.y - 11, 'w', { bold: true })
      }
    } else {
      viewButton.hide()
      supplyButton.hide()
    }
  }

  // Read-only peek at the game state (for dev tools and tests).
  const inspect = () => ({ shop, characters, clerk, transaction, card, minigame, clock, closedCard, street, view, camera: camera() })

  return { update, render, inspect }
}
