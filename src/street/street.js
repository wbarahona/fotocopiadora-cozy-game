// Street view: the shop's block on "27 Calle", seen from above like the shop.
// Lots on top (shop, three vacant lots, Baleadas Tita), the street in the middle, houses below.
// Drag sideways to look around. Taxis, cars, pickups and the bus drive by; people walk and take the bus.
// Weather (world/weather.js): rain falls with splashes and puddles. In a lluvia or a tormenta at
// most two people run by (or walk under umbrellas), traffic thins out, no vendors come, and the
// dog, the cat and Nando get out of the rain. A llovizna (a fine mist) changes nothing but a few
// umbrellas.
import { SIGN_OPEN } from '../art/chores.js'
import { drawSprite } from '../engine/sprite.js'
import * as G from '../art/greenery.js'
import { PALETTE } from '../art/palette.js'
import { createCharacter } from '../entities/character.js'
import { withCarriedBox } from '../entities/deliveryMan.js'
import { randomLook } from '../art/characters/looks.js'
import { sampleLighting, createLightMap, lightCone, lightPool } from '../world/lighting.js'
import * as A from './art.js'
import { DEFAULT_SHOP_NAME } from '../shopName.js'
import { createCat } from './cat.js'
import { createNando } from './nando.js'
import { createMarta } from './marta.js'
import { createVendors } from './vendors.js'
import { createDog } from './dog.js'
import { createBubble } from '../entities/bubble.js'
import { FOOD_BAG, YA_VENGO, YA_VENGO_X } from '../art/food.js'
import { drawRain, drawSplashes, drawPuddles, drawShimmer } from '../world/rain.js'
import { UMBRELLAS, UMBRELLA_W } from '../art/weather.js'

const T = 16
const COLS = 22 // 1 margin + 5 lots × 4 + 1 margin
const MAP_W = COLS * T
const MAP_H = 17 * T
const ROWS = { sidewalkTop: 6, road: 7, sidewalkBottom: 10, houses: 11 }
const ROAD_Y = ROWS.road * T // 112
const LANE_GROUND = { top: ROAD_Y + 20, bottom: ROAD_Y + 44 } // where wheels touch, per lane
const TUMULO_X = 14 * T
const STOP_X = 11 * T // where the bus stops, on the top sidewalk
const BUS_SIGN_X = 9 * T + 2 // the queue forms to its right
const SHOP_DOOR = { x: 3, y: 6 } // sidewalk tile in front of the copy shop's door
const TITA_DOOR = { x: 20, y: 6 } // sidewalk tile in front of Baleadas Tita's door
const COMEDOR = { x0: 17 * T, x1: 21 * T, y0: 56, y1: ROWS.road * T } // tap here to go eat
// The weather's effect on the street: most walkers at once, seconds between them and between
// cars, and how many walk under an umbrella (the rest run, speed ×RUN).
const CLEAR = { raining: null, rain: 0, overcast: 0, heat: 0, wet: 0, flash: 0, time: 0, storm: false }
const STREET_LIFE = {
  none: { walkers: 7, walkerGap: [2, 5], carGap: [1.5, 4.5] },
  llovizna: { walkers: 7, walkerGap: [2, 5], carGap: [1.5, 4.5], umbrella: 0.2, run: 0 },
  lluvia: { walkers: 2, walkerGap: [5, 10], carGap: [4, 9], umbrella: 0.35, run: 1 },
  tormenta: { walkers: 2, walkerGap: [5, 10], carGap: [5, 11], umbrella: 0.25, run: 1 },
}
const RUN = 2
// Where puddles form (world pixels: center x, y, full width).
const PUDDLES = [
  { x: 3 * T + 8, y: ROAD_Y + 30, w: 16 }, { x: 9 * T, y: ROAD_Y + 12, w: 12 }, { x: 13 * T + 6, y: ROAD_Y + 38, w: 18 }, { x: 19 * T, y: ROAD_Y + 20, w: 14 },
  { x: 7 * T + 4, y: ROWS.sidewalkTop * T + 12, w: 10 }, { x: 15 * T + 8, y: ROWS.sidewalkTop * T + 11, w: 12 },
  { x: 5 * T, y: ROWS.sidewalkBottom * T + 10, w: 12 }, { x: 12 * T + 8, y: ROWS.sidewalkBottom * T + 11, w: 10 }, { x: 18 * T, y: ROWS.sidewalkBottom * T + 9, w: 12 },
]
// Street lamps right beside the copy shop and Baleadas Tita; the right one points left
// so it doesn't cover the comedor's sign. pole: x of the pole's center, bulb: x of the light.
const LAMPS = [
  { x: 81, flip: false, pole: 84, bulb: 92 },
  { x: 259, flip: true, pole: 269, bulb: 261 },
]
const SODIUM = [255, 176, 96]
const WARM = [255, 226, 170]
const ROAD_PATCHES = [[3, 8], [9, 7], [17, 9], [12, 9]]

const LOTS = [
  { x: 1 * T, art: 'shop' },
  { x: 5 * T, art: A.LOT_MANGO, plants: A.LOT_PLANTS.mango },
  { x: 9 * T, art: A.LOT_SALE, plants: A.LOT_PLANTS.sale, front: [A.SALE_SIGN, 3, 44] },
  { x: 13 * T, art: A.LOT_BUSHES, plants: A.LOT_PLANTS.bushes },
  { x: 17 * T, art: 'restaurant' },
]

const pick = (list) => list[Math.floor(Math.random() * list.length)]
const between = (a, b) => a + Math.random() * (b - a)

// shopOpen(): whether the copier shop has its cortina up.
// signOut(): the shop's sidewalk sign is out on the sidewalk.
// away(): the clerk is out to eat (door shut, "Ya vengo" on it).
// onComedor(): Baleadas Tita was tapped.
// shopName(): the name on the copy shop's sign. carriers(): the recargas stickers on its front.
// nando(): { tent, out }: Nando's tent is on the lots / he's out roaming (not visiting the shop).
// hungry(): the clerk could use a hot dog (the hot dog man comes by). onVendor(kind): a vendor was tapped.
// toClerk(line): resolves a line's { m, f } for the clerk. testing(): T mode (vendors come quickly).
export function createStreet(screen, { clock, shopOpen, signOut = () => false, away = () => false, onComedor = () => {}, shopName = () => DEFAULT_SHOP_NAME, carriers = () => [], nando: nandoState = () => ({ tent: false, out: false }), marta: martaState = () => ({ home: true, tier: 'normal' }), hungry = () => false, onVendor = () => {}, toClerk = (l) => l, testing = () => false, weather = null }) {
  const lightMap = createLightMap(screen)
  const wx = () => weather?.now() ?? CLEAR
  const life = () => STREET_LIFE[wx().raining ?? 'none']
  const pouring = () => wx().raining === 'lluvia' || wx().raining === 'tormenta' // the animals and Nando take cover
  let scroll = 0
  let drag = null
  let time = 0
  let lastCam = { x: 0, y: 0 }

  // ---- Pedestrians ------------------------------------------------------------
  const people = []
  const waitingAtStop = []
  const walkable = (x, y) => (y === ROWS.sidewalkTop || y === ROWS.sidewalkBottom) && x >= -2 && x <= COLS + 1 // a tile past the edges for the vendors' carts
  // The clerk on his way to eat can also step into Baleadas Tita's doorway.
  const world = { isBlocked: (x, y, who) => !walkable(x, y) && !(who && who === luncher && x === TITA_DOOR.x && y === TITA_DOOR.y - 1) }
  let personTimer = 1

  function spawnPerson(at, goal, then) {
    const p = createCharacter({ look: randomLook(), ...at, facing: goal.x < at.x ? 'left' : 'right', world, stepTime: 0.4 })
    dressForRain(p)
    people.push(p)
    p.goTo([goal], () => then(p))
    return p
  }
  const removePerson = (p) => people.splice(people.indexOf(p), 1)

  // Each passer-by deals with the rain once per kind of rain: an umbrella, running, or neither.
  const CLERK_UMBRELLA = 0 // the shop's umbrella (the first color)
  function dressForRain(p) {
    const kind = wx().raining
    if (p.rainKind === kind || p.noRain) return
    p.rainKind = kind
    if (p.clerk) {
      p.umbrella = kind ? CLERK_UMBRELLA : null // the clerk takes the shop's umbrella in any rain, and walks
      return
    }
    const l = life()
    p.umbrella = kind && Math.random() < l.umbrella ? Math.floor(Math.random() * UMBRELLAS.length) : null
    p.baseSpeed = kind && p.umbrella === null && l.run ? RUN : 1
    p.speed = p.baseSpeed
  }

  function spawnWalker() {
    const top = Math.random() < 0.5
    const y = top ? ROWS.sidewalkTop : ROWS.sidewalkBottom
    const fromLeft = Math.random() < 0.5
    const start = { x: fromLeft ? -1 : COLS, y }
    // Some people on the shop side walk to the bus stop and wait (not in a downpour).
    if (top && waitingAtStop.length < 3 && Math.random() < 0.35 && !life().run) {
      const spot = { x: STOP_X / T - 1 + waitingAtStop.length, y, face: 'down' }
      spawnPerson(start, spot, (p) => waitingAtStop.push(p))
    } else spawnPerson(start, { x: fromLeft ? COLS : -1, y }, removePerson).walker = true
  }

  // ---- Vehicles ---------------------------------------------------------------
  const vehicles = [] // { kind, lane, dir, x, w, h, speed, max, state, waitT }
  let carTimer = 1
  let busTimer = between(8, 16)

  function spawnVehicle(kind, lane) {
    const dir = lane === 'top' ? -1 : 1 // keep to the right: westbound on the shop side
    const sprite = A.VEHICLES[kind]
    const w = sprite[0].length, h = sprite.length
    const x = dir > 0 ? -w - 4 : MAP_W + 4
    // Don't spawn on top of another vehicle at the edge.
    if (vehicles.some((v) => v.lane === lane && Math.abs(v.x - x) < w + 20)) return
    const max = kind === 'bus' ? 36 : between(42, 56)
    vehicles.push({ kind, lane, dir, x, w, h, speed: max, max, state: 'driving', waitT: 0 })
  }

  function updateVehicles(dt) {
    for (const v of vehicles) {
      let target = v.max
      const front = v.dir > 0 ? v.x + v.w : v.x
      if (Math.abs(front - TUMULO_X) < 26 || Math.abs(v.x + v.w / 2 - TUMULO_X) < v.w / 2) target = v.max * 0.35 // túmulo
      // Keep a gap to the vehicle ahead.
      const ahead = vehicles
        .filter((o) => o !== v && o.lane === v.lane && (v.dir > 0 ? o.x > v.x : o.x < v.x))
        .sort((a, b) => Math.abs(a.x - v.x) - Math.abs(b.x - v.x))[0]
      if (ahead) {
        const gap = v.dir > 0 ? ahead.x - (v.x + v.w) : v.x - (ahead.x + ahead.w)
        if (gap < 10) target = 0
        else if (gap < 30) target = Math.min(target, ahead.speed)
      }
      // The bus stops at the parada.
      if (v.kind === 'bus') {
        const center = v.x + v.w / 2
        if (v.state === 'driving' && Math.abs(center - STOP_X) < 30) target = Math.min(target, Math.abs(center - STOP_X) * 1.2 + 4)
        if (v.state === 'driving' && Math.abs(center - STOP_X) < 1.5) {
          v.state = 'stopped'
          v.waitT = 4
          busStop()
        }
        if (v.state === 'stopped') {
          target = 0
          if ((v.waitT -= dt) <= 0) v.state = 'leaving'
        }
      }
      const accel = target > v.speed ? 30 : 90
      v.speed += Math.sign(target - v.speed) * Math.min(Math.abs(target - v.speed), accel * dt)
      v.x += v.dir * v.speed * dt
    }
    for (let i = vehicles.length - 1; i >= 0; i--) {
      const v = vehicles[i]
      if (v.x < -v.w - 40 || v.x > MAP_W + 40) vehicles.splice(i, 1)
    }
  }

  // People waiting get on; one or two get off and walk away.
  function busStop() {
    for (const p of waitingAtStop.splice(0)) removePerson(p)
    const off = Math.floor(Math.random() * 3)
    for (let i = 0; i < off; i++) {
      const x = STOP_X / T - 1 + i
      const goal = { x: Math.random() < 0.5 ? -1 : COLS, y: ROWS.sidewalkTop }
      spawnPerson({ x, y: ROWS.sidewalkTop }, goal, removePerson)
    }
  }

  // ---- Lunch: the clerk walks to Baleadas Tita's window (or a vendor's cart) and back -----
  let luncher = null
  let buyingFrom = null // the vendor's kind while the clerk is out at a cart
  const tita = createBubble() // doña Tita talks from her serving window

  // He walks up into the comedor's doorway, fading as he goes in, and stays inside (out of
  // sight) while he orders.
  const DOORWAY = { x: TITA_DOOR.x, y: TITA_DOOR.y - 1 }
  function goEat(look, onInside) {
    luncher = createCharacter({ look, ...SHOP_DOOR, facing: 'right', world, stepTime: 0.3 })
    luncher.clerk = true // under the shop's umbrella if it rains
    people.push(luncher)
    luncher.goTo([{ ...DOORWAY, face: 'up' }], () => {
      luncher.hidden = true
      onInside()
    })
  }
  // Out to a vendor's cart on the sidewalk (he stops for him), to buy there.
  function goToVendor(look, kind, onThere) {
    const spot = vendors.stop(kind, SHOP_DOOR)
    buyingFrom = kind
    luncher = createCharacter({ look, ...SHOP_DOOR, facing: spot.x < SHOP_DOOR.x ? 'left' : 'right', world, stepTime: 0.3 })
    luncher.clerk = true // under the shop's umbrella if it rains
    people.push(luncher)
    luncher.goTo([spot], () => {
      vendors.face(kind)
      onThere()
    })
  }
  // How visible he is: fully on the sidewalk, fading out over the step into the doorway.
  const lunchAlpha = (p) => (p === luncher ? Math.min(1, Math.max(0, (p.pixel().py - DOORWAY.y * T) / T)) : 1)
  // The comedor's door (x 42-55 on its lot) is centered on the line between two tiles: over his
  // last step toward it he eases sideways so he goes in through the middle of the door.
  const DOOR_CENTER = LOTS[4].x + 49
  const lunchShift = (p) => {
    if (p !== luncher || buyingFrom) return 0
    const near = 1 - Math.min(1, Math.abs(p.pixel().px - DOORWAY.x * T) / T)
    return Math.round((DOOR_CENTER - (DOORWAY.x * T + T / 2)) * near)
  }

  // Out the comedor's door again, fading in as he steps out (with the bag if he bought
  // something), and back to the shop.
  function comeBack(withBag, onDoor) {
    luncher.hidden = false
    if (buyingFrom) vendors.release(buyingFrom)
    buyingFrom = null
    if (withBag) withCarriedBox(luncher, FOOD_BAG)
    luncher.goTo([{ ...SHOP_DOOR, face: 'up' }], () => {
      removePerson(luncher)
      luncher = null
      onDoor()
    })
  }

  // ---- The cat ----------------------------------------------------------------
  const cat = createCat({ rainy: pouring })
  const nando = createNando({ hours: () => clock.hours, storm: pouring })
  const marta = createMarta({ clock, state: martaState, rainy: () => !!wx().raining || wx().wet > 0.3 })
  const dog = createDog({ hours: () => clock.hours, walkers: () => people.filter((p) => p.tile.y === ROWS.sidewalkBottom), cat, storm: pouring })
  const vendors = createVendors({ row: ROWS.sidewalkTop, cols: COLS, world, hours: () => clock.hours, hungry, toClerk, testing, rainy: pouring })

  // ---- Loop -------------------------------------------------------------------
  function update(dt) {
    time += dt
    const l = life()
    if ((personTimer -= dt) <= 0) {
      personTimer = between(...l.walkerGap)
      if (people.length < 7 && people.filter((p) => p.walker).length < l.walkers) spawnWalker()
    }
    if ((carTimer -= dt) <= 0) {
      carTimer = between(...l.carGap)
      const kind = pick(['taxi', 'taxi', 'carRed', 'carBlue', 'pickup'])
      spawnVehicle(kind, Math.random() < 0.5 ? 'top' : 'bottom')
    }
    if ((busTimer -= dt) <= 0) {
      busTimer = between(25, 45)
      spawnVehicle('bus', 'top')
    }
    updateVehicles(dt)
    for (const p of [...people]) {
      dressForRain(p) // the rain started (or changed) while they were out
      p.update(dt)
    }
    cat.update(dt)
    if (nandoState().out) nando.update(dt)
    marta.update(dt)
    dog.update(dt)
    vendors.update(dt)
    tita.update(dt)
    // On the way to eat (and back), the view follows the clerk.
    if (luncher) {
      const want = Math.min(maxScroll(), Math.max(0, luncher.pixel().px + T / 2 - screen.width / 2))
      scroll += (want - scroll) * Math.min(1, dt * 4)
    }
  }

  const maxScroll = () => Math.max(0, MAP_W - screen.width)

  // Drag sideways to look around the block; a tap that doesn't drag can startle the cat.
  function pointer(e) {
    if (e.type === 'down') drag = { x: e.x, y: e.y, scroll, moved: false }
    else if (e.type === 'move' && drag) {
      if (Math.abs(e.x - drag.x) > 3) drag.moved = true
      scroll = Math.min(maxScroll(), Math.max(0, drag.scroll - (e.x - drag.x)))
    } else if (e.type === 'up') {
      if (drag && !drag.moved) {
        const wx = drag.x - lastCam.x, wy = drag.y - lastCam.y
        const vendor = !luncher && vendors.tap(wx, wy)
        if (vendor) onVendor(vendor)
        else if (!(nandoState().out && nando.tap(wx, wy)) && !marta.tap(wx, wy) && !dog.tap(wx, wy) && !cat.tap(wx, wy) && wx >= COMEDOR.x0 && wx < COMEDOR.x1 && wy >= COMEDOR.y0 && wy < COMEDOR.y1) onComedor()
      }
      drag = null
    }
  }

  // ---- Drawing ----------------------------------------------------------------
  function camera(topMin) {
    return { x: -Math.round(scroll), y: Math.max(topMin, Math.floor((screen.height - MAP_H) / 2)) }
  }

  function drawGround(ctx, cam) {
    for (let c = 0; c < COLS; c++) {
      const x = cam.x + c * T
      if (x < -T || x > screen.width) continue
      for (let r = 0; r < 17; r++) {
        let tile = A.GRASS
        if (r === ROWS.sidewalkTop || r === ROWS.sidewalkBottom) tile = A.SIDEWALK
        else if (r >= ROWS.road && r < ROWS.sidewalkBottom) tile = ROAD_PATCHES.some(([pc, pr]) => pc === c && pr === r) ? A.ROAD_PATCH : A.ROAD
        drawSprite(ctx, tile, x, cam.y + r * T)
      }
      drawSprite(ctx, A.CURB_TOP, x, cam.y + ROAD_Y - 2)
      drawSprite(ctx, A.CURB_BOTTOM, x, cam.y + ROWS.sidewalkBottom * T - 1)
    }
    // Faded center line.
    ctx.fillStyle = PALETTE.y
    for (let x = 0; x < MAP_W; x += 12) if (x % 36 !== 0) ctx.fillRect(cam.x + x, cam.y + ROAD_Y + 23, 6, 1)
    drawSprite(ctx, A.TUMULO, cam.x + TUMULO_X - 4, cam.y + ROAD_Y)
  }

  function drawLots(ctx, cam, light) {
    for (const lot of LOTS) {
      let art = lot.art
      if (art === 'shop') {
        const state = !shopOpen() ? 'closed' : light.lampsOn && !light.blackout ? 'night' : 'day'
        art = A.shopFrontArt(state, state === 'closed' || away(), shopName(), carriers())
      }
      if (art === 'restaurant') art = light.lampsOn && !light.blackout ? A.RESTAURANT.night : A.RESTAURANT.day
      drawSprite(ctx, art, cam.x + lot.x, cam.y)
      for (const [name, x, y] of lot.plants ?? []) drawSprite(ctx, G[name], cam.x + lot.x + x, cam.y + y, G.GREENERY_PALETTE)
      if (lot.art === 'shop' && shopOpen() && away()) drawSprite(ctx, YA_VENGO, cam.x + lot.x + YA_VENGO_X, cam.y + 74)
    }
    // Nando's tent, then the lots' signs ("Se vende") in front of it.
    if (nandoState().tent) nando.drawTent(ctx, cam)
    for (const lot of LOTS) if (lot.front) drawSprite(ctx, lot.front[0], cam.x + lot.x + lot.front[1], cam.y + lot.front[2])
    A.HOUSES.forEach((h, i) => {
      const x = cam.x + LOTS[i].x, y = cam.y + ROWS.houses * T
      drawSprite(ctx, light.lampsOn && !light.blackout ? h.night : h.day, x, y) // (a power cut: no lit windows)
      for (const [name, px, py] of A.HOUSE_PLANTS[i]) drawSprite(ctx, G[name], x + px, y + py, G.GREENERY_PALETTE)
    })
  }

  // The road and sidewalks darker while wet, puddles, and splashes while it rains.
  function drawWet(ctx, cam, w) {
    if (w.wet > 0.05) {
      ctx.fillStyle = `rgba(24,32,52,${(0.18 * w.wet).toFixed(3)})`
      ctx.fillRect(0, cam.y + ROWS.sidewalkTop * T, screen.width, (ROWS.sidewalkBottom - ROWS.sidewalkTop + 1) * T)
    }
    drawPuddles(ctx, PUDDLES.map((p) => ({ ...p, x: cam.x + p.x, y: cam.y + p.y })), w.wet, w)
    drawSplashes(ctx, { x: 0, y: cam.y + ROWS.sidewalkTop * T + 2, w: screen.width, h: (ROWS.sidewalkBottom - ROWS.sidewalkTop + 1) * T - 4 }, w)
  }

  function drawCables(ctx, cam) {
    ctx.fillStyle = PALETTE.k
    const line = (x0, y0, x1, y1, sag) => {
      const steps = Math.abs(x1 - x0) + Math.abs(y1 - y0)
      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag
        ctx.fillRect(Math.round(cam.x + x), Math.round(cam.y + y), 1, 1)
      }
    }
    // Continuous lines from one edge of the world to the other, hanging on both poles.
    const top = ROAD_Y - 38
    const points = [-12, ...LAMPS.map((l) => l.pole), MAP_W + 12]
    for (let i = 0; i < points.length - 1; i++) {
      line(points[i], top, points[i + 1], top, 6)
      line(points[i], top + 2, points[i + 1], top + 2, 9)
    }
    // Service drops across the street to the houses.
    for (const [x, hx] of [[LAMPS[0].pole, 40], [LAMPS[0].pole, 120], [LAMPS[1].pole, 184], [LAMPS[1].pole, 248], [LAMPS[1].pole, 312]])
      line(x, top, hx, ROWS.houses * T + 2, 4)
  }

  function drawLights(lctx, cam, light) {
    const bounds = { x0: 0, y0: cam.y, x1: screen.width, y1: cam.y + MAP_H }
    if (!light.lampsOn) return
    if (light.blackout) return drawMovingLights(lctx, cam, bounds) // a power cut: only the cars' lights (and the cat's eyes)
    for (const l of LAMPS) {
      lightCone(lctx, { cx: cam.x + l.bulb, cy: cam.y + ROAD_Y - 40, w0: 4, w1: 40, length: 52, dir: 'down' }, SODIUM, 0.8, bounds)
      lightPool(lctx, cam.x + l.bulb, cam.y + ROAD_Y + 14, 30, 14, SODIUM, 0.7, bounds)
      lctx.fillStyle = '#ffffff'
      lctx.fillRect(cam.x + l.bulb - 2, cam.y + ROAD_Y - 42, 4, 2)
    }
    // Lit windows, the comedor and the shop's open door.
    A.HOUSES.forEach((_, i) => {
      for (const wx of [8, 40]) {
        const x = cam.x + LOTS[i].x + wx, y = cam.y + ROWS.houses * T + 83
        lightPool(lctx, x + 8, y + 12, 12, 5, WARM, 0.5, bounds)
        lctx.fillStyle = '#ffffff'
        lctx.fillRect(x + 1, y + 1, 14, 7)
      }
    })
    // Light spilling onto the sidewalk from a lit opening, and the opening itself staying bright.
    const lit = (x, y, w, h) => {
      lightPool(lctx, x + w / 2, cam.y + ROAD_Y - 6, w * 0.9, 8, WARM, 0.75, bounds)
      lctx.fillStyle = '#ffffff'
      lctx.fillRect(x, y, w, h)
    }
    const rest = cam.x + LOTS[4].x
    lit(rest + 5, cam.y + 83, 26, 9) // serving window
    lctx.fillRect(rest + 8, cam.y + 61, 48, 18) // sign
    if (shopOpen()) {
      const s = cam.x + LOTS[0].x
      if (!away()) lit(s + 26, cam.y + 77, 12, 18) // door (shut while the clerk is out)
      lit(s + 5, cam.y + 77, 12, 10) // windows
      lit(s + 47, cam.y + 77, 12, 10)
      const board = A.streetBoard(shopName())
      lctx.fillRect(s + board.x + 1, cam.y + board.y + 1, board.w - 2, board.h - 2) // sign
    }
    drawMovingLights(lctx, cam, bounds)
  }

  function drawMovingLights(lctx, cam, bounds) {
    cat.drawEyes(lctx, cam) // they catch the light at night
    // Headlights ahead, taillights behind.
    for (const v of vehicles) {
      const gy = cam.y + LANE_GROUND[v.lane]
      const frontX = cam.x + (v.dir > 0 ? v.x + v.w : v.x)
      const backX = cam.x + (v.dir > 0 ? v.x : v.x + v.w)
      const ly = gy - Math.round(v.h * 0.55)
      lightCone(lctx, { cx: frontX, cy: ly, w0: 4, w1: 18, length: 34, dir: v.dir > 0 ? 'right' : 'left' }, [255, 248, 220], 0.9, bounds)
      lightPool(lctx, backX, ly, 5, 3, [255, 60, 50], 0.9, bounds)
    }
  }

  function draw(ctx, { topMin = 0 } = {}) {
    const w = wx()
    const light = sampleLighting(clock.hours, w)
    const cam = camera(topMin)
    lastCam = cam
    ctx.fillStyle = '#1a1420'
    ctx.fillRect(0, 0, screen.width, screen.height)
    drawGround(ctx, cam)
    drawLots(ctx, cam, light)
    drawWet(ctx, cam, w)
    // A heatwave: the air over the hot street shimmers: the road, its sidewalks and a strip above.
    // Drawn before cars, people, animals, poles and cables, so they stay crisp.
    drawShimmer(ctx, { x: 0, y: cam.y + ROWS.sidewalkTop * T - 6, w: screen.width, h: (ROWS.sidewalkBottom - ROWS.sidewalkTop + 1) * T + 6 }, w.shimmer, w.time)

    // Everything standing on the ground, sorted by where it touches it.
    const items = []
    for (const p of people)
      if (!p.hidden)
        items.push({
          y: p.pixel().py + T,
          draw: () => {
            ctx.globalAlpha = lunchAlpha(p)
            p.shiftX = lunchShift(p)
            p.draw(ctx, cam)
            if (p.umbrella !== null && p.umbrella !== undefined) {
              const { px, py } = p.pixel()
              drawSprite(ctx, UMBRELLAS[p.umbrella], Math.round(cam.x + px + (T - UMBRELLA_W) / 2 + p.shiftX), Math.round(cam.y + py) - 11) // the canopy resting on the head (its top is 5 to 9 px above the tile)
            }
            ctx.globalAlpha = 1
          },
        })
    for (const v of vehicles) {
      const sprite = v.dir > 0 ? A.VEHICLES[v.kind] : A.VEHICLES_LEFT[v.kind]
      const gy = LANE_GROUND[v.lane]
      const bob = v.speed > 1 && Math.floor(time * 8 + v.x) % 2 ? 1 : 0
      items.push({ y: gy, draw: () => drawSprite(ctx, sprite, cam.x + v.x, cam.y + gy - v.h + 2 - bob) })
    }
    for (const l of LAMPS) {
      const sprite = (light.lampsOn && !light.blackout ? A.STREET_LAMP_LIT : A.STREET_LAMP_UNLIT)[l.flip ? 'left' : 'right']
      items.push({ y: ROAD_Y, draw: () => drawSprite(ctx, sprite, cam.x + l.x, cam.y + ROAD_Y - 44) })
    }
    items.push({ y: ROAD_Y - 1, draw: () => drawSprite(ctx, A.BUS_SIGN, cam.x + BUS_SIGN_X, cam.y + ROAD_Y - 27) })
    // The copy shop's sidewalk sign, against the wall by the door (people walk in front of it).
    if (signOut()) items.push({ y: ROWS.sidewalkTop * T + 4, draw: () => drawSprite(ctx, SIGN_OPEN, cam.x + LOTS[0].x + 41, cam.y + ROWS.sidewalkTop * T - 15) })
    items.push({ y: cat.y, draw: () => cat.draw(ctx, cam) })
    if (nandoState().out) items.push({ y: nando.y, draw: () => nando.draw(ctx, cam) })
    items.push({ y: marta.y, draw: () => marta.draw(ctx, cam, light.lampsOn && !light.blackout ? A.HOUSES[4].roof.night : A.HOUSES[4].roof.day) }) // her roof drawn again over her
    items.push(...vendors.items(ctx, cam))
    items.push({ y: dog.y, draw: () => dog.draw(ctx, cam, light.lampsOn && !light.blackout ? A.HOUSES[1].roof.night : A.HOUSES[1].roof.day) }) // his roof drawn again over him
    items.sort((a, b) => a.y - b.y)
    for (const it of items) it.draw()

    drawCables(ctx, cam)
    drawRain(ctx, { x: 0, y: cam.y, w: screen.width, h: MAP_H }, w)
    lightMap.apply(ctx, light.ambient, (lctx) => drawLights(lctx, cam, light))
    if (nandoState().tent) nando.drawEyes(ctx, cam) // Nando in his tent in a storm: after the lighting, so they shine
    cat.drawBubble(ctx, cam, screen.width)
    if (nandoState().out) nando.drawBubble(ctx, cam, screen.width)
    marta.drawBubble(ctx, cam, screen.width)
    vendors.drawBubbles(ctx, cam, screen.width)
    dog.drawBubble(ctx, cam, screen.width)
    tita.draw(ctx, cam.x + LOTS[4].x + 18, cam.y + 80, screen.width)
    for (const p of people) if (!p.hidden) p.drawBubble(ctx, cam, screen.width)
  }

  // Someone (delivery man, técnico) walks to the copy shop carrying something and goes in.
  function deliver(look, onEntered, carrySprite) {
    const fromRight = Math.random() < 0.6
    const man = withCarriedBox(createCharacter({ look, x: fromRight ? COLS : -1, y: ROWS.sidewalkTop, facing: fromRight ? 'left' : 'right', world, stepTime: 0.4 }), carrySprite)
    man.noRain = true // on the job, rain or not
    people.push(man)
    man.goTo([{ ...SHOP_DOOR, face: 'up' }], () => {
      removePerson(man)
      onEntered()
    })
  }

  return { update, draw, pointer, deliver, goEat, goToVendor, comeBack, titaSay: (text, s = 2.5) => tita.say(text, s), vendorSay: (kind, text, s) => vendors.say(kind, text, s), inspect: () => ({ people, vehicles, scroll, waitingAtStop, cat: cat.inspect(), marta: marta.inspect(), dog: dog.inspect(), vendors: vendors.inspect(), luncher }) }
}

