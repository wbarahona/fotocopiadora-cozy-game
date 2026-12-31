import { createRoom, TILE } from './world/room.js'
import { crumb, watch } from './debug/log.js'
import { SHOP } from './world/shop.js'
import { createClerk, toClerk, setClerkGender, clerkGender, clerkLook } from './entities/clerk.js'
import { createMarker } from './entities/marker.js'
import { createCustomer } from './entities/customer.js'
import { createShopState } from './state.js'
import { createHud } from './ui/hud.js'
import { createClosedCard } from './ui/closedCard.js'
import { createMenu } from './ui/menu.js'
import { getAudio, sfx } from './audio/audio.js'
import { clearButtons, buttonAt } from './ui/draw.js'
import { createInventoryCard } from './ui/inventoryCard.js'
import { writeSave, patchSave } from './save.js'
import { finalName } from './shopName.js'
import { createSettingsCard } from './ui/settingsCard.js'
import { createLoansCard } from './ui/loansCard.js'
import { createChoiceCard } from './ui/choiceCard.js'
import { createHistoryCard } from './ui/historyCard.js'
import { createNewspaperCard } from './ui/newspaperCard.js'
import { createPrologueCard } from './ui/prologueCard.js'
import { createLetterCard } from './ui/letterCard.js'
import { createMailman, MAIL_SPOT } from './entities/mailman.js'
import { LETTERS, LETTER, letterText } from './data/story/letters.js'
import { eventOn, migrateCalendar, THEME_CHANCE, PAPERS, PAPER, endingPaper } from './data/story/events.js'
import { createStory } from './world/story.js'
import { CHAPTER, REACTIONS } from './data/story/chapters.js'
import { CHARACTERS } from './data/story/characters.js'
import { dateOf, yearDone } from './data/story/calendar.js'
import { karmaGap, karmaTier, getKarma, addKarma, setKarma } from './world/karma.js'
import { TIP_LINES, SHY_THANKS, WARM_THANKS, MARTA_GOSSIP } from './data/story/karmaLines.js'
import { LOAN_AMOUNTS, loanLimit, newLoan, payInstallment, BANK_CALL, CALL_DAYS, HISTORY_DAYS } from './data/loans.js'
import { createPcBoot } from './minigames/pcBoot.js'
import { createCornerButton } from './ui/viewButton.js'
import { createStreet } from './street/street.js'
import { BAR_H } from './ui/hud.js'
import { createClock, formatTime, LAST_CUSTOMER, SHIFT_START } from './world/clock.js'
import { sampleLighting, createLightMap, lightCone, rgb } from './world/lighting.js'
import { createWeather } from './world/weather.js'
import { RAIN_REMARKS, DRIZZLE_REMARKS, HEAT_REMARKS, HEAT_LINES, POWER_OUT_LINES, POWER_OUT_CUSTOMER, POWER_BACK_LINES, NO_POWER } from './data/weather.js'
import { setPowerOff } from './art/decor.js'
import { drawRain } from './world/rain.js'
import { TUBE, WINDOW_GLASS } from './art/props.js'
import { MOP_HELD, DIRT, MUD, DROP_BUBBLE, WATERING_CAN, CUP, SPARKLE, SIGN_FOLDED, SIGN_SPOT, SIGN_BUBBLE, SIGN_CARRIED } from './art/chores.js'
import { createHelpCard } from './ui/helpCard.js'
import { createCopierGame } from './minigames/copier.js'
import { copyJobPrice, SUPPLIERS, ITEM } from './data/catalog.js'
import { createSupplyCard } from './ui/supplyCard.js'
import { createDeliveryMan, deliveryLook } from './entities/deliveryMan.js'
import { SCAN_SEAM, PAGE_OUT } from './art/machines.js'
import { createCiber } from './world/ciber.js'
import { createConsolas } from './world/consolas.js'
import { createConsolaAdmin } from './minigames/consolaAdmin.js'
import { createFriend } from './entities/friend.js'
import { CONSOLAS } from './data/consolas.js'
import { TV_GLASS } from './art/consolas.js'
import { drawGame } from './art/screenGames.js'
import { SENT_LINES, NOISE_PATIENCE, LAST_INTERNET, chairOf, compuFacing } from './data/ciber.js'
import { createCiberControl } from './minigames/ciberControl.js'
import { SCREEN, GLOW, CHAIR_BACK, NOTE } from './art/ciber.js'
import { createMachines } from './world/machines.js'
import { createBodega } from './ui/bodega.js'
import { createMachineSheet } from './ui/machineSheet.js'
import { createPrintGame } from './minigames/printJob.js'
import { MACHINES, isDecor, fitsCopy, PRINT_PRICE, PRINT_SECONDS_PER_PAGE, SCAN_PRICE, PLOT_PRICE, bindPrice, hardcoverPrice, WARN_AT, STRIKES_TO_BREAK, MIN_WEAR_TO_SERVICE, REPAIR_HOURS, MAINTENANCE_TASKS, repairCost } from './data/machines.js'
import { createScanGame } from './minigames/scanJob.js'
import { createCardPayment } from './minigames/cardPayment.js'
import { createRecargaGame } from './minigames/recarga.js'
import { CARRIERS, PHONE_PRICE, saldoCost, recargaRequest, WRONG_LINES, STUDENT_WRONG_LINES, RETRY_LINES, STUDENT_RETRY_LINES, LEAVE_LINES, STUDENT_LEAVE_LINES, CLERK_RETRY, CLERK_OOPS } from './data/recargas.js'
import { SMALL_PHONES } from './art/recargas.js'
import { createBindGame } from './minigames/bindJob.js'
import { createCoverGame } from './minigames/coverJob.js'
import { createPlotGame } from './minigames/plotJob.js'
import { createPaperFeed } from './minigames/paperFeed.js'
import { createInkFeed } from './minigames/inkFeed.js'
import { INKS, EMPTY_INK, inkKind, inksOf, inkItem, inkNeed, shortOf, isLowInk, fullInk, missingInk, noInkText } from './data/ink.js'
import { PAPERS as PAPER_TYPES, papersOf, paperFor, sheetsFor, paperLeft, isLow, fullPaper } from './data/paper.js'
import { createMaintenanceGame } from './minigames/maintenance.js'
import { drawGuide, helpOn, flashOn } from './minigames/guide.js'
import { createTestMode } from './dev/testMode.js'
import { createConfirm } from './ui/confirm.js'
import { createTickets } from './ui/tickets.js'
import { nextGap, firstGap, isStudentTime, maxCustomers, freedSpot, MAX_WAITING } from './data/traffic.js'
import { createSpeech } from './entities/speech.js'
import { tecnicoLook, withCarriedBox } from './entities/deliveryMan.js'
import { createCharacter } from './entities/character.js'
import { randomLine, CUSTOMER_THANKS, CLERK_THANKS, CLERK_OFFER, CLERK_ACCEPT, CLERK_SORRY, REJECTED, STILL_WAITING, PARTIAL_OK, STUDENT_STILL_WAITING, complaint, BOBALOO_PRICE, BOBALOO_LINES, STUDENT_BOBALOO_LINES, CARD_ASK, CARD_OK, DIRTY_LINES, UNDERCHARGED, CLERK_MAJE } from './data/dialogue.js'
import { drawSprite, outlineOf } from './engine/sprite.js'
import { caseGoods, shelfBoxes, SHELF_BOXES, GLASS_TOP, GLASS_TOP_SHINE, GLASS_FRONT, GLASS_FRONT_SHINE } from './art/caseGoods.js'
import { textSprite } from './engine/text.js'
import { JOB_ICONS, CASH_BILL, BOX_STACK, WRENCH_ICON, OUT_OF_ORDER, TOOLBOX, HELD_STACK, CASH_STACK, PAPER_ICON, INK_ICON } from './art/items.js'
import { PALETTE } from './art/palette.js'
import { wallSign, SIGN_RIGHT } from './art/props.js'
import { createFoodCard } from './ui/foodCard.js'
import { FOODS, VENDORS, SWEET_SPEED, SWEET_HOURS, MAX_SWEET_TURNS, SWEET_ENOUGH, HUNGRY_LINES, HOME_LUNCH, HOME_HUNGRY_LINES, TITA_HELLO, TITA_THANKS, TITA_BYE, CLERK_ORDER, CLERK_HAPPY } from './data/food.js'
import { bitten, bitesOf, foodPalette, HEART, LUNCH_BOX, FOOD_BAG } from './art/food.js'
import { drawText as drawLabel, textWidth } from './ui/draw.js'

const BACKGROUND = '#1a1420'
// How many customers can be in the shop at once. Early game is cozy: one at a time.
// The rest of the game already supports more (tickets, parallel machines); raise this as the shop grows.
const PLOT_SECONDS = { plano: 2.5, lona: 4 } // plotter printing by itself, each
const CARD_BELOW_ROW = 7 // the card sits below this room row, so the characters stay visible
const TUBE_ALPHA = 0.5
const INDOOR_LIGHT = [222, 216, 200] // the shop's ceiling lights at night: one even, warm light
const DELIVERY_HOURS = 1 // game hours from ordering to the boxes arriving
const MIN_SWEEP = 0.4 // seconds: a copied side's light sweep never goes faster
const FULL_STOCK = 200 // total units that fill the back shelf with boxes
const CARD_CHANCE = 0.25 // adults paying by card (students always pay cash)
// Small amounts are always cash: in Honduras most shops don't take cards for little things (the
// bank's fee isn't worth it). Only above this many lempiras can someone pay by card.
const CARD_MIN = 50
const CARD_FEE = 0.03 // the bank's cut on card payments
const CHEAT_MONEY = 1000 // dev only: press F

// options.clock: { speed, startHour } (developer URL params, see devParams.js)
// options: { clock: dev clock params, save: a loaded save or null, onExit(): back to the title screen,
//            shopName: the name picked for a new game }
export function createGame(screen, input, options = {}) {
  const room = createRoom(SHOP)
  const shop = createShopState()
  const saved = options.save ?? null
  if (saved) applySave(shop, saved)
  // The shop's name (saves from before it was asked for are "Fotocopias"), on the wall sign too.
  shop.name = finalName(saved?.shopName ?? options.shopName)
  // Who runs it (saves from before it was asked for: a man, as the clerk was).
  setClerkGender(saved?.clerkGender ?? options.clerkGender ?? 'm')
  const wallDecal = SHOP.decals.find((d) => d.sign)
  function paintWallSign() {
    wallDecal.sprite = wallSign(shop.name)
    wallDecal.x = SIGN_RIGHT - wallDecal.sprite[0].length
  }
  paintWallSign()
  // Ajustes changed it: both signs show it now, and the save (if there is one) keeps it.
  function rename(name) {
    shop.name = name
    paintWallSign()
    patchSave({ shopName: name })
    hud.toast('¡Rótulos nuevos!')
  }
  // Ajustes changed who runs it: the clerk changes clothes right away, and the save keeps it.
  function regender(g) {
    setClerkGender(g)
    clerk.setLook(clerkLook())
    patchSave({ clerkGender: g })
  }
  const settingsCard = createSettingsCard(screen)
  const loansCard = createLoansCard(screen) // ☰ → Préstamos (Banco Atlas)
  shop.loan ??= null
  shop.history ??= [] // the last days' earnings (how much the bank lends)
  shop.stats ??= { customers: 0, earned: 0, best: null, jobs: {} } // ☰ → Historia → El año
  // The story (PLAN-historia.md): story day, hidden karma, chapters lived. Old saves start it now.
  const story = createStory(saved?.story)
  migrateCalendar(story.flags, story.day) // old saves: events moved to their real dates aren't lived twice
  if (options.clock?.karma !== undefined) setKarma(options.clock.karma) // dev: ?karma=-50
  if (options.clock?.storyDay !== undefined && !saved?.story) for (let d = 1; d < options.clock.storyDay; d++) story.nextDay() // dev: ?storyday=4
  const choiceCard = createChoiceCard(screen) // a story decision
  const historyCard = createHistoryCard(screen) // ☰ → Historia
  const newspaper = createNewspaperCard(screen) // El Heráldico
  const prologue = createPrologueCard(screen) // the Prólogo again, from ☰ → Historia
  const letterCard = createLetterCard(screen) // tía Lidia's letters
  // A front page, the first time its day comes (now, or when the day opens). Ones whose day has
  // passed unseen (an old save, from before they moved) go straight to Historia → Portadas.
  function checkPaper() {
    const seen = (story.flags.papers ??= [])
    for (const p of PAPERS)
      if (p.day < story.day && !seen.includes(p.id)) {
        seen.push(p.id)
        if (p.id === 'nando') story.flags.nandoGone = true
      }
    // The morning after the year: the last front page, by the shop's fame, summing it up.
    if (yearDone(story.day) && !seen.includes('final')) {
      seen.push('final')
      later(1.2, () => newspaper.show(endingPaper(shop.name, karmaTier(), story), () => hud.toast('¡Año completado! La tienda sigue abierta.')))
      return
    }
    const paper = PAPERS.find((p) => p.day === story.day)
    if (!paper || seen.includes(paper.id)) return
    seen.push(paper.id)
    if (paper.id === 'nando') story.flags.nandoGone = true // he sold it: the tent's gone
    later(1.2, () => newspaper.show(paper))
  }
  const paperById = (id) => (id === 'final' ? endingPaper(shop.name, karmaTier(), story) : PAPER[id])
  const storyEvent = () => eventOn(story.day, story.flags) // today's event (data/story/events.js), or null
  let customersToday = 0
  const characters = []

  // Collision: walls, furniture and other characters. The door is walkable for visitors
  // (customers, delivery man, técnico). In the doorway area (door and mat) visitors pass
  // through each other so the one-tile doorway can never jam; everywhere else (like the
  // counter spots) they keep apart, and they always go around the clerk.
  const e = SHOP.entrance
  const inDoorway = (x, y) => Math.abs(x - e.x) <= 1 && y >= e.y - 1 && y <= e.y
  const world = {
    isBlocked: (x, y, self) =>
      (room.isSolid(x, y) && !(self?.canUseDoor && room.isDoor(x, y)) && !(self?.seat?.x === x && self.seat.y === y)) ||
      // Whoever goes to pay by card gets past the others, so the register can't jam.
      // Whoever rents a console and the friend who came along step through each other: with
      // stations side by side the friend can stand on the only way onto (or off) the seat.
      characters.some((c) => c !== self && !(self?.state === 'paying' && c.request) && c.occupies(x, y) && !(self?.canUseDoor && c.canUseDoor && inDoorway(x, y)) && !(self?.friend === c || c.friend === self)),
  }

  const clerk = createClerk(SHOP.start, world)
  characters.push(clerk)
  const marker = createMarker()
  const clock = createClock(saved ? { ...options.clock, startHour: saved.hours, startDay: saved.day } : options.clock)
  // Today's weather (world/weather.js), rolled each morning from the month's odds.
  const weather = createWeather({ clock, storyDay: () => story.day, saved: saved?.weather, forced: options.clock?.weather })
  // What the weather does in the shop (phase B):
  const RAIN_GAP = { lluvia: 1.4, tormenta: 1.8 } // fewer customers in real rain
  const RUSH = { count: 3, gap: 0.4 } // after the rain: the next few come quickly (they waited it out)
  const HEAT_PATIENCE = 1.25 // a scorching afternoon with no fan: customers lose patience faster
  const POWER_SLOW = 3 // a power cut: the clock runs this many times slower
  const MUD_CHANCE = { llovizna: 0.4, lluvia: 0.9, tormenta: 0.9, wet: 0.6 } // a customer brings mud in
  let rushLeft = 0
  let wasPouring = false
  let powerWasOut = false
  let fanTime = 0 // the ceiling fan turns only with power
  let heatTalkIn = 40
  const pouringNow = (w = weather.now()) => w.raining === 'lluvia' || w.raining === 'tormenta'
  const scorching = (w = weather.now()) => w.heat > 0.6
  const hasFan = () => shop.machines.some((m) => m.type === 'ventilador')
  // Machines that need power: all but decorations, the mueble and the hand binders (a lever).
  const needsPower = (entry) => {
    const m = MACHINES[entry.type]
    return !(m.kind === 'deco' || m.kind === 'counter' || (m.kind === 'binder' && !m.auto))
  }
  const hud = createHud(screen, shop, clock, weather)
  const closedCard = createClosedCard(screen)
  const lightMap = createLightMap(screen)
  const viewButton = createCornerButton(screen, 'left')
  const menu = createMenu(screen) // ☰: Inventario, Surtir, Bodega, Salvar, Salir
  // A machine's fact sheet ("Ficha"), over Surtir → Mejoras or the Bodega.
  const machineSheet = createMachineSheet(screen)
  const supplyCard = createSupplyCard(screen, { shop, clock, onInfo: (type) => machineSheet.open(type, { price: MACHINES[type].price }) })
  const inventoryCard = createInventoryCard(screen, { shop })
  // Street view: the shop pauses and the clock stops while you look around the block.
  const street = createStreet(screen, { clock, shopOpen: () => !clock.over, signOut: () => shop.signOut, away: () => lunch !== null, onComedor: () => goEat(), shopName: () => shop.name, carriers: () => Object.keys(shop.phones), nando: () => ({ tent: !story.flags.nandoGone, out: !story.flags.nandoGone && !story.visiting?.who.startsWith('nando') }), marta: () => ({ home: story.visiting?.who !== 'donaMarta', tier: story.ctx().tier }), hungry: () => hungry && !lunch, onVendor: (kind) => goVendor(kind), toClerk, testing: () => !!test?.on, weather })
  const foodCard = createFoodCard(screen)
  let view = 'shop' // 'shop' | 'street'
  let moneyAtOpen = shop.money
  let equipment = 0 // spent on machines and phones today, minus what was sold (not the day's earnings, for the bank)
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
  const bodega = createBodega(screen, {
    shop,
    api: {
      machines,
      onInfo: (type) => machineSheet.open(type),
      // The placed machine pressed at this screen point: on its drawing or its floor tiles, like a
      // tap in the shop (table machines are drawn raised on the counter, mostly over the tile above).
      // Table machines first: they sit on top of a mueble.
      machineAt(x, y) {
        const cam = camera()
        const wx = x - cam.x, wy = y - cam.y
        const placed = room.objects.filter((o) => o.machine && shop.machines.includes(o.machine))
        placed.sort((a, b) => (MACHINES[b.machine.type].place === 'table') - (MACHINES[a.machine.type].place === 'table') || room.sortY(b) - room.sortY(a))
        for (const o of placed) {
          const sprite = room.spriteOf(o)
          const p = room.objectPixel(o, { x: 0, y: 0 })
          const onSprite = wx >= p.x && wx < p.x + sprite[0].length && wy >= p.y && wy < p.y + sprite.length
          const onTiles = wx >= o.x * TILE && wx < (o.x + o.w) * TILE && wy >= o.y * TILE && wy < (o.y + o.h) * TILE
          if (onSprite || onTiles) return o.machine
        }
        return null
      },
      // Screen point → room tile (and its screen position), or null outside the room.
      toTile(x, y) {
        const cam = camera()
        const tx = Math.floor((x - cam.x) / TILE), ty = Math.floor((y - cam.y) / TILE)
        return room.inBounds(tx, ty) ? { tx, ty, sx: cam.x + tx * TILE, sy: cam.y + ty * TILE } : null
      },
      // Not while working or holding a finished job, nor a mueble with a machine on it.
      canLift: (entry) => entry.status === 'idle' && !machines.holdsSomething(entry) && !ciber.of(entry) && !(jobs.some((j) => j.kind === 'ciber') && ['ciber', 'pc'].includes(MACHINES[entry.type].kind)),
      onSold(amount) {
        shop.money += amount
        equipment -= amount
        if (amount) hud.gain(amount)
      },
    },
  })

  let time = 0
  let transaction = null // the open card: { customer, stage: 'offer' | 'sell' }
  // Accepted service jobs (tickets). status: todo → (queued) → working → ready → held (in the clerk's hands).
  const jobs = [] // { customer, kind: 'copy' | 'print' | 'scan' | 'bind' | 'cover' | 'plot', status }
  const tickets = createTickets()
  const speech = createSpeech() // customers talk one at a time
  const JOB_KIND = { copia: 'copy', impresion: 'print', escaneo: 'scan', encuadernado: 'bind', empastado: 'cover', ploteo: 'plot', internet: 'ciber', consola: 'consola' }
  let minigame = null
  // Seconds until the next customer may come in: counted from the last one coming in, with a gap
  // that depends on the time of day (src/data/traffic.js); shorter with the sign out.
  let customerTimer = firstGap()
  const timers = [] // { t, fn }
  const testTimers = [] // the test mode has its own, the real ones freeze
  const later = (t, fn) => (test?.on ? testTimers : timers).push({ t, fn })
  function runTimers(list, dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      if ((list[i].t -= dt) <= 0) list.splice(i, 1)[0].fn()
    }
  }

  // Room centered on screen; extra space stays dark.
  const camera = () => ({
    x: Math.floor((screen.width - room.pixelWidth) / 2),
    y: Math.floor((screen.height - room.pixelHeight) / 2),
  })

  // ---- Customers ------------------------------------------------------------

  // chapter: a story regular walks in instead of a random customer (data/story/chapters.js).
  function spawnCustomer(chapter = null) {
    sfx('bell') // the door
    const who = chapter && CHARACTERS[chapter.who]
    const storyPreset = chapter && { chapter, look: who.look, name: who.name, student: who.student, greeting: chapter.greeting, text: toClerk(story.textOf(chapter)).replace('{premio}', brayanPrize()) }
    if (chapter) story.arrived(chapter)
    // An event day: more students, and half of them ask for the event's things.
    const event = storyEvent()
    const student = isStudentTime(clock.hours) || Math.random() < (event?.students ?? 0)
    const theme = event?.theme && Math.random() < THEME_CHANCE ? event.theme : null
    const customer = createCustomer({ ...SHOP.entrance, world, room, counters, canDo, speak: speech.say, student, theme, story: storyPreset, onReach: onInteract, onGiveUp, onGone: removeCustomer })
    characters.push(customer)
    // The weather: a remark after the greeting now and then, and mud on their shoes on wet days.
    const w = weather.now()
    const remarks = pouringNow(w) ? RAIN_REMARKS : w.raining === 'llovizna' ? DRIZZLE_REMARKS : scorching(w) ? HEAT_REMARKS : null
    if (remarks && !chapter && Math.random() < 0.35) speech.say(customer, randomLine(remarks), 2.2, { optional: true })
    const mud = MUD_CHANCE[w.raining] ?? (w.wet > 0.3 ? MUD_CHANCE.wet : 0)
    if (Math.random() < mud) customer.mud = 1 + Math.floor(Math.random() * 3) // footprints left on the way in
    crumb(`entra ${customer.name}${student ? ' (estudiante)' : ''}${chapter ? ` capítulo ${chapter.id}` : ''}: ${customer.request.type}${customer.request.item ? ' ' + customer.request.item : ''} x${customer.request.qty ?? 1}`)
    // Two kids renting a console together: the friend comes in right behind.
    if (customer.request.pair) later(1.2, () => characters.push(createFriend(customer, { world, entrance: SHOP.entrance, leaderGone: () => !characters.includes(customer), onGone: (f) => characters.splice(characters.indexOf(f), 1) })))
  }

  // Customer ran out of patience: drop any card that was open for them.
  function onGiveUp(customer) {
    if (transaction?.customer === customer) {
      transaction = null
      card.close()
      choiceCard.close()
    }
  }

  function removeCustomer(customer) {
    if (customer.story) story.left()
    dirtyFloor()
    speech.forget(customer)
    characters.splice(characters.indexOf(customer), 1)
    if (!customer.ciber) customerTimer = Math.max(customerTimer, freedSpot()) // someone may take the spot in a moment
  }
  const customers = () => characters.filter((c) => c.request && !c.ciber) // not the ones at (or coming from) the compus

  // ---- Ciber --------------------------------------------------------------------

  const ciber = createCiber({
    shop,
    clock,
    clerk,
    speak: (c, text, seconds, opts) => (c.test ? c.say(text, seconds) : speech.say(c, text, seconds, opts)),
    later,
    testing: () => Boolean(test?.on),
    canPrint: () => ({ any: printersFor({}).length > 0, color: printersFor({ color: true }).length > 0 }),
    // Printing over the network: a ticket like any other, sent from Control Ciber.
    onPrintAsk: (s) => jobs.push({ customer: s.customer, kind: 'print', net: true, status: 'todo' }),
    onPrintDropped: (s) => dropJob(s.customer),
    waitingForSheets: (s) => jobs.some((j) => j.customer === s.customer),
    payGoals: () => counters.flatMap((c) => room.accessTiles({ ...c, use: ['down'] })), // never at the register: that's for cards
    onLeftCounter: () => (customerTimer = Math.max(customerTimer, freedSpot())), // a seated one freed a spot
  })

  // ---- Consoles for rent (data/consolas.js): started in Console Admin, on each station's TV ----
  const consolas = createConsolas({
    shop,
    clock,
    clerk,
    speak: (c, text, seconds, opts) => (c.test ? c.say(text, seconds) : speech.say(c, text, seconds, opts)),
    testing: () => Boolean(test?.on),
    payGoals: () => counters.flatMap((c) => room.accessTiles({ ...c, use: ['down'] })),
    onLeftCounter: () => (customerTimer = Math.max(customerTimer, freedSpot())),
  })
  const consolaFits = (entry, want) => !want.model || entry.type === want.model
  // Console Admin on a station's TV: start their time (job), or add the time they begged for (session).
  function startDial(entry, job, session) {
    const customer = job?.customer ?? session.customer
    crumb('abre ConsolaAdmin')
    minigame = createConsolaAdmin(screen, {
      want: session ? { text: `Quiere ${session.ask.minutes} minutos más.` } : customer.request,
      model: entry.type,
      onCancel: () => {
        minigame = null // the ticket stays
        leaveSeat()
      },
      onDone: (minutes) => {
        minigame = null
        leaveSeat()
        if (session) return consolas.addTime(session, minutes)
        jobs.splice(jobs.indexOf(job), 1)
        consolas.start(customer, entry, minutes)
      },
    })
  }

  // No paper (or ink) left for their job: the clerk apologizes, nothing is charged, they leave.
  function cancelForPaper(job, reason = 'sinPapel') {
    if (!jobs.includes(job)) return
    const at = machineOf(job)
    if (at?.queue?.includes(job)) at.queue.splice(at.queue.indexOf(job), 1)
    else if (at?.done?.includes(job)) at.done.splice(at.done.indexOf(job), 1)
    else if (at) {
      at.stall = null
      at.job = null
      at.feed = null
      at.run = null
      at.status = 'idle'
      if (job.kind === 'print') printNext(at) // the queue goes on
    }
    jobs.splice(jobs.indexOf(job), 1)
    const customer = job.customer
    customer.state = 'served'
    clerk.say(randomLine(CLERK_SORRY[reason]), 2.2)
    later(1.4, () => speech.say(customer, randomLine(REJECTED), 2.5))
    later(2.6, () => customer.leave())
  }

  function dropJob(customer) {
    const i = jobs.findIndex((j) => j.customer === customer)
    if (i >= 0) jobs.splice(i, 1)
  }

  // Control Ciber → Imprimir: null, or why it can't be printed right now.
  function printFromCiber(job) {
    const want = job.customer.request
    if (!jobs.includes(job)) return 'Ya no lo quiere.'
    const able = printersFor(want)
    if (!able.length) return want.color ? 'Ocupa impresora a color.' : 'No hay impresora.'
    const printer = freePrinter(want)
    if (!printer) return printerBusy(want)
    if (shortOf(printer, needOf(printer, want)).length) return 'A la impresora le falta tinta.'
    sendToPrinter(printer, job)
    ciber.printSent(ciber.sessionOf(job.customer))
    clerk.say(randomLine(SENT_LINES), 2)
    return null
  }

  function openCiber(openedFor = null) {
    const status = (s) => (!s ? 'libre' : s.cut ? 'cortada' : statusOf[s.state])
    const statusOf = { walking: 'camina', active: 'activa', asking: 'pide', toPay: 'fin' }
    crumb('abre CiberControl')
    minigame = createCiberControl(screen, {
      compus: () => ciber.compus().map((e) => {
        const s = ciber.of(e)
        return { id: e.uid, status: status(s), name: s?.customer.name, left: s?.left, activity: s?.activity, game: s?.game }
      }),
      cut: (uid) => ciber.cut(shop.machines.find((e) => e.uid === uid)),
      waiting: () => {
        if (test?.on) return []
        const sit = jobs.filter((j) => j.kind === 'ciber').map((j) => ({ id: j, kind: 'sit', name: j.customer.name, minutes: j.customer.request.minutes }))
        const more = ciber.sessions.filter((s) => s.ask?.kind === 'more').map((s) => ({ id: s, kind: 'more', name: s.customer.name, minutes: s.ask.minutes, compu: s.entry.uid }))
        const prints = jobs.filter((j) => j.net && j.status === 'todo').map((j) => ({ id: j, kind: 'print', name: j.customer.name, pages: j.customer.request.pages, color: j.customer.request.color, compu: ciber.sessionOf(j.customer)?.entry.uid }))
        // The tapped ticket's first, then whoever is already sitting.
        return [...more, ...prints, ...sit].sort((a, b) => (b.id === openedFor) - (a.id === openedFor))
      },
      print: printFromCiber,
      assign(job, uid) {
        if (job.ask) return ciber.addTime(job) // a session asking for more
        jobs.splice(jobs.indexOf(job), 1)
        ciber.start(job.customer, shop.machines.find((e) => e.uid === uid))
      },
      clock: pcTime,
      onDone: () => (minigame = null),
    })
  }

  // ---- Transactions -----------------------------------------------------------

  // The clerk reached a customer across the counter.
  function onHelp(helper, customer) {
    if (test?.on) return
    crumb(`atiende a ${customer.name} (${customer.state})`)
    const job = jobs.find((j) => j.customer === customer)
    if (customer.state === 'toPay' && (!job || job.status === 'held')) {
      // Their internet time, plus what they printed if the clerk has it.
      const printed = job ? jobPrice(customer.request) : 0
      if (job) dropJob(customer)
      const owed = ciber.settle(customer) + consolas.settle(customer) + printed
      return finish(customer, customer.request.free ? 0 : owed) // Brayan's game is on the house
    }
    if (customer.ciber && job?.status === 'held') return speech.say(customer, randomLine(complaint(customer, STILL_WAITING, STUDENT_STILL_WAITING)), 2) // still on the way to the counter
    if (job) {
      // Their job: hand it over if the clerk has it, otherwise they ask how it's going.
      if (job.status === 'held') deliver(job)
      else if (paperStuck(job)) confirm.show(customer.name, '¿Cancelar el trabajo? No hay papel.', () => cancelForPaper(job))
      else if (inkStuck(job)) confirm.show(customer.name, '¿Cancelar el trabajo? No hay tinta.', () => cancelForPaper(job, 'sinTinta'))
      else speech.say(customer, randomLine(complaint(customer, STILL_WAITING, STUDENT_STILL_WAITING)), 2)
      return
    }
    if (transaction || customer.state !== 'waiting') return
    if (customer.story && customer.request.type === 'historia') {
      // A regular from the story: a decision instead of Aceptar / Rechazar.
      transaction = { customer, stage: 'story' }
      customer.patiencePaused = true
      customer.setEmote(null)
      // The choices as they stand now; the ones that cost money only if there's enough.
      transaction.choices = story.choicesOf(customer.story).filter((c) => !c.cost || shop.money + cashInHand >= c.cost)
      choiceCard.show(customer.name, customer.request.text, transaction.choices, CHARACTERS[customer.story.who].portrait)
      return
    }
    transaction = { customer, stage: 'offer' }
    card.open(customer, shop.inventory, whyNot)
    clerk.say(randomLine(CLERK_OFFER), 2)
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
        return
      }
      if (want.type === 'recarga') {
        // Right away, on the phone at the register.
        card.close()
        transaction = null
        recarga = { customer }
        customer.state = 'recarga'
        clerk.say(randomLine(CLERK_ACCEPT), 2)
        returnMop()
        chore = null
        clerk.goTo(room.accessTiles(caja), () => onInteract(clerk, caja))
        return
      }
      // A service: it becomes a ticket; the clerk is free to help others meanwhile.
      jobs.push({ customer, kind: JOB_KIND[want.type], status: 'todo' })
      customer.state = 'ticket'
      card.close()
      transaction = null
      clerk.say(randomLine(CLERK_ACCEPT), 2)
    } else if (action.type === 'reject') {
      // Clerk apologizes for the reason, the customer answers and leaves.
      customer.state = 'served'
      customer.setEmote(null)
      card.close()
      clerk.say(want.answer ?? randomLine(CLERK_SORRY[rejectReason(want)]), 2.2)
      later(1.4, () => speech.say(customer, randomLine(REJECTED), 2.5))
      later(2.6, () => customer.leave())
      transaction = null
    } else if (action.type === 'sell') {
      // Not enough? Sell what there is; the customer takes it.
      const qty = Math.min(want.qty, action.item.stock)
      action.item.stock -= qty
      transaction = null
      card.close()
      if (qty < want.qty) speech.say(customer, randomLine(PARTIAL_OK), 2)
      finish(customer, qty * action.item.price)
    }
  }

  // What the shop can do with the machines it has placed.
  const hasColorCopier = () => machines.working('copier').some((e) => MACHINES[e.type].color)
  const has = (kind) => machines.working(kind).length > 0 // broken machines don't count
  const hasPrinting = () => has('pc') && has('printer')
  // Services the shop can offer now (customers ask for those more often).
  const canDo = (type) =>
    ({ consola: consolas.stations().length > 0 && clock.hours < LAST_INTERNET, recarga: Object.keys(shop.phones).length > 0, internet: has('ciber') && has('pc') && clock.hours < LAST_INTERNET, impresion: hasPrinting(), escaneo: has('scanner') && has('pc'), encuadernado: has('binder'), empastado: has('hardcover'), ploteo: has('plotter') && has('pc') })[type] ?? false

  // Printers that can do this job (the Chinese one is B/N only).
  const printersFor = (want) => machines.working('printer').filter((e) => !want.color || MACHINES[e.type].color)

  const servicePrice = (want) =>
    want.type === 'escaneo' ? want.pages * SCAN_PRICE : want.type === 'encuadernado' ? bindPrice(want.pages) : want.type === 'empastado' ? hardcoverPrice(want.pages) : want.qty * PLOT_PRICE[want.kind]

  // null if the shop can take the job, or why not (shown on the card).
  // The kind of machine a request needs, and whether every one of those is broken.
  const NEEDS = { copia: 'copier', impresion: 'printer', escaneo: 'scanner', encuadernado: 'binder', empastado: 'hardcover', ploteo: 'plotter' }
  const allBroken = (want) => {
    const kind = NEEDS[want.type]
    return kind && machines.ofKind(kind).length > 0 && !has(kind)
  }

  function whyNot(want) {
    if (want.type === 'raro') return 'Ahí sí no le puedo ayudar.'
    if (want.type === 'servicio') return 'Todavía no hago eso.'
    if (want.type === 'consola' && !consolas.stations().length) return 'Ocupa una consola.'
    if (want.type === 'consola' && want.model && !consolas.stations().some((e) => e.type === want.model)) return `Ocupa un ${CONSOLAS[want.model].name}.`
    if (want.type === 'consola' && !consolas.free(want.model).length) return 'Están todas ocupadas.'
    if (want.type === 'recarga' && !shop.phones[want.carrier]) return `Ocupa un teléfono ${CARRIERS[want.carrier].name}.`
    if (want.type === 'recarga' && shop.phones[want.carrier].saldo < want.price) return 'No alcanza el saldo.'
    if (allBroken(want)) return 'La máquina está arruinada.'
    if (want.type === 'internet' && !(has('ciber') && has('pc'))) return 'Ocupa computadora y compus.'
    if (want.type === 'internet' && !ciber.free().length) return 'Están todas ocupadas.'
    if (want.type === 'empastado' && !canDo('empastado')) return 'Ocupa una empastadora.'
    if (want.type === 'copia' && !machines.ofKind('copier').length) return 'No hay fotocopiadora en la tienda.'
    if (want.type === 'copia' && want.color && !hasColorCopier()) return 'Ocupa una copiadora a color.'
    if (want.type === 'copia' && !machines.working('copier').some((e) => fitsCopy(MACHINES[e.type], { ...want, color: false }))) return 'Ocupa una copiadora tamaño oficio.'
    if (want.type === 'impresion' && !hasPrinting()) return 'Ocupa computadora e impresora.'
    if (want.type === 'impresion' && !printersFor(want).length) return 'Ocupa impresora a color.'
    if (want.type === 'escaneo' && !canDo('escaneo')) return 'Ocupa escáner y computadora.'
    if (want.type === 'encuadernado' && !canDo('encuadernado')) return 'Ocupa una encuadernadora.'
    if (want.type === 'ploteo' && !canDo('ploteo')) return 'Ocupa plotter y computadora.'
    if (noPaperFor(want)) return PAPER_TYPES[noPaperFor(want)].none
    if (noInkFor(want)) return noInkText(noInkFor(want))
    return null
  }

  function rejectReason(want) {
    if (want.type === 'servicio') return 'servicio'
    if (want.type === 'recarga') return shop.phones[want.carrier] ? 'sinSaldo' : 'sinTelefono'
    if (want.type === 'consola') return consolas.stations().some((e) => consolaFits(e, want)) ? 'consolaOcupada' : 'sinConsola'
    if (allBroken(want)) return 'arruinada'
    if (want.type === 'internet') return !(has('ciber') && has('pc')) ? 'sinCiber' : ciber.free().length ? 'otro' : 'ciberLleno'
    if (want.type === 'empastado' && !canDo('empastado')) return 'sinEmpastado'
    if (want.type === 'impresion' && !hasPrinting()) return 'sinImpresora'
    if (want.type === 'impresion' && !printersFor(want).length) return 'sinColorImpresora'
    if (want.type === 'escaneo' && !canDo('escaneo')) return 'sinEscaner'
    if (want.type === 'encuadernado' && !canDo('encuadernado')) return 'sinEncuadernadora'
    if (want.type === 'ploteo' && !canDo('ploteo')) return 'sinPlotter'
    if (want.type === 'copia' && want.color && !hasColorCopier()) return 'sinColor'
    if (want.type === 'copia' && !machines.working('copier').some((e) => fitsCopy(MACHINES[e.type], { ...want, color: false }))) return 'sinOficio'
    if (noPaperFor(want)) return 'sinPapel'
    if (noInkFor(want)) return 'sinTinta'
    if (want.type !== 'compra') return 'otro'
    const item = shop.inventory.find((i) => i.id === want.item)
    if (!item) return 'noVende'
    if (item.stock === 0) return 'agotado'
    if (item.stock < want.qty) return 'insuficiente'
    return 'otro'
  }

  // Customer pays, both say thanks, customer leaves.
  // ---- Payment ----------------------------------------------------------------
  // Cash is handed over on the spot and stays in the clerk's hand until you tap the register
  // to deposit it. Some adults pay by card: both go to the register for the bank's POS.
  let cashInHand = 0
  const DRAWER_TIME = 0.8
  let drawerOpen = 0 // seconds the register drawer stays open after a deposit
  let cardPayment = null // { customer, amount }: walking to the register to pay by card
  const floaters = [] // "+L 25" rising over someone: { text, x, y (room pixels), t }
  const caja = room.objects.find((o) => o.id === 'caja')

  function floatText(text, x, y, color = 'y') {
    floaters.push({ text, x, y, color, t: 1.4 })
  }

  function finish(customer, amount) {
    customer.state = 'served'
    customer.setEmote(null)
    countServed(customer)
    if (!customer.student && amount > CARD_MIN && !cardPayment && Math.random() < CARD_CHANCE) return askCard(customer, amount)
    const { px, py } = clerk.pixel()
    if (amount > 0) {
      cashInHand += amount
      sfx('coin')
      floatText(`+L${amount}`, px + 8, py + 2)
    }
    // Good karma: now and then they leave the change.
    if (amount >= 10 && !customer.student && !customer.story && karmaTier() === 'buena' && Math.random() < 0.15) {
      const tip = 2 + Math.floor(Math.random() * 4)
      cashInHand += tip
      speech.say(customer, randomLine(TIP_LINES), 2)
      later(0.6, () => floatText(`+L${tip}`, px + 8, py - 6, 'v'))
    }
    goodbye(customer)
  }

  // ☰ → Historia's numbers: customers served and their jobs.
  function countServed(customer) {
    customersToday++
    shop.stats.customers++
    const type = customer.request?.type
    if (type) shop.stats.jobs[type] = (shop.stats.jobs[type] ?? 0) + 1
  }

  function goodbye(customer) {
    // A jar of bobaloos in the shop: some take one (students more often), L2 into the clerk's hand.
    const jar = placedOf('bobaloos')[0]
    if (jar && Math.random() < (customer.student ? 0.5 : 0.25)) {
      speech.say(customer, randomLine(customer.student ? STUDENT_BOBALOO_LINES : BOBALOO_LINES), 2)
      cashInHand += BOBALOO_PRICE
      sfx('coin')
      const { x, y } = room.objectPixel(machines.objectOf(jar), { x: 0, y: 0 })
      floatText(`+L${BOBALOO_PRICE}`, x + 7, y + 2)
    }
    // Thanks: shy with bad karma, warm with good (the regulars say their own).
    const tier = customer.story ? 'normal' : karmaTier()
    speech.say(customer, randomLine(tier === 'mala' ? SHY_THANKS : tier === 'buena' && Math.random() < 0.5 ? WARM_THANKS : CUSTOMER_THANKS), 2)
    later(1, () => clerk.say(randomLine(CLERK_THANKS), 2))
    later(1.6, () => customer.leave())
  }

  // Tap the register: the cash in hand goes into the drawer (and the top bar).
  function deposit() {
    if (!cashInHand) return
    sfx('clin')
    shop.money += cashInHand
    hud.gain(cashInHand)
    const { x, y } = room.objectPixel(caja, { x: 0, y: 0 })
    floatText('¡Clin!', x + 12, y - 18, 'w')
    drawerOpen = DRAWER_TIME
    cashInHand = 0
  }

  // "¿Le puedo pagar con tarjeta?": both walk to the register (customer in front, clerk behind).
  function askCard(customer, amount) {
    returnMop()
    chore = null
    cardPayment = { customer, amount }
    customer.state = 'paying'
    speech.say(customer, randomLine(CARD_ASK), 2)
    later(1.2, () => {
      clerk.say(randomLine(CARD_OK), 2)
      if (cardPayment) cardPayment.walking = true
      walkToRegister(customer)
      clerk.goTo(room.accessTiles(caja), () => onInteract(clerk, caja))
    })
  }

  const walkToRegister = (customer) => customer.goTo(room.accessTiles({ ...caja, use: ['down'] }), () => tryCardPayment())
  const atRegister = (c, side) => room.accessTiles({ ...caja, use: [side] }).some((t) => t.x === c.tile.x && t.y === c.tile.y)

  // Starts the POS once both are at the register.
  function tryCardPayment() {
    const p = cardPayment
    if (!p || minigame || p.customer.busy || clerk.busy || !atRegister(p.customer, 'down') || !atRegister(clerk, 'up')) return
    // You type the amount: too much won't go through, too little does (and the shop loses it).
    crumb('abre CardPayment')
    minigame = createCardPayment(screen, {
      amount: p.amount,
      register: p.customer.register, // how they complain if charged too much
      feeRate: CARD_FEE,
      onDone: (charged, fee) => {
        minigame = null
        cardPayment = null
        shop.money += charged - fee
        hud.gain(charged - fee)
        deposit() // he's at the register anyway
        if (charged >= p.amount) return goodbye(p.customer)
        speech.say(p.customer, randomLine(UNDERCHARGED), 2)
        later(1.2, () => p.customer.leave())
        later(1.8, () => clerk.say(toClerk(randomLine(CLERK_MAJE)), 2))
      },
    })
  }

  // ---- Recargas ------------------------------------------------------------------
  // Accepted: the clerk goes to the register, where the carriers' phones are, and sends it.
  // Sent right: the customer pays. Sent wrong (number, amount or package): the saldo is gone
  // anyway, the customer complains, and half of them ask to try again (paying only for the
  // good one) while the other half leave annoyed without paying.
  let recarga = null // { customer }: waiting for the clerk at the register

  function startRecarga() {
    const r = recarga
    if (!r || minigame) return
    const { customer } = r
    const want = customer.request
    crumb('abre RecargaGame')
    minigame = createRecargaGame(screen, {
      want,
      phones: shop.phones,
      onDone: (sent) => {
        minigame = null
        shop.phones[sent.carrier].saldo -= sent.amount
        const right = sent.carrier === want.carrier && sent.number === want.number && sent.amount === want.amount && (sent.paquete ?? null) === (want.paquete ?? null)
        if (right) {
          recarga = null
          return finish(customer, want.price)
        }
        const kid = customer.student
        customer.setEmote('angry')
        speech.say(customer, randomLine(kid ? STUDENT_WRONG_LINES : WRONG_LINES), 2.5)
        later(1, () => clerk.say(randomLine(CLERK_OOPS), 1.8))
        if (Math.random() < 0.5) {
          later(2.2, () => speech.say(customer, randomLine(kid ? STUDENT_RETRY_LINES : RETRY_LINES), 2.2))
          later(3.4, () => {
            customer.setEmote(null)
            clerk.say(randomLine(CLERK_RETRY), 2)
          })
          later(4.4, () => startRecarga())
        } else {
          recarga = null
          customer.state = 'served'
          later(2.2, () => speech.say(customer, randomLine(kid ? STUDENT_LEAVE_LINES : LEAVE_LINES), 2.5))
          later(3.6, () => customer.leave())
        }
      },
    })
  }

  // Surtir → Mejoras → Recargas: a carrier's phone, and saldo for it (with the discount).
  function buyPhone(carrier) {
    if (shop.phones[carrier] || shop.money < PHONE_PRICE) return
    shop.money -= PHONE_PRICE
    equipment += PHONE_PRICE
    hud.spend(PHONE_PRICE)
    shop.phones[carrier] = { saldo: 0 }
    hud.toast(`¡Teléfono ${CARRIERS[carrier].name}! Cárguele saldo.`)
  }
  function buySaldo(carrier, face) {
    const cost = saldoCost(face)
    if (!shop.phones[carrier] || shop.money < cost) return
    shop.money -= cost
    hud.spend(cost)
    shop.phones[carrier].saldo += face
    hud.toast(`+L${face} de saldo ${CARRIERS[carrier].name}`)
  }

  // free: on the house (a story decision); double: the Licenciado pays twice.
  const jobPrice = (want) =>
    want.free ? 0 : Math.round((want.half ? 0.5 : 1) * (want.double ? 2 : 1) * (want.type === 'copia' ? copyJobPrice(want) : want.type === 'impresion' ? want.pages * PRINT_PRICE[want.color ? 'color' : 'bn'] : servicePrice(want)))

  // Hand a finished job (in the clerk's hands) to its customer.
  function deliver(job) {
    jobs.splice(jobs.indexOf(job), 1)
    finish(job.customer, jobPrice(job.customer.request))
  }

  // A finished job goes into the clerk's hands.
  function hold(job, line = '¡Listo!') {
    job.status = 'held'
    clerk.say(`${line} Es de ${job.customer.name}.`, 2)
  }

  const nextJob = (kind, fits = () => true) => jobs.find((j) => j.kind === kind && j.status === 'todo' && fits(j))

  // Copier: set it up (minigame). It then copies by itself; two-sided on a copier without
  // dúplex stays hands-on (all the fronts, the copies back in by hand, all the backs), so it ends
  // with the copies in your hands.
  function startCopying(job, entry) {
    const model = MACHINES[entry.type]
    const { qty, color, twoSided, doc } = job.customer.request
    const handsOn = twoSided && !model.duplex
    const p = paperFor(job.customer.request)
    if (!paperLeft(entry, p)) return feedPaper(entry, [p], () => startCopying(job, entry)) // empty tray: paper first
    if (refillFor(entry, job.customer.request, () => startCopying(job, entry))) return // not enough toner: that first
    crumb('abre CopierGame')
    minigame = createCopierGame(screen, {
      qty,
      color,
      twoSided,
      doc,
      model,
      worn: entry.wear >= WARN_AT, // streaky copies
      autoRun: !handsOn,
      paper: paperOf(entry),
      ink: inkGauges(entry),
      // Hands-on: a sheet per front; out of paper, it stops there and switches to feeding.
      takeSheet: () => (paperLeft(entry, p) > 0 ? (entry.paper[p]--, true) : false),
      onNoPaper: () => {
        const game = minigame
        minigame = null
        entry.job = job
        job.status = 'working'
        outOfPaper(entry, p, game)
      },
      onDone: () => {
        minigame = null
        if (handsOn) {
          useInk(entry, job.customer.request)
          hold(job)
          useMachine(entry)
          return
        }
        const run = copyRun(job.customer.request, model)
        startMachine(entry, job, run.total, run)
      },
    })
  }

  // How a copier shows it's copying by itself: one sweep of light per copied side.
  function copyRun({ qty, color, twoSided }, model) {
    const passes = qty * (twoSided ? 2 : 1)
    const perCopy = twoSided ? 1.6 : color ? 0.6 : 0.35
    return { kind: 'copy', passes, total: Math.max((qty * perCopy) / model.speed, passes * MIN_SWEEP), t: 0 }
  }
  // Printing: one sheet coming out per page.
  const printRun = (pages, speed = 1) => ({ kind: 'print', passes: pages, total: (pages * PRINT_SECONDS_PER_PAGE) / speed, t: 0 })
  // Single printers print at their model's speed; the all-in-ones' speed is for copying.
  const printSpeed = (entry) => (MACHINES[entry.type].kind === 'printer' ? MACHINES[entry.type].speed ?? 1 : 1)
  // What to draw on a machine now (the test mode shows its own runs while the real ones freeze).
  const runOf = (entry) => (test?.on ? entry.testRun : entry.status === 'working' || entry.status === 'printing' ? entry.run : null)
  const sweep = (run) => (run.t / run.total) * run.passes - Math.floor((run.t / run.total) * run.passes)

  // A machine working by itself on a job until it's ready to collect.
  function startMachine(entry, job, seconds, run = null) {
    entry.run = run
    const kind = MACHINES[entry.type].kind
    sfx(job.kind === 'copy' ? 'copier' : kind === 'hardcover' ? 'punch' : 'printer')
    entry.status = kind === 'printer' || (kind === 'multi' && job.kind === 'print') ? 'printing' : 'working'
    entry.job = job
    entry.timeLeft = seconds
    job.status = 'working'
    // Copies, prints and plots use paper as they go (see updateMachines).
    const p = paperFor(job.customer.request)
    entry.feed = p && ['copy', 'print', 'plot'].includes(job.kind) ? { paper: p, sheets: sheetsFor(job.customer.request), used: 0, total: seconds } : null
    if (['copy', 'print', 'plot'].includes(job.kind) && !job.inked) useInk(entry, job.customer.request) // a job's ink goes as it starts (prints: as they're sent)
  }

  // ---- Paper (data/paper.js): each machine's trays, feeding them, running out ---------------
  // The machine's trays, every paper it takes listed (in order, for the gauges).
  function paperOf(entry) {
    entry.paper ??= {}
    for (const p of papersOf(MACHINES[entry.type])) entry.paper[p] ??= 0
    return entry.paper
  }
  const stockOf = (p) => shop.inventory.find((i) => i.id === PAPER_TYPES[p].item)
  // Feed these papers (a resma or roll from stock each); then(). False if there's none in stock.
  function feedPaper(entry, papers, then) {
    const ok = papers.filter((p) => stockOf(p).stock > 0)
    if (!ok.length) {
      clerk.say(PAPER_TYPES[papers[0]].missing, 2.4)
      return false
    }
    crumb('abre PaperFeed')
    minigame = createPaperFeed(screen, {
      feeds: ok,
      levels: paperOf(entry),
      model: MACHINES[entry.type],
      onLoad: (p) => {
        stockOf(p).stock--
        entry.paper[p] = PAPER_TYPES[p].cap
      },
      onDone: () => {
        minigame = null
        then?.()
      },
    })
    return true
  }
  // Ran out with work to do: it stops (red paper icon) until fed. game: a hands-on copier
  // minigame to go back to. With paper in stock it switches to feeding right away.
  function outOfPaper(entry, p, game = null) {
    entry.stall = { paper: p, status: entry.status, game }
    entry.status = 'noPaper'
    sfx('nope')
    hud.toast(`¡${MACHINES[entry.type].name}: ${PAPER_TYPES[p].out}!`)
    if (game) feedPaper(entry, [p], () => resumePaper(entry))
  }
  function resumePaper(entry) {
    const s = entry.stall
    entry.stall = null
    if (s.game) {
      // Back to the copier, right where it stopped.
      entry.status = 'idle'
      entry.job.status = 'todo'
      entry.job = null
      minigame = s.game
      return
    }
    entry.status = s.status
    sfx(entry.job.kind === 'copy' ? 'copier' : 'printer')
  }
  // Tapping a machine with nothing to do: feed the paper that's low, then refill the ink that's
  // low (or short for a waiting job), with stock. Returns true if it did something about them;
  // false to go on to maintenance.
  function feedIfLow(entry) {
    const model = MACHINES[entry.type]
    const lowPaper = papersOf(model).filter((p) => isLow(entry, p))
    const paperIn = lowPaper.filter((p) => stockOf(p).stock > 0)
    if (paperIn.length) return feedPaper(entry, paperIn)
    const lowInk = inksToFill(entry)
    const inkIn = lowInk.filter((c) => inkStock(entry, c).stock > 0)
    if (inkIn.length) return feedInk(entry, inkIn)
    if (!lowPaper.length && !lowInk.length) return false
    if (entry.wear >= MIN_WEAR_TO_SERVICE && MAINTENANCE_TASKS[model.kind]) return false
    clerk.say(lowPaper.length ? PAPER_TYPES[lowPaper[0]].missing : missingInk(inkItem(model, lowInk[0])), 2.4)
    return true
  }
  // The paper a request needs is gone: none loaded in any machine that could do it, none in stock.
  function noPaperFor(want) {
    const p = paperFor(want)
    if (!p || stockOf(p).stock > 0) return null
    const able = ableFor(want)
    return able.length && !able.some((e) => paperLeft(e, p) > 0) ? p : null
  }
  // The working machines that could do a copy, print or plot request.
  const ableFor = (want) =>
    want.type === 'copia' ? machines.working('copier').filter((e) => fitsCopy(MACHINES[e.type], want)) : want.type === 'impresion' || (want.type === 'internet' && want.pages) ? printersFor(want) : want.type === 'ploteo' ? machines.working('plotter') : []
  // A job that can't go on: its machine (or every machine for it) is out of its paper, and there's none in stock.
  function paperStuck(job) {
    const p = paperFor(job.customer.request)
    if (!p || stockOf(p).stock > 0) return false
    const at = machineOf(job)
    if (at) return at.status === 'noPaper'
    return job.status === 'todo' && Boolean(noPaperFor(job.customer.request))
  }

  // ---- Ink (data/ink.js): each machine's gauges, refilling them, what a job takes ------------
  function inkOf(entry) {
    entry.ink ??= {}
    for (const c of inksOf(MACHINES[entry.type])) entry.ink[c] ??= 0
    return entry.ink
  }
  // For the minigames' gauges: null if it takes no ink.
  const inkGauges = (entry) => (inkKind(MACHINES[entry.type]) ? { levels: inkOf(entry), colors: inksOf(MACHINES[entry.type]), label: INKS[inkKind(MACHINES[entry.type])].label } : null)
  const inkStock = (entry, c) => shop.inventory.find((i) => i.id === inkItem(MACHINES[entry.type], c))
  const needOf = (entry, want) => inkNeed(want, MACHINES[entry.type])
  // Refill these inks (an item from stock each); then(). False if there's none in stock.
  function feedInk(entry, colors, then) {
    const model = MACHINES[entry.type]
    const ok = colors.filter((c) => inkStock(entry, c).stock > 0)
    if (!ok.length) {
      clerk.say(missingInk(inkItem(model, colors[0])), 2.4)
      return false
    }
    crumb('abre InkFeed')
    minigame = createInkFeed(screen, {
      kind: inkKind(model),
      colors: ok,
      levels: inkOf(entry),
      model,
      onLoad: (c) => {
        inkStock(entry, c).stock--
        entry.ink[c] = 100
      },
      onDone: () => {
        minigame = null
        then?.()
      },
    })
    return true
  }
  // Before a job: if this machine hasn't enough ink for all of it, refill what's short (then
  // the job goes on). True if it had to stop for that (refilling, or no ink in stock).
  function refillFor(entry, want, then) {
    inkOf(entry)
    const short = shortOf(entry, needOf(entry, want))
    if (!short.length) return false
    feedInk(entry, short, then)
    return true
  }
  function useInk(entry, want) {
    const need = needOf(entry, want)
    if (!need) return
    inkOf(entry)
    for (const c in need) entry.ink[c] = Math.max(0, entry.ink[c] - need[c])
  }
  // Could this machine take this job (copies, prints, plots)?
  const takes = (entry, job) => {
    const kind = MACHINES[entry.type].kind
    return (job.kind === 'copy' && (kind === 'copier' || kind === 'multi')) || (job.kind === 'print' && (kind === 'printer' || kind === 'multi')) || (job.kind === 'plot' && kind === 'plotter')
  }
  // The inks to refill when the machine is tapped: low ones, and any it's short of for a waiting job.
  function inksToFill(entry) {
    const need = new Set(inksOf(MACHINES[entry.type]).filter((c) => isLowInk(entry, c)))
    for (const j of jobs) if (j.status === 'todo' && takes(entry, j)) for (const c of shortOf(entry, needOf(entry, j.customer.request))) need.add(c)
    return [...need]
  }
  // The ink a request needs is gone: no machine that could do it has enough, and what's short
  // isn't in stock. The missing item's id, or null.
  function noInkFor(want) {
    const able = ableFor(want)
    if (!able.length) return null
    let missing = null
    for (const e of able) {
      const short = shortOf(e, needOf(e, want))
      const gone = short.filter((c) => !(inkStock(e, c).stock > 0))
      if (!gone.length) return null
      missing ??= inkItem(MACHINES[e.type], gone[0])
    }
    return missing
  }
  const inkStuck = (job) => job.status === 'todo' && ['copy', 'print', 'plot'].includes(job.kind) && Boolean(noInkFor(job.customer.request))

  // ---- Print queue: printers (and all-in-ones) take up to PRINT_QUEUE jobs, printed one after
  // another; finished prints pile up in the tray (entry.done) until collected. The Chinese
  // printer has no queue: busy until its prints are collected.
  const PRINT_QUEUE = 3
  const printLoad = (e) => (e.job ? 1 : 0) + (e.queue?.length ?? 0)
  function canQueue(e) {
    if (e.status === 'broken' || (e.job && e.job.kind !== 'print')) return false // an all-in-one busy copying
    if (MACHINES[e.type].brand === 'barata') return e.status === 'idle'
    return printLoad(e) < PRINT_QUEUE
  }
  // The printer for this job: the least busy, one with enough ink first, then the fastest.
  const freePrinter = (want) =>
    printersFor(want)
      .filter(canQueue)
      .sort((a, b) => printLoad(a) - printLoad(b) || !shortOf(b, needOf(b, want)).length - !shortOf(a, needOf(a, want)).length || printSpeed(b) - printSpeed(a))[0]
  // Why no printer can take it now.
  const printerBusy = (want) => (printersFor(want).some((e) => printLoad(e) >= PRINT_QUEUE) ? 'La cola de la impresora está llena.' : 'La impresora está ocupada.')
  // Send a print job: its ink goes now; it prints right away, or waits its turn in the queue.
  function sendToPrinter(printer, job) {
    useInk(printer, job.customer.request)
    job.inked = true
    printer.queue ??= []
    printer.done ??= []
    if (!printer.job) return printNext(printer, job)
    printer.queue.push(job)
    job.status = 'queued'
    clerk.say('Va en cola.', 1.6)
  }
  // Start this job (or the next in the queue); with nothing left it waits to be collected (or idles).
  function printNext(printer, job = printer.queue?.shift()) {
    if (job) {
      const run = printRun(job.customer.request.pages, printSpeed(printer))
      return startMachine(printer, job, run.total, run)
    }
    printer.job = null
    printer.run = null
    printer.feed = null
    printer.status = printer.done?.length ? 'ready' : 'idle'
  }
  // The machine a job is at: being worked on, waiting in a print queue or finished in a tray.
  const machineOf = (job) => shop.machines.find((e) => e.job === job || e.queue?.includes(job) || e.done?.includes(job))
  // A printer broke with work left: its current and queued prints go back to their tickets.
  function dropPrintQueue(entry) {
    for (const j of [entry.job, ...(entry.queue ?? [])]) if (j?.kind === 'print' && jobs.includes(j)) Object.assign(j, { status: 'todo', inked: false })
    entry.queue = []
    entry.job = null
    entry.run = null
    entry.feed = null
    entry.stall = null
  }

  const pcTime = () => formatTime(clock.hours).split(' ')[0] // on the PC's taskbar

  // The Chinese compu boots every time.
  function bootPc(entry, run) {
    if (!MACHINES[entry.type].slow) return run()
    crumb('abre PcBoot')
    minigame = createPcBoot(screen, {
      onDone: () => {
        minigame = null
        run()
      },
    })
  }

  // PC → printer: the printer prints by itself and the prints wait in its tray.
  function startPrinting(job) {
    const printer = freePrinter(job.customer.request)
    if (!printer) return clerk.say(printerBusy(job.customer.request), 2)
    if (refillFor(printer, job.customer.request, () => startPrinting(job))) return // its ink first
    const { pages, color, file } = job.customer.request
    crumb('abre PrintGame')
    minigame = createPrintGame(screen, {
      file,
      pages,
      color,
      paper: { p: 'carta', n: paperLeft(printer, 'carta') },
      ink: inkGauges(printer),
      time: pcTime(),
      onDone: () => {
        minigame = null
        if (!jobs.includes(job)) return
        const to = printer.status !== 'broken' ? printer : freePrinter(job.customer.request)
        if (to) sendToPrinter(to, job)
        else clerk.say(printerBusy(job.customer.request), 2)
      },
    })
  }

  // Scanner and binder: hands-on; the finished job ends in the clerk's hands.
  function startMinigame(create, job, entry) {
    crumb(`abre minijuego de ${entry.type} (${job.kind})`)
    minigame = create(screen, {
      pages: job.customer.request.pages,
      model: MACHINES[entry.type],
      time: pcTime(),
      onDone: () => {
        minigame = null
        hold(job)
        useMachine(entry)
      },
    })
  }

  // Empastadora: glue, cover and gold stamp by hand, then the press finishes it alone (2 s).
  const PRESS_SECONDS = 2
  function startCovering(job, entry) {
    const { pages, cover } = job.customer.request
    crumb('abre CoverGame')
    minigame = createCoverGame(screen, {
      pages,
      color: cover ?? 'azul',
      onDone: () => {
        minigame = null
        startMachine(entry, job, PRESS_SECONDS)
      },
    })
  }

  // PC → plotter: send the file; at the plotter load the roll and press Imprimir; it prints by itself.
  function sendToPlotter(job) {
    const plotter = machines.working('plotter').find((p) => p.status === 'idle')
    if (!plotter) return clerk.say('El plotter está ocupado.', 2)
    const { kind, qty, file } = job.customer.request
    crumb('abre PrintGame')
    minigame = createPrintGame(screen, {
      file,
      pages: qty,
      color: kind === 'lona',
      device: 'Plotter',
      time: pcTime(),
      summary: kind === 'plano' ? `${qty} ${qty === 1 ? 'plano' : 'planos'}` : '1 lona',
      paper: { p: paperFor(job.customer.request), n: paperLeft(plotter, paperFor(job.customer.request)) },
      ink: inkGauges(plotter),
      onDone: () => {
        minigame = null
        plotter.status = 'queued'
        plotter.job = job
        job.status = 'queued'
      },
    })
  }

  function startPlotting(plotter) {
    const job = plotter.job
    const { kind, qty } = job.customer.request
    const p = paperFor(job.customer.request)
    if (!paperLeft(plotter, p)) return feedPaper(plotter, [p], () => startPlotting(plotter)) // no roll: load it first
    if (refillFor(plotter, job.customer.request, () => startPlotting(plotter))) return // then its ink
    crumb('abre PlotGame')
    minigame = createPlotGame(screen, {
      kind,
      qty,
      mode: 'load',
      paper: paperOf(plotter),
      ink: inkGauges(plotter),
      onDone: () => {
        minigame = null
        startMachine(plotter, job, PLOT_SECONDS[kind] * qty)
      },
    })
  }

  // Take a finished job out of a machine (the plotter's sheet is rolled up first).
  function collect(entry) {
    if (entry.done?.length) return collectPrints(entry)
    const job = entry.job
    const done = () => {
      entry.job = null
      entry.status = 'idle'
      hold(job)
      useMachine(entry) // the job is over for this machine
    }
    if (MACHINES[entry.type].kind !== 'plotter') return done()
    const { kind, qty } = job.customer.request
    crumb('abre PlotGame')
    minigame = createPlotGame(screen, {
      kind,
      qty,
      mode: 'roll',
      paper: paperOf(entry),
      ink: inkGauges(entry),
      onDone: () => {
        minigame = null
        done()
      },
    })
  }

  // "Ana", "Ana y Beto", "Ana, Beto y Caro"
  const listNames = (names) => (names.length < 2 ? names[0] : `${names.slice(0, -1).join(', ')} y ${names.at(-1)}`)
  // Take every finished print out of the tray at once (the printer goes on with its queue).
  function collectPrints(entry) {
    const done = entry.done.splice(0).filter((j) => jobs.includes(j))
    for (const j of done) j.status = 'held'
    if (done.length) clerk.say(`¡Listo! ${done.length === 1 ? 'Es' : 'Son'} de ${listNames(done.map((j) => j.customer.name))}.`, 2.2)
    if (!entry.job) entry.status = 'idle'
    for (let i = 0; i < done.length && entry.status !== 'broken'; i++) useMachine(entry) // each print job wears it
    if (entry.status === 'broken') dropPrintQueue(entry) // what was left goes back to its tickets
  }

  // Machines working by themselves count down; then the job waits to be collected.
  function updateMachines(dt) {
    for (const e of shop.machines) {
      if (e.status !== 'working' && e.status !== 'printing') continue
      // A sheet (or a length of roll) as each one starts; none left: it stops there.
      const f = e.feed
      if (f) {
        const due = Math.min(f.sheets, Math.floor(((f.total - e.timeLeft) / f.total) * f.sheets) + 1)
        while (f.used < due && paperLeft(e, f.paper) > 0) {
          e.paper[f.paper]--
          f.used++
        }
        if (f.used < due) {
          outOfPaper(e, f.paper)
          continue
        }
      }
      if (e.run) e.run.t = Math.min(e.run.total, e.run.t + dt)
      if ((e.timeLeft -= dt) > 0) continue
      sfx('ready')
      e.job.status = 'ready'
      if (e.job.kind === 'print') {
        // Prints pile up in the tray and the next job in the queue starts.
        ;(e.done ??= []).push(e.job)
        e.job = null
        printNext(e)
        continue
      }
      e.status = 'ready'
    }
  }

  function openNextDay() {
    closedCard.hide()
    clock.nextDay()
    moneyAtOpen = shop.money
    equipment = 0
    customersToday = 0
    story.nextDay()
    weather.newDay()
    for (const p of [...shop.machines, ...shop.bodega]) if (p.type === 'planta') p.days = (p.days ?? 0) + 1 // a day without water
    thirsty = false
    hungry = false
    ateHome = false
    sweetTurns = 0
    sweetUntil = 0
    clerk.setEmote(null)
    scheduleNeeds()
    customerTimer = firstGap()
    if (shop.loan?.late >= CALL_DAYS) later(1.5, () => clerk.say(randomLine(BANK_CALL), 4)) // the bank called
    remittance = 0
    scheduleMail()
    if (storyEvent()?.id === 'semanaSanta') later(2.5, () => clerk.say('Semana Santa... qué calmado está todo. Y doña Tita cerró. Menos mal que traje almuerzo.', 5))
    checkPaper()
  }

  // ---- World taps -------------------------------------------------------------

  // Interaction trigger: a character reached an object and is facing it.
  function onInteract(character, object) {
    if (character !== clerk) return
    crumb(`usa ${object.id}${object.machine ? ' (' + object.machine.status + ')' : ''}`)
    if (test?.on) return test.interact(object)
    if (object === boxes) return unpack()
    if (choreInteract(object)) return
    if (object === caja) {
      if (recarga) return startRecarga()
      if (cardPayment) return tryCardPayment()
      if (cashInHand) return deposit()
      return clerk.say(shop.money > 0 ? `Ya hay L${shop.money} en la caja.` : 'La caja está vacía... ¡a vender!', 2)
    }
    const entry = machines.entryOf(object)
    if (!entry) return
    if (entry.status === 'broken') return askRepair(entry)
    // A power cut: only finished work can be picked up.
    if (weather.powerOut() && needsPower(entry) && !(entry.status === 'ready' || entry.done?.length)) return clerk.say(NO_POWER, 1.8)
    if (jobStep(entry)) return
    if (feedIfLow(entry)) return
    offerMaintenance(entry)
  }

  // A job step at this machine: collect finished work, or start the next job it can do.
  // Returns false when there's nothing for it (then it's about maintenance).
  function jobStep(entry) {
    const model = MACHINES[entry.type]
    if (model.kind === 'consola') {
      const s = consolas.of(entry)
      const job = !s && jobs.find((j) => j.kind === 'consola' && j.status === 'todo' && consolaFits(entry, j.customer.request))
      if (s?.state === 'asking') startDial(entry, null, s)
      else if (job) startDial(entry, job)
      else {
        clerk.say(s ? 'Ahí están jugando.' : 'No hay nadie esperando para jugar.', 1.8)
        leaveSeat()
      }
      return true
    }
    if (entry.status === 'ready' || entry.done?.length) {
      collect(entry) // (a printer's finished prints, even while it prints the next ones)
      // Stopped for paper: the same tap goes on to feeding it (if there's some in stock).
      if (entry.status === 'noPaper' && stockOf(entry.stall.paper).stock > 0) feedPaper(entry, [entry.stall.paper], () => resumePaper(entry))
      return true
    }
    if (entry.status === 'working' || entry.status === 'printing') {
      clerk.say('Ya mero termina.', 1.6)
      return true
    }
    if (entry.status === 'noPaper') {
      feedPaper(entry, [entry.stall.paper], () => resumePaper(entry))
      return true
    }
    if (model.kind === 'copier') {
      const job = nextJob('copy', (j) => fitsCopy(model, j.customer.request))
      if (job) startCopying(job, entry)
      else if (nextJob('copy')) clerk.say('Esta no saca a color.', 2)
      else return false
    } else if (model.kind === 'multi') {
      // All-in-one: copies here; scans here too (with the PC); prints are sent from the PC.
      const job = nextJob('copy', (j) => fitsCopy(model, j.customer.request))
      if (job) startCopying(job, entry)
      else if (has('pc') && nextJob('scan')) startMinigame(createScanGame, nextJob('scan'), entry)
      else if (nextJob('copy')) clerk.say('Aquí no cabe tamaño oficio.', 2)
      else return false
    } else if (model.kind === 'pc') {
      // The tapped chip's job first, then the oldest one; with nothing to do, Control Ciber.
      const ofPc = (j) => ['print', 'plot', 'ciber'].includes(j.kind) && j.status === 'todo'
      const job = jobs.includes(chipJob) && ofPc(chipJob) ? chipJob : jobs.find(ofPc)
      chipJob = null
      if (!job && !ciber.compus().length) return false
      bootPc(entry, () => {
        if (!job || job.kind === 'ciber' || job.net) openCiber(job)
        else if (!jobs.includes(job)) return // it's gone
        else if (job.kind === 'print') startPrinting(job)
        else sendToPlotter(job)
      })
    } else if (model.kind === 'plotter' && entry.status === 'queued') startPlotting(entry)
    else if (model.kind === 'scanner' && has('pc') && nextJob('scan')) startMinigame(createScanGame, nextJob('scan'), entry)
    else if (model.kind === 'binder' && nextJob('bind')) startMinigame(createBindGame, nextJob('bind'), entry)
    else if (model.kind === 'hardcover' && nextJob('cover')) startCovering(nextJob('cover'), entry)
    else return false
    return true
  }

  // The best machine of a kind first (the Chinese ones only if there's nothing else).
  const best = (kind) => machines.working(kind).sort((a, b) => (MACHINES[a.type].brand === 'barata') - (MACHINES[b.type].brand === 'barata'))[0]

  let chipJob = null // the last tapped chip's job

  // The machine a job starts at (undefined if it's busy).
  function machineFor(job) {
    const want = job.customer.request
    if (job.kind === 'copy') return machines.working('copier').find((e) => e.status === 'idle' && fitsCopy(MACHINES[e.type], want))
    if (job.kind === 'print' || job.kind === 'plot' || job.kind === 'ciber') return best('pc')
    if (job.kind === 'scan') return best('scanner')
    if (job.kind === 'bind') return best('binder')
    if (job.kind === 'cover') return machines.working('hardcover').find((e) => e.status === 'idle')
    if (job.kind === 'consola') return consolas.free(want.model)[0]
  }

  // Who and what needs the clerk now, with a flashing contour: yellow for the machine a ticket
  // goes to and whoever is waiting, green for who gets the finished job in his hands.
  function guideTargets() {
    if (!helpOn() || test?.on || clock.over && !characters.some((c) => c.request) || signTrip || card.visible || cardPayment || !canSwitchView() || menu.open) return { entries: [], people: [] }
    const entries = new Set()
    const people = []
    for (const j of jobs) {
      if (j.status === 'held') people.push([j.customer, 'x'])
      else if (j.status === 'todo') entries.add(machineFor(j))
      else if (j.status === 'ready' || (j.status === 'queued' && j.kind === 'plot')) entries.add(machineOf(j)) // (not prints waiting their turn)
    }
    for (const e of shop.machines) if (e.status === 'noPaper') entries.add(e)
    entries.delete(undefined)
    if (ciber.sessions.some((s) => s.ask?.kind === 'more' && !s.customer.test) && best('pc')) entries.add(best('pc'))
    // (not whoever is waiting for their sheets to print)
    for (const c of characters) if (c.state === 'waiting' || (c.state === 'toPay' && !jobs.some((j) => j.customer === c))) people.push([c, 'y'])
    return { entries: [...entries], people }
  }

  function drawShopGuide(ctx, cam) {
    if (!flashOn(time)) return
    const { entries, people } = guideTargets()
    for (const e of entries) {
      const o = machines.objectOf(e)
      const { x, y } = room.objectPixel(o, cam)
      drawSprite(ctx, outlineOf(room.spriteOf(o), 'y'), x - 2, y - 2)
    }
    for (const [c, color] of people) c.drawOutline(ctx, cam, color)
  }

  // Walk to the nearest side an object is used from, then face it and interact. A console
  // station is used from its seat (so stations can stand side by side along a wall): the clerk
  // steps onto it, the one seat he may enter (clerk.seat), and off again when he's done; with
  // someone playing there, from beside them.
  function useObject(o) {
    clerk.seat = null
    const entry = o.machine
    if (entry && MACHINES[entry.type].kind === 'consola') {
      const seat = chairOf(entry)
      const face = compuFacing(entry)
      const taken = characters.some((c) => c !== clerk && c.occupies(seat.x, seat.y))
      if (!taken) {
        clerk.seat = seat
        return clerk.goTo([{ ...seat, face }], () => onInteract(clerk, o))
      }
      const beside = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: seat.x + dx, y: seat.y + dy, face })).filter((t) => !room.isSolid(t.x, t.y))
      return clerk.goTo([...room.accessTiles(o), ...beside], () => onInteract(clerk, o))
    }
    clerk.goTo(room.accessTiles(o), () => onInteract(clerk, o))
  }
  // Off a station's seat (after setting its time), so whoever plays can sit.
  function leaveSeat() {
    const seat = clerk.seat
    if (!seat || clerk.tile.x !== seat.x || clerk.tile.y !== seat.y) return void (clerk.seat = null)
    // Off the seat and out of the way: a tile next to a seat may be the only way onto it (the
    // player about to sit there), so he keeps going until he's next to none (and isn't in front of
    // the glass cases or at the door either).
    const chairs = shop.machines.filter((e) => MACHINES[e.type].place === 'ciber').map((e) => chairOf(e))
    const nearChair = (x, y) => chairs.some((c) => Math.abs(c.x - x) + Math.abs(c.y - y) <= 1)
    const free = (x, y) => !room.isSolid(x, y) && !world.isBlocked(x, y, clerk)
    const away = []
    for (let y = 7; y < room.rows - 1; y++) for (let x = 0; x < room.cols; x++) if (free(x, y) && !nearChair(x, y)) away.push({ x, y }) // not the customers' row 6 nor the door's row
    const off = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([dx, dy]) => ({ x: seat.x + dx, y: seat.y + dy })).filter((t) => free(t.x, t.y))
    clerk.goTo(away.length ? away : off.length ? off : [seat], () => (clerk.seat = null))
  }

  // Tapping a chip: send the clerk where that job needs him next.
  function goToJob(job) {
    chipJob = job
    if (job.status === 'held') return helpCustomer(job.customer)
    const at = (entry) => entry && useObject(machines.objectOf(entry))
    if (job.status !== 'todo') return at(machineOf(job))
    at(machineFor(job))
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
      sfx('boom')
      later(0.4, () => clerk.say('¡Púchica, se arruinó la máquina!', 2.5))
    }
  }

  function offerMaintenance(entry) {
    const tasks = MAINTENANCE_TASKS[MACHINES[entry.type].kind]
    if (!tasks) return
    if (entry.wear < MIN_WEAR_TO_SERVICE) return clerk.say(inksOf(MACHINES[entry.type]).length ? 'Tiene papel, tinta y está bien.' : papersOf(MACHINES[entry.type]).length ? 'Todavía tiene papel y está bien.' : 'Todavía está bien.', 1.6)
    const kit = shop.inventory.find((i) => i.id === 'kit')
    if (!kit.stock) return clerk.say('Ocupo un kit de mantenimiento.', 2.2)
    kit.stock--
    crumb('abre MaintenanceGame')
    minigame = createMaintenanceGame(screen, {
      tasks,
      name: MACHINES[entry.type].name,
      onDone: () => {
        minigame = null
        entry.wear = 0
        entry.strikes = 0
        sfx('wrench')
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
      sfx('sparks')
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

  // A deposit: the drawer slides out of the cash box on the clerk's side (up), the bill drops
  // into it from above, and it closes. x, y: the register's counter on screen.
  function drawDrawer(ctx, { x, y }) {
    const t = DRAWER_TIME - drawerOpen
    const k = Math.min(1, t / 0.12, drawerOpen / 0.15) // out, stays, back in
    const h = Math.round(7 * k)
    const bottom = y - 1 // the back edge of the cash box
    if (h > 1) {
      ctx.fillStyle = PALETTE.k
      ctx.fillRect(x + 3, bottom - h, 14, h)
      ctx.fillStyle = PALETTE.G
      ctx.fillRect(x + 4, bottom - h + 1, 12, h - 1)
      ctx.fillStyle = PALETTE.K
      for (const cx of [5, 9, 13]) ctx.fillRect(x + cx, bottom - h + 2, cx === 13 ? 2 : 3, Math.max(0, h - 3)) // compartments
    }
    // The bill: from above, down into the drawer (hidden once it's inside).
    const drop = Math.min(1, Math.max(0, (t - 0.12) / 0.4))
    if (t < 0.12 || drop >= 1) return
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 8, y - 40, 40, 40 + bottom - y - 2)
    ctx.clip()
    drawSprite(ctx, CASH_BILL, x + 6, bottom - 17 + Math.round(drop * drop * 15))
    ctx.restore()
  }

  const HOLD_LIFT = 4 // facing up, what he holds is that much farther up (in front of him)

  // Cash in hand: the register shows a badge to tap (and the drawer when depositing).
  function drawRegisterCash(ctx, cam) {
    if (cashInHand) {
      const { x, y } = room.objectPixel(caja, cam)
      const bob = Math.floor(time * 3) % 2
      ctx.fillStyle = PALETTE.k
      ctx.fillRect(x + 11, y - 12 + bob, 12, 9)
      ctx.fillStyle = PALETTE.v
      ctx.fillRect(x + 12, y - 11 + bob, 10, 7)
      drawSprite(ctx, CASH_BILL, x + 13, y - 10 + bob)
    }
    if (drawerOpen > 0) drawDrawer(ctx, room.objectPixel(caja, cam))
  }

  // In his hands: the finished jobs, and on them the cash not deposited yet, piling up.
  function drawHeld(ctx, cam) {
    const n = jobs.filter((j) => j.status === 'held').length
    const { px, py } = clerk.pixel()
    const up = clerk.facing === 'up'
    const hands = cam.y + py + TILE - (up ? HOLD_LIFT : 0) // facing up, held in front of him (behind his body)
    if (n) {
      const stack = HELD_STACK[Math.min(n, 3) - 1]
      drawSprite(ctx, stack, cam.x + px + 3, hands - 6 - stack.length)
    }
    if (cashInHand) {
      const bills = CASH_STACK[cashInHand < 20 ? 0 : cashInHand < 100 ? 1 : 2]
      drawSprite(ctx, bills, cam.x + px + (n && !up ? 7 : 4), hands - 3 - bills.length) // in his hands, in front of the sheets
    }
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
      // The light under the lid, one sweep per copied side (after lighting: it glows at night).
      const run = runOf(entry)
      if (run?.kind === 'copy' && run.t < run.total) {
        const seam = y + SCAN_SEAM[entry.type]
        const lx = x + 2 + Math.round(sweep(run) * 10)
        ctx.globalAlpha = 0.4
        ctx.fillStyle = PALETTE.y
        ctx.fillRect(Math.max(x, lx - 3), seam - 2, Math.min(x + 16, lx + 5) - Math.max(x, lx - 3), 5)
        ctx.globalAlpha = 1
        ctx.fillStyle = PALETTE.y
        ctx.fillRect(x + 2, seam, 12, 1) // light leaking along the whole seam
        ctx.fillStyle = PALETTE.w
        ctx.fillRect(lx, seam - 3, 2, 4)
      }
      // Job badge: blue while working (dots), green when there's work to collect, grey when loaded.
      const badge = runOf(entry) ? 'c' : { working: 'c', printing: 'c', ready: 'v', queued: 'G' }[entry.status]
      if (badge) {
        const bx = x + 1, by = y - 9
        ctx.fillStyle = PALETTE.k
        ctx.fillRect(bx - 1, by - 1, 12, 9)
        ctx.fillStyle = PALETTE[badge]
        ctx.fillRect(bx, by, 10, 7)
        ctx.fillStyle = PALETTE.w
        if (badge === 'v') ctx.fillRect(bx + 3, by + 1, 4, 5)
        else for (let i = 0; i < 3; i++) if (Math.floor(time * 4) % 3 >= i) ctx.fillRect(bx + 2 + i * 3, by + 3, 2, 2)
        // Still printing with finished prints in the tray: a green tab with how many are ready.
        const ready = entry.done?.length ?? 0
        if (ready && badge !== 'v') {
          const n = textSprite(String(ready), 'w', { trim: true })
          const nx = bx + 11, nw = n[0].length + 3
          ctx.fillStyle = PALETTE.k
          ctx.fillRect(nx - 1, by - 1, nw + 2, 9)
          ctx.fillStyle = PALETTE.v
          ctx.fillRect(nx, by, nw, 7)
          drawSprite(ctx, n, nx + 2, by + Math.max(0, 7 - n.length) / 2 | 0)
        }
      }
      // Paper: a yellow icon when a tray is low (20% or less), red when it stopped for lack of it.
      const papers = papersOf(MACHINES[entry.type])
      if (entry.status === 'noPaper' || (entry.status !== 'broken' && papers.some((p) => isLow(entry, p)))) {
        const bx = x + Math.floor(w / 2) - 5, by = y - 20 - (Math.floor(time * 2) % 2)
        ctx.fillStyle = PALETTE.k
        ctx.fillRect(bx - 1, by - 1, 11, 11)
        ctx.fillStyle = PALETTE[entry.status === 'noPaper' ? 'r' : 'y']
        ctx.fillRect(bx, by, 9, 9)
        drawSprite(ctx, PAPER_ICON, bx + 1, by + 1)
      } else if (entry.status !== 'broken' && inksOf(MACHINES[entry.type]).some((c) => isLowInk(entry, c))) {
        // Ink: a drop on the same spot (paper goes first, it's fed first): yellow low, red nearly out.
        const bx = x + Math.floor(w / 2) - 5, by = y - 20 - (Math.floor(time * 2) % 2)
        const out = inksOf(MACHINES[entry.type]).some((c) => (entry.ink?.[c] ?? 0) <= EMPTY_INK)
        ctx.fillStyle = PALETTE.k
        ctx.fillRect(bx - 1, by - 1, 11, 11)
        ctx.fillStyle = PALETTE[out ? 'r' : 'y']
        ctx.fillRect(bx, by, 9, 9)
        drawSprite(ctx, INK_ICON, bx + 1, by + 1)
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
    if (customer.state === 'leaving' || customer.state === 'served' || customer.state === 'paying') return
    customer.stopTalking()
    speech.forget(customer) // tapped: their turn to talk ends
    const { x, y } = customer.tile
    marker.show(x, y)
    const spots = counterSpotsNear(x) // across the counter from them
    if (spots.length) clerk.goTo([spots[0]], () => onHelp(clerk, customer))
  }

  // ---- Tía Lidia's letters: the cartero --------------------------------------------
  // On a letter's day (from it on, if it was missed) he comes between 9 and 11 a. m., waits at
  // his spot as long as it takes and hands the letter over. story.flags.letters: id → the fame it
  // arrived with (so it reads the same later); story.flags.mail: the one he's waiting with.
  let mailman = null
  let mailAt = null // game hour he comes in today, or null
  let forcedLetter = null // test mode: this letter comes next
  let remittance = 0 // lempiras from tía Lidia today (on the Cerrado card)
  const MAIL_LATEST = 11.5 // he doesn't start his round later than this
  const received = () => (story.flags.letters ??= {})
  const letterDue = () => (forcedLetter ? LETTER[forcedLetter] : LETTERS.find((l) => story.day >= l.day && !(l.id in received())))
  // He only comes in the morning: if it's already past, tomorrow.
  function scheduleMail() {
    mailAt = forcedLetter ? clock.hours : letterDue() && clock.hours < MAIL_LATEST ? Math.max(clock.hours, 9 + Math.random() * 2) : null
  }
  function spawnMailman(letter, placed = false) {
    if (!placed) sfx('bell')
    story.flags.mail = letter.id
    if (forcedLetter === letter.id) forcedLetter = null
    mailman = createMailman({
      world,
      entrance: SHOP.entrance,
      placed,
      say: (c, text, seconds) => c.say(text, seconds),
      onArrive: (man) => {
        // Tapped while he walked in and the clerk is still waiting across the counter: hand it over.
        const spot = man.called
        man.called = null
        if (spot && !clerk.busy && clerk.tile.x === spot.x && clerk.tile.y === spot.y) return helpMailman(man)
        man.say(toClerk({ m: '¡Correo! Carta para el dueño.', f: '¡Correo! Carta para la dueña.' }), 3)
      },
      onGone: (man) => {
        characters.splice(characters.indexOf(man), 1)
        mailman = null
      },
    })
    characters.push(mailman)
  }
  function updateMail() {
    if (mailman || mailAt === null || clock.hours < mailAt) return
    const letter = letterDue()
    if (!letter) return (mailAt = null)
    if (characters.some((c) => c.occupies(SHOP.entrance.x, SHOP.entrance.y))) return // the doorway's busy
    mailAt = null
    spawnMailman(letter)
  }
  // Tapped: the clerk goes across the counter from him, gets the envelope and reads it. Tapped
  // while he's still walking in: across from his spot, and it opens as soon as he gets there.
  function helpMailman(man) {
    if (!['entering', 'waiting'].includes(man.state) || transaction) return
    const x = man.state === 'waiting' ? man.tile.x : MAIL_SPOT.x
    marker.show(x, man.state === 'waiting' ? man.tile.y : MAIL_SPOT.y)
    const spots = counterSpotsNear(x)
    if (spots.length) clerk.goTo([spots[0]], (spot) => (man.state === 'waiting' ? readMail(man) : (man.called = spot)))
  }
  function readMail(man) {
    const letter = LETTER[story.flags.mail]
    if (!letter || man.state !== 'waiting') return
    man.state = 'attended'
    man.waiting = false
    clerk.face('down')
    received()[letter.id] = karmaTier()
    delete story.flags.mail
    showLetter(letter.id, () => {
      if (letter.gift) {
        shop.money += letter.gift
        moneyAtOpen += letter.gift // a gift isn't the day's earnings
        remittance += letter.gift
        hud.gain(letter.gift)
        sfx('coin')
      }
      clerk.say(letter.gift ? '¡Gracias, tía!' : '¡Gracias!', 2)
      later(0.8, () => {
        man.say('¡Que le vaya bien!', 2)
        man.leave()
      })
    })
  }
  // A letter on the card, as it read when it arrived.
  function showLetter(id, onClose) {
    const letter = LETTER[id]
    const paragraphs = letterText(letter, story.ctx(), { shop: shop.name, gender: clerkGender(), tier: received()[id] })
    letterCard.show({ title: letter.title, paragraphs, gift: letter.gift ?? 0 }, onClose)
  }

  // The clerk's side of the display cases, closest to column x first.
  const counterSpotsNear = (x) =>
    counters
      .flatMap((c) => room.accessTiles({ ...c, use: ['up'] }))
      .filter((t) => !world.isBlocked(t.x, t.y, clerk))
      .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))

  const onFootprint = (o, tx, ty) => tx >= o.x && tx < o.x + o.w && ty >= o.y && ty < o.y + o.h

  // What's under a tap (room pixels): a customer anywhere on their body, or an interactable
  // object anywhere on its drawing. Whatever is drawn in front wins (same order as drawing).
  function pickAt(wx, wy) {
    const items = []
    room.objects.forEach((o, i) => items.push({ y: room.sortY(o), i, o }))
    characters.forEach((c, i) => items.push({ y: c.pixel().py + TILE, i: 10000 + i, c }))
    items.sort((a, b) => b.y - a.y || b.i - a.i) // front first
    for (const it of items) {
      if (it.c) {
        if ((it.c.waiting || it.c.state === 'ticket' || (it.c.mail && it.c.state === 'entering') || it.c.state === 'toPay') && it.c.hitTest(wx, wy)) return it
        continue
      }
      if (!it.o.interactable) continue
      // Its drawing, plus the floor tiles it stands on (table machines are drawn lifted).
      const o = it.o
      const sprite = room.spriteOf(o)
      const { x, y } = room.objectPixel(o, { x: 0, y: 0 })
      const onSprite = wx >= x && wx < x + sprite[0].length && wy >= y && wy < y + sprite.length
      const onTiles = wx >= o.x * TILE && wx < (o.x + o.w) * TILE && wy >= o.y * TILE && wy < (o.y + o.h) * TILE
      if (onSprite || onTiles) return it
    }
    return null
  }

  function handleWorldTap(wx, wy) {
    if (signTrip) return // taking the sign out (or in): just a few seconds
    chore = null // a new tap interrupts mopping, watering or drinking
    let hit = pickAt(wx, wy)
    if (!hit?.c && lunchBoxShown()) {
      // The lunch box (customers in front of it win).
      const r = lunchBoxAt({ x: 0, y: 0 })
      if (wx >= r.x - 2 && wx < r.x + r.w + 2 && wy >= r.y - 2 && wy < r.y + r.h + 2) return eatHome()
    }
    const tx = Math.floor(wx / TILE)
    const ty = Math.floor(wy / TILE)
    // Mop in hand: a stain behind something tall (the cooler's bottle) wins over its drawing.
    if (mopHeld && hit?.o && shop.dirt[`${tx},${ty}`] && !onFootprint(hit.o, tx, ty)) hit = null
    // Holding the mop: tapping something else puts it back in its corner (instantly).
    if (mopHeld && hit) {
      const held = mopHeld
      returnMop()
      if (hit.o?.machine === held) return
    }
    if (hit?.c?.test) {
      // A made-up ciber customer pays (nothing) and leaves.
      ciber.settle(hit.c)
      hit.c.say('¡Prueba pagada!', 1.5)
      hit.c.state = 'served'
      return later(1, () => hit.c.leave())
    }
    if (hit?.c?.mail) return test?.on ? undefined : helpMailman(hit.c)
    if (hit?.c) return test?.on ? undefined : helpCustomer(hit.c) // frozen in test mode
    if (!room.inBounds(tx, ty)) return
    marker.show(tx, ty)
    // Walk to the nearest side it can be used from, then face it and interact.
    if (hit) return useObject(hit.o)
    // With the mop, a dirty tile: walk onto it and mop it.
    if (mopHeld && shop.dirt[`${tx},${ty}`]) return clerk.goTo([{ x: tx, y: ty }], () => startChore('mop', tx, ty, MOP_TIME))
    // Free tile, wall or decoration: go there, or as close as possible.
    clerk.walkTo(tx, ty)
  }

  // ---- Chores: mop and dirt, the plant, thirst ---------------------------------
  const MOP_TIME = 1.4
  const WATER_TIME = 1.6
  const DRINK_TIME = 1.6
  const DIRT_CHANCE = 0.4 // a customer leaving dirties a tile (lower since rainy days bring mud)
  const DIRTY_COMPLAIN = 6 // dirty tiles before the clerk complains
  let mopHeld = null // the mop (decoration entry) the clerk is carrying
  let chore = null // { kind: 'mop' | 'water' | 'drink', x, y, t, total, entry }
  let thirsty = false
  let thirstAt = [] // game hours when the clerk gets thirsty today
  let hungry = false
  let hungerAt = [] // game hours when the clerk gets hungry today
  let growlIn = 50 // seconds until the next grumble while hungry
  let complainIn = 20
  const sparkles = [] // { x, y (room pixels), t }
  // Each plant counts its own days without water.
  const plantStage = (p) => ((p.days ?? 0) >= 7 ? 'dead' : (p.days ?? 0) >= 4 ? 'brown' : (p.days ?? 0) >= 2 ? 'yellow' : 'green')
  const placedOf = (type) => shop.machines.filter((e) => e.type === type)

  // ---- Sidewalk sign: the clerk takes it out through the door each morning ---------
  // (customers come 20% more often while it's out); it comes in by itself at closing.
  const SIGN_TILE = { x: 6, y: 12 } // inside, right of the door
  const SIGN_GAP = 0.8
  let signObj = null
  let signTrip = null // { dir: 'out' | 'in', stage: 'toDoor' | 'outside' | 'back', carrying, t }
  function placeSignObject() {
    if (signObj) room.removeObject(signObj)
    signObj = room.addObject({
      id: 'rotulo',
      ...SIGN_TILE,
      solid: !shop.signOut, // once it's outside, its spot is just floor
      interactable: true,
      use: ['left', 'up'],
      getSprite: () => (shop.signOut || signTrip?.carrying ? SIGN_SPOT : SIGN_FOLDED),
    })
  }
  placeSignObject()

  function startSignTrip() {
    const dir = shop.signOut ? 'in' : 'out'
    signTrip = { dir, stage: 'toDoor', carrying: dir === 'out', t: 0 }
    clerk.say(dir === 'out' ? '¡A sacar el rótulo!' : 'Lo voy a entrar.', 1.4)
    clerk.canUseDoor = true // out through the door
    clerk.goTo([SHOP.entrance], () => {
      signTrip.stage = 'outside'
      signTrip.t = 1.2
      clerk.hidden = true // on the sidewalk, placing it (or picking it up)
    })
  }

  function updateSignTrip(dt) {
    if (signTrip?.stage !== 'outside' || (signTrip.t -= dt) > 0) return
    const trip = signTrip
    shop.signOut = trip.dir === 'out'
    trip.carrying = trip.dir === 'in'
    placeSignObject()
    sfx('sparkle')
    clerk.hidden = false
    trip.stage = 'back'
    clerk.goTo([{ x: SHOP.entrance.x, y: SHOP.entrance.y - 2 }], () => {
      clerk.canUseDoor = false
      signTrip = null
      clerk.say(trip.dir === 'out' ? '¡Listo, ya está afuera!' : 'Listo, adentro.', 1.8)
    })
  }

  // Thirst and hunger take turns through the day, never at once: thirst mid-morning, hunger after
  // the lunch rush, then maybe thirst again and a snack before closing.
  function scheduleNeeds() {
    thirstAt = [10 + Math.random() * 1.5]
    if (Math.random() < 0.6 || weather.day().sky === 'caluroso') thirstAt.push(15.5 + Math.random())
    if (weather.day().sky === 'caluroso') thirstAt.push(17.25 + Math.random() * 0.5) // a hot day: once more
    hungerAt = [13.5 + Math.random()] // once a day: after eating he's fine till closing
    thirstAt = thirstAt.filter((h) => h > clock.hours)
    hungerAt = hungerAt.filter((h) => h > clock.hours)
  }
  scheduleNeeds()
  let ateHome = !!saved?.ateHome // Semana Santa: the lunch box from home is eaten
  if (saved?.hungry) {
    hungry = true
    hungerAt = [] // today's hunger already came
    clerk.setEmote('hungry')
  }

  // A customer leaving may bring in dirt: a random floor tile in the customer area gets dirtier.
  function dirtyFloor(chance = DIRT_CHANCE) {
    if (Math.random() > chance) return
    const free = []
    for (let y = 6; y <= 12; y++)
      for (let x = 1; x <= 10; x++) if (!room.isSolid(x, y) && !room.objectAt(x, y) && !(y === 12 && x >= 4 && x <= 6)) free.push(`${x},${y}`)
    const key = free[Math.floor(Math.random() * free.length)]
    if (key) shop.dirt[key] = Math.min(3, (shop.dirt[key] ?? 0) + 1)
  }

  // Muddy shoes: a footprint on the tiles a customer steps on coming in (not the doorway or the
  // mat), until their mud runs out. Drawn as footprints; mopped like any dirt.
  function trackMud() {
    for (const c of customers()) {
      if (!c.mud) continue
      const { x, y } = c.tile
      const key = `${x},${y}`
      if (key === c.lastMudTile) continue
      c.lastMudTile = key
      if (y < 6 || y > 11 || room.isSolid(x, y) || room.objectAt(x, y) || Math.random() > 0.7) continue
      shop.dirt[key] = Math.min(3, (shop.dirt[key] ?? 0) + 1)
      shop.mud[key] = (x + y) % 2
      c.mud--
    }
  }

  function returnMop() {
    if (mopHeld) mopHeld.held = false
    mopHeld = null
    if (chore?.kind === 'mop') chore = null
  }

  function startChore(kind, x, y, seconds, entry = null) {
    chore = { kind, x, y, t: seconds, total: seconds, entry }
    if (kind === 'mop') sfx('mop')
    if (kind === 'water') sfx('water')
    if (kind === 'drink') {
      sfx('bubbles')
      later(0.9, () => chore?.kind === 'drink' && sfx('gulp'))
    }
  }

  function sparkle(x, y) {
    sparkles.push({ x, y, t: 0.9 })
    sfx('sparkle')
  }

  function finishChore(c) {
    chore = null
    if (c.kind === 'mop') {
      delete shop.dirt[`${c.x},${c.y}`]
      delete shop.mud[`${c.x},${c.y}`]
      sparkle(c.x * TILE + 8, c.y * TILE + 6)
    } else if (c.kind === 'water') {
      c.entry.days = 0
      const { x, y } = room.objectPixel(machines.objectOf(c.entry), { x: 0, y: 0 })
      sparkle(x + 8, y + 6)
      clerk.say('¡Listo, aguita!', 1.8)
    } else if (c.kind === 'drink') {
      thirsty = false
      clerk.setEmote(null)
      sfx('ready')
      clerk.say('¡Ahh, qué rica!', 1.8)
    }
  }

  // Tapping the chore objects.
  function choreInteract(object) {
    if (object === signObj) {
      startSignTrip()
      return true
    }
    const entry = object.machine
    if (!entry || !isDecor(entry.type)) return false
    if (entry.type === 'trapeador') {
      mopHeld = entry
      entry.held = true
      clerk.say('¡A trapear!', 1.4)
    } else if (entry.type === 'planta') {
      if (plantStage(entry) === 'dead') clerk.say('Ya se secó... pobrecita.', 2)
      else if (!entry.days) clerk.say('Ya la regué hoy.', 1.6)
      else startChore('water', entry.x, entry.y, WATER_TIME, entry)
    } else if (entry.type === 'garrafon') {
      if (thirsty) startChore('drink', entry.x, entry.y, DRINK_TIME, entry)
      else clerk.say('Todavía no tengo sed.', 1.6)
    }
    return true
  }

  function updateChores(dt) {
    updateSignTrip(dt)
    if (chore && clerk.busy) chore = null // walked away
    if (mopHeld && !shop.machines.includes(mopHeld)) returnMop() // the mop was stored or moved
    if (chore?.entry && !shop.machines.includes(chore.entry)) chore = null // the plant or cooler was moved
    if (chore && (chore.t -= dt) <= 0) finishChore(chore)
    if (!thirsty && !hungry && thirstAt.length && clock.hours >= thirstAt[0]) {
      thirstAt.shift()
      thirsty = true
      clerk.setEmote('thirsty')
      clerk.say(placedOf('garrafon').length ? '¡Qué sed!' : '¡Qué sed! Y no hay garrafón...', 2)
    }
    if (!thirsty && !hungry && hungerAt.length && clock.hours >= hungerAt[0]) {
      hungerAt.shift()
      hungry = true
      clerk.setEmote('hungry')
      clerk.say(storyEvent()?.titaClosed ? '¡Qué hambre! A comerme lo que traje.' : '¡Qué hambre! Ahorita voy donde doña Tita.', 2.4)
      sfx('growl')
      growlIn = 45 + Math.random() * 20
    }
    // Hungry for a while: grumbles now and then, with the stomach growling.
    if (hungry && (growlIn -= dt) <= 0 && !clerk.busy && !clerk.talking) {
      clerk.say(randomLine(storyEvent()?.titaClosed ? HOME_HUNGRY_LINES : HUNGRY_LINES), 2)
      sfx('growl')
      growlIn = 45 + Math.random() * 20
    }
    if (Object.keys(shop.dirt).length >= DIRTY_COMPLAIN && (complainIn -= dt) <= 0 && !clerk.busy && !clerk.talking) {
      clerk.say(randomLine(DIRTY_LINES), 2.2)
      complainIn = 50
    }
    for (let i = sparkles.length - 1; i >= 0; i--) if ((sparkles[i].t -= dt) <= 0) sparkles.splice(i, 1)
  }

  // ---- Lunch at Baleadas Tita (time stops for all of it) ---------------------------
  // In street view, tap the comedor: the clerk goes out (door shut, "Ya vengo" on it), goes in
  // the comedor's door and orders from the menu card, comes out with the bag, comes in and eats at the
  // display case next to the register, then is happy. Only with nobody at the counter.
  const EAT_SPOTS = [3, 4, 2, 1].map((x) => ({ x, y: 4, face: 'down' })) // behind vitrina-1 first, by the register
  const BITE_TIME = 0.55
  const SIP_TIME = 0.7
  const HAPPY_TIME = 2.2
  // stage: 'out' | 'menu' | 'back' (street), 'walkIn' | 'eat' | 'happy' (shop, time stopped)
  let lunch = null // { stage, order: [ids], i, bite, done, t }

  function goEat() {
    if (lunch) return
    if (!hungry && !test?.on) return hud.toast('Todavía no tengo hambre.')
    if (storyEvent()?.titaClosed) return hud.toast('Baleadas Tita: cerrado por Semana Santa.')
    if (!stepOut()) return
    lunch = { stage: 'out', order: [] }
    street.goEat(clerkLook(), () => {
      lunch.stage = 'menu'
      street.titaSay(toClerk(randomLine(TITA_HELLO)), 3)
      foodCard.open(shop.money + cashInHand, orderFood, () => {
        street.titaSay(randomLine(TITA_BYE), 2)
        walkBack()
      })
    })
  }

  // A street vendor was tapped: out to his cart, if he can. The hot dog man only when hungry; cold
  // treats only MAX_SWEET_TURNS times a day.
  function goVendor(kind) {
    if (lunch) return
    if (kind === 'hotdog' && !hungry && !test?.on) return hud.toast('Todavía no tengo hambre.')
    if (kind === 'helados' && sweetTurns >= MAX_SWEET_TURNS && !test?.on) return hud.toast(toClerk(randomLine(SWEET_ENOUGH)))
    if (!stepOut()) return
    const vendor = VENDORS[kind]
    lunch = { stage: 'out', order: [], vendor: kind }
    street.goToVendor(clerkLook(), kind, () => {
      lunch.stage = 'menu'
      street.vendorSay(kind, randomLine(vendor.hello), 3)
      foodCard.open(shop.money + cashInHand, orderFood, () => {
        street.vendorSay(kind, randomLine(vendor.bye), 2)
        walkBack()
      }, vendor.card)
    })
  }

  // Leaving the shop for food: only with nobody waiting. Returns false (with why) if he can't.
  function stepOut() {
    const why = customers().some((c) => c.state !== 'leaving') ? 'Hay clientes esperando.' : mailman ? 'Primero atienda al cartero.' : signTrip ? 'Primero el rótulo.' : null
    if (why) {
      hud.toast(why)
      return false
    }
    // Whoever was already on their way out (served or turned down) is gone by the time he's back.
    for (const c of customers().filter((c) => c.state === 'leaving')) {
      if (c.friend && characters.includes(c.friend)) characters.splice(characters.indexOf(c.friend), 1)
      removeCustomer(c)
    }
    chore = null
    returnMop()
    marker.hide()
    clerk.goTo([clerk.tile])
    clerk.stopTalking()
    clerk.hidden = true // he's out on the street
    return true
  }

  // Pays from the cash in hand first, then from the register.
  function orderFood(order, total) {
    const fromHand = Math.min(cashInHand, total)
    cashInHand -= fromHand
    shop.money -= total - fromHand
    hud.spend(total)
    sfx('coin')
    if (lunch.vendor) street.vendorSay(lunch.vendor, randomLine(VENDORS[lunch.vendor].thanks), 2.5)
    else street.titaSay(randomLine(TITA_THANKS), 2.5)
    lunch.order = order.flatMap(({ id, n }) => Array(n).fill(id))
    if (lunch.order.some((id) => FOODS[id].sweet) && !test?.on) sweetTurns++
    walkBack()
  }

  // Back to the copy shop's door; then the shop view, and in (with food) to eat.
  function walkBack() {
    lunch.stage = 'back'
    street.comeBack(lunch.order.length > 0, () => {
      view = 'shop'
      clerk.place(SHOP.entrance.x, SHOP.entrance.y, 'up')
      clerk.hidden = false
      clerk.canUseDoor = true
      if (!lunch.order.length) {
        lunch = null
        clerk.goTo([{ x: SHOP.entrance.x, y: SHOP.entrance.y - 2 }], () => (clerk.canUseDoor = false))
        return
      }
      lunch.stage = 'walkIn'
      clerk.goTo(EAT_SPOTS)
    })
  }

  const dishOf = (id) => FOODS[id]

  // Cold treats: today's turns, and until when (game hours) he walks faster after one.
  let sweetTurns = saved?.sweetTurns ?? 0
  let sweetUntil = saved?.sweetUntil ?? 0
  const sugarRush = () => sweetUntil > clock.hours

  // ---- Lunch from home (Semana Santa: Baleadas Tita is closed) ----------------------
  // A lunch box waits on the display case by the register all day; tap it when hungry and he
  // eats there, like after the comedor. In T mode it's always there and he eats it any time.
  const lunchBoxShown = () => !(lunch && lunch.stage !== 'walkIn') && (test?.on || (storyEvent()?.titaClosed && !ateHome))
  function lunchBoxAt(cam) {
    const counter = room.objectAt(EAT_SPOTS[0].x, 5)
    const top = counter ? room.objectPixel(counter, cam).y : cam.y + 5 * TILE - 20
    return { x: cam.x + EAT_SPOTS[0].x * TILE + 3, y: top - 2, w: LUNCH_BOX[0].length, h: LUNCH_BOX.length }
  }
  const drawLunchBox = (ctx, cam) => {
    const r = lunchBoxAt(cam)
    drawSprite(ctx, LUNCH_BOX, r.x, r.y)
  }

  function eatHome() {
    if (lunch) return
    if (!hungry && !test?.on) return hud.toast('Todavía no tengo hambre.')
    if (customers().some((c) => c.state !== 'leaving')) return hud.toast('Hay clientes esperando.')
    if (mailman) return hud.toast('Primero atienda al cartero.')
    chore = null
    returnMop()
    marker.hide()
    clerk.stopTalking()
    lunch = { stage: 'walkIn', order: [...HOME_LUNCH], home: true }
    clerk.goTo(EAT_SPOTS)
  }

  function updateLunch(dt) {
    clerk.update(dt)
    if (lunch.stage === 'walkIn') {
      if (clerk.busy) return
      clerk.canUseDoor = false
      clerk.face('down')
      clerk.setEmote(null) // the food's here
      if (lunch.home && !test?.on) ateHome = true
      Object.assign(lunch, { stage: 'eat', i: 0, bite: 0, done: false, t: 0.5 })
      return
    }
    if (lunch.stage === 'eat') {
      if ((lunch.t -= dt) > 0) return
      const drink = dishOf(lunch.order[lunch.i]).drink
      if (lunch.done) {
        // That one's gone: on to the next, or done eating.
        lunch.i++
        lunch.bite = 0
        lunch.done = false
        lunch.t = 0.3
        if (lunch.i >= lunch.order.length) {
          Object.assign(lunch, { stage: 'happy', t: HAPPY_TIME })
          if (lunch.order.some((id) => !dishOf(id).sweet)) hungry = false // a cold treat alone doesn't fill him
          if (lunch.order.some((id) => dishOf(id).sweet)) sweetUntil = clock.hours + SWEET_HOURS
          clerk.setEmote(hungry ? 'hungry' : null)
          clerk.say(CLERK_HAPPY, HAPPY_TIME)
          sfx('ready')
        }
        return
      }
      lunch.bite++
      sfx(drink ? 'gulp' : 'munch')
      lunch.done = lunch.bite >= bitesOf(lunch.order[lunch.i], drink)
      lunch.t = lunch.done ? 0.7 : drink ? SIP_TIME : BITE_TIME
      return
    }
    if (lunch.stage === 'happy') {
      lunch.t -= dt
      const k = HAPPY_TIME - lunch.t
      clerk.lift = k < 0.9 ? Math.abs(Math.sin(k * Math.PI * 2.2)) * 3 : 0 // a couple of little hops
      if (lunch.t <= 0) {
        clerk.lift = 0
        lunch = null
      }
    }
  }

  // The food on the counter in front of him (the dish being eaten first, the rest beside it).
  function drawLunchFood(ctx, cam) {
    const { px } = clerk.pixel()
    const counter = room.objectAt(clerk.tile.x, 5)
    const top = counter ? room.objectPixel(counter, cam).y : cam.y + 5 * TILE - 20
    let x = cam.x + px + 2
    lunch.order.slice(lunch.i, lunch.i + 3).forEach((id, k) => {
      const drink = dishOf(id).drink
      const grid = bitten(id, k === 0 ? lunch.bite : 0, bitesOf(id, drink))
      const w = grid[0].length
      if (w < 12) {
        // The vendors' little things on a paper napkin, so they show against the goods in the case.
        ctx.fillStyle = PALETTE.k
        ctx.fillRect(x, top + 9, w + 4, 3)
        ctx.fillStyle = PALETTE.w
        ctx.fillRect(x + 1, top + 9, w + 2, 2)
        drawSprite(ctx, grid, x + 2, top + 10 - grid.length, foodPalette(id))
      } else drawSprite(ctx, grid, x, top + 11 - grid.length, foodPalette(id)) // standing on the glass
      x += (w < 12 ? w + 4 : w) + 1
    })
  }

  // Hearts rising around his head while he's happy.
  function drawLunchHearts(ctx, cam) {
    const { px, py } = clerk.pixel()
    const k = HAPPY_TIME - lunch.t
    // Beside the head (the "¡Ah, qué rico!" bubble is above it), floating up and away.
    for (const [i, dx] of [-9, 18, -5, 14].entries()) {
      const t = k - i * 0.3
      if (t < 0 || t > 1.4) continue
      drawSprite(ctx, HEART, cam.x + px + dx, Math.round(cam.y + py - 2 - t * 10))
    }
  }

  // Dirt under everything, on the floor.
  function drawDirt(ctx, cam) {
    for (const key of Object.keys(shop.mud)) if (!shop.dirt[key]) delete shop.mud[key] // mopped or swept away
    for (const [key, level] of Object.entries(shop.dirt)) {
      const [x, y] = key.split(',').map(Number)
      drawSprite(ctx, key in shop.mud ? MUD[shop.mud[key]] : DIRT[(x * 7 + y * 3) % 3][level - 1], cam.x + x * TILE, cam.y + y * TILE)
    }
  }

  // The mop in the clerk's hands (swinging side to side while mopping).
  function drawMopHeld(ctx, cam) {
    const { px, py } = clerk.pixel()
    const swing = chore?.kind === 'mop' ? Math.round(Math.sin(time * 16) * 3) : 0
    drawSprite(ctx, MOP_HELD, cam.x + px + 2 + swing, cam.y + py + TILE - 21 - (clerk.facing === 'up' ? HOLD_LIFT : 0))
  }

  // Is this floor tile mostly hidden by something tall standing in front of it?
  function isCovered(tx, ty) {
    return room.objects.some((o) => {
      if (onFootprint(o, tx, ty) || o.y + o.h <= ty + 1) return false
      const { x, y } = room.objectPixel(o, { x: 0, y: 0 })
      const w = room.spriteOf(o)[0].length
      return x < tx * TILE + 10 && x + w > tx * TILE + 6 && y <= ty * TILE + 8
    })
  }

  // Over the world (after lighting): the plant's water bubble, watering, drinking, sparkles.
  function drawChores(ctx, cam) {
    // Mop in hand: a mark over the stains hidden behind something.
    if (mopHeld)
      for (const key of Object.keys(shop.dirt)) {
        const [tx, ty] = key.split(',').map(Number)
        if (isCovered(tx, ty)) drawSprite(ctx, SPARKLE[Math.floor(time * 4) % 2], cam.x + tx * TILE + 5, cam.y + ty * TILE + 5)
      }
    for (const p of placedOf('planta')) {
      if ((p.days ?? 0) < 2 || plantStage(p) === 'dead' || chore?.entry === p) continue
      const { x, y } = room.objectPixel(machines.objectOf(p), cam)
      drawSprite(ctx, DROP_BUBBLE, x + 3, y - 12 - (Math.floor(time * 3) % 2))
    }
    if (chore?.entry && !machines.objectOf(chore.entry)) chore = null // moved while in use
    if (chore?.kind === 'water') {
      const { x, y } = room.objectPixel(machines.objectOf(chore.entry), cam)
      // At the plant's top right, pouring from the spout's tip into the center of the pot.
      const cx = x + Math.floor(room.spriteOf(machines.objectOf(chore.entry))[0].length / 2)
      const soil = y + 17
      const can = { x: cx + 3, y: y - 5 + (Math.floor(time * 4) % 2) }
      const tip = can.y + 10
      for (let i = 0; i < 5; i++) {
        const k = (time * 2.2 + i / 5) % 1
        ctx.fillStyle = i % 2 ? PALETTE.c : PALETTE.w
        ctx.fillRect(Math.round(can.x - 3 * Math.sqrt(k)), Math.round(tip + k * (soil - tip - 1)), 2, 2)
      }
      ctx.fillStyle = PALETTE.c
      ctx.fillRect(cx - 2 + (Math.floor(time * 8) % 2) * 3, soil, 1, 1) // splash on the soil
      drawSprite(ctx, WATERING_CAN, can.x, can.y)
    }
    if (chore?.kind === 'drink') {
      const { px, py } = clerk.pixel()
      const sip = chore.t < chore.total / 2 // second half: cup up to the mouth
      drawSprite(ctx, CUP, cam.x + px + 10, cam.y + py + (sip ? -4 : 2))
      const { x, y } = room.objectPixel(machines.objectOf(chore.entry), cam)
      ctx.fillStyle = PALETTE.w
      for (let i = 0; i < 3; i++) {
        const k = (time * 1.5 + i / 3) % 1
        ctx.fillRect(x + 6 + i * 2, Math.round(y + 9 - k * 7), 1, 1) // bubbles rising in the bottle
      }
    }
    // In the morning, a bubble over the folded sign until it's out.
    if (!shop.signOut && !signTrip && !clock.over) {
      const { x, y } = room.objectPixel(signObj, cam)
      drawSprite(ctx, SIGN_BUBBLE, x, y - 13 - (Math.floor(time * 3) % 2))
    }
    for (const s of sparkles) drawSprite(ctx, SPARKLE[Math.floor(s.t * 8) % 2], cam.x + s.x - 3, cam.y + s.y - 3 - Math.round((0.9 - s.t) * 6))
  }

  // The view button shows unless you're in the middle of serving someone.
  const canSwitchView = () => !lunch && !settingsCard.visible && !loansCard.visible && !historyCard.visible && !choiceCard.visible && !newspaper.visible && !prologue.visible && !letterCard.visible && !minigame && (!card.visible || test?.on) && !supplyCard.visible && !inventoryCard.visible && !bodega.visible && !machineSheet.visible && !confirm.visible

  // ---- Test mode (dev only, press T): see dev/testMode.js ---------------------------
  // T freezes the shop and T again goes on exactly where it was.
  function enterTest() {
    const real = { minigame, dirt: { ...shop.dirt }, mud: { ...shop.mud }, signOut: shop.signOut, thirsty, hungry, days: new Map([...shop.machines, ...shop.bodega].map((m) => [m, m.days])) }
    const stopClerk = () => {
      returnMop()
      chore = null
      marker.hide()
      clerk.goTo([clerk.tile]) // forget where he was going and what for
    }
    stopClerk()
    minigame = null
    menu.close()
    hud.toast('Modo prueba')
    return () => {
      stopClerk()
      testTimers.length = 0
      for (const m of [...shop.machines, ...shop.bodega]) m.testRun = null
      clerk.stopTalking()
      for (const c of characters.filter((c) => c.test)) {
        ciber.settle(c)
        characters.splice(characters.indexOf(c), 1)
      }
      if (signTrip) {
        signTrip = null
        clerk.hidden = false
        clerk.canUseDoor = false
        clerk.walkTo(SHOP.entrance.x, SHOP.entrance.y - 2)
      }
      minigame = real.minigame
      shop.dirt = real.dirt
      shop.mud = real.mud
      for (const m of shop.machines) machines.sweepUnder(m) // what was placed during the test
      shop.signOut = real.signOut
      placeSignObject()
      thirsty = real.thirsty
      hungry = real.hungry
      clerk.setEmote(thirsty ? 'thirsty' : hungry ? 'hungry' : null)
      for (const [m, days] of real.days) m.days = days
      menu.close()
      if (cardPayment && !minigame) clerk.goTo(room.accessTiles(caja), () => onInteract(clerk, caja))
      if (forcedLetter && !mailman) mailAt = clock.hours // "Traer": the cartero comes now
      hud.toast('Fin de la prueba')
    }
  }

  // Chores on demand: even if the plant is watered (or dead) or the clerk isn't thirsty.
  function testChore(object) {
    if (object === boxes) return true
    const entry = object.machine
    if (entry?.type === 'planta') startChore('water', entry.x, entry.y, WATER_TIME, entry)
    else if (entry?.type === 'garrafon') startChore('drink', entry.x, entry.y, DRINK_TIME, entry)
    else {
      if (entry?.type === 'trapeador') for (let i = 0; i < 5; i++) dirtyFloor(1)
      return choreInteract(object)
    }
    return true
  }

  function testPlay(create, opts, onDone) {
    crumb('abre minijuego de prueba')
    minigame = create(screen, {
      time: pcTime(),
      ...opts,
      onDone: () => {
        minigame = null
        leaveSeat() // (Console Admin is set from the station's seat)
        onDone ? onDone() : clerk.say('¡Prueba lista!', 1.6)
      },
      onCancel: () => {
        minigame = null
        leaveSeat()
      },
    })
  }

  const test = import.meta.env.DEV
    ? createTestMode(screen, {
        // Not with a full-screen card open, nor (to turn it on) halfway through taking the sign out.
        canToggle: () => !lunch && !settingsCard.visible && !loansCard.visible && !historyCard.visible && !choiceCard.visible && !(supplyCard.visible || inventoryCard.visible || bodega.visible || confirm.visible || closedCard.visible) && (test.on || !signTrip),
        enter: enterTest,
        play: testPlay,
        chore: testChore,
        entryOf: (object) => machines.entryOf(object),
        isRegister: (object) => object === caja,
        // A recarga with a made-up customer's request, on the phones the shop has (practice saldo).
        get recarga() {
          const owned = Object.keys(shop.phones)
          if (!owned.length) return null
          return () => {
            let want
            do want = recargaRequest(Math.random, { register: Math.random() < 0.3 ? 'vos' : 'usted' })
            while (!owned.includes(want.carrier))
            testPlay(createRecargaGame, { want, phones: Object.fromEntries(owned.map((c) => [c, { saldo: 500 }])) })
          }
        },
        // Show a machine copying or printing by itself after its test.
        showCopying: (entry, want) => (entry.testRun = copyRun(want, MACHINES[entry.type])),
        showPrinting: (pages) => {
          const printer = machines.working('printer')[0]
          if (printer) printer.testRun = printRun(pages, printSpeed(printer))
        },
        // A made-up customer walks in and sits at a compu being necio (kind), to find and cut.
        testNecio(kind) {
          const entry = ciber.free()[0]
          if (!entry) return clerk.say('Ocupo una compu libre.', 2)
          const c = createCustomer({ ...SHOP.entrance, world, room, counters, speak: () => {}, student: kind !== 'paginas' && Math.random() < 0.5, onGone: (gone) => characters.splice(characters.indexOf(gone), 1) })
          c.test = true
          c.request = { type: 'internet', minutes: 60, price: 30, text: '' }
          characters.push(c)
          ciber.start(c, entry, kind)
        },
        boot: bootPc,
        // Control Ciber with made-up customers.
        playCiber() {
          if (ciber.sessions.some((s) => s.customer.test)) return openCiber() // someone to cut
          const list = ['activa', 'libre', 'fin', 'activa'].map((status, i) => ({ id: i, status, name: status === 'libre' ? null : ['Karla', '', 'Wendy', 'José'][i], left: 12 + i * 5, activity: ['paginas', '', '', 'juego'][i] }))
          list.push({ id: 4, status: 'pide', name: 'Iris', left: 0, activity: 'chat' }, { id: 5, status: 'pide', name: 'Rosa', left: 0, activity: 'tarea' })
          const queue = [{ id: 0, kind: 'sit', name: 'María', minutes: 30 }, { id: 1, kind: 'more', name: 'Iris', minutes: 15, compu: 4 }, { id: 2, kind: 'print', name: 'Rosa', pages: 4, color: true, compu: 5 }]
          const take = (id) => queue.splice(queue.findIndex((q) => q.id === id), 1)[0]
          testPlay(createCiberControl, {
            compus: () => list,
            waiting: () => queue,
            print(id) {
              const { compu } = take(id)
              list.find((c) => c.id === compu).status = 'fin'
              return null
            },
            assign(item, id) {
              const { name, minutes } = take(item)
              Object.assign(list[id], { status: 'activa', name, left: minutes, activity: ['web', 'tarea', 'chat'][Math.floor(Math.random() * 3)] })
            },
            cut(id) {
              list[id].status = 'cortada'
            },
            clock: pcTime,
          })
        },
        worn: (entry) => entry.wear >= WARN_AT,
        // The real gauges of the first working printer or plotter, copied so a test doesn't use them:
        // { ink, paper } (paper: one tray { p, n } for the print dialog, p given; all of them for the plotter).
        gauges(kind, p) {
          const entry = machines.working(kind)[0]
          if (!entry) return { ink: null, paper: null }
          const ink = inkGauges(entry)
          return {
            ink: ink && { ...ink, levels: { ...ink.levels } },
            paper: p ? { p, n: paperLeft(entry, p) } : { ...paperOf(entry) },
          }
        },
        // Real ink down to 10% (kept after T): to see the drop badge and a job refilling first.
        drainInk(entry) {
          for (const c of inksOf(MACHINES[entry.type])) inkOf(entry)[c] = 10
          clerk.say('Tinta al 10%.', 1.6)
        },
        feeRate: CARD_FEE,
      })
    : null

  function updateTest(dt) {
    if (view === 'street') return street.update(dt)
    runTimers(testTimers, dt)
    if (!minigame && !test.picking) for (const m of shop.machines) if (m.testRun && (m.testRun.t += dt) >= m.testRun.total) m.testRun = null
    if (!minigame && !test.picking) {
      updateChores(dt)
      clerk.update(dt)
      ciber.update(dt)
      consolas.update(dt)
      for (const c of [...characters]) if (c.test) c.update(dt)
      marker.update(dt)
      if (marker.tile && !clerk.busy) marker.hide()
    }
    minigame?.update(dt)
  }

  function handlePointer(e) {
    if (e.type === 'down') {
      getAudio()?.unlock()
      if (buttonAt(e.x, e.y)) sfx('tap')
    }
    // Dev cheats: T test mode; F adds money (only in `npm run dev`, never in a build).
    if (e.type === 'key') {
      if (e.key === 'f' && import.meta.env.DEV) {
        shop.money += CHEAT_MONEY
        hud.gain(CHEAT_MONEY)
      }
      if (e.key === 't' && import.meta.env.DEV) test.toggle()
      // W: the next weather for the whole day (then back to the day's own).
      if (e.key === 'w' && import.meta.env.DEV) hud.toast(`Clima: ${weather.cycle() ?? 'el del día'}`)
      return
    }
    if (minigame) return minigame.pointer(e)
    if (test?.picking) {
      if (e.type === 'down') test.tap(e.x, e.y)
      return
    }
    if (confirm.visible) {
      if (e.type === 'down') confirm.tap(e.x, e.y)
      return
    }
    if (foodCard.visible) {
      if (e.type === 'down') foodCard.tap(e.x, e.y)
      return
    }
    if (lunch && view === 'shop') return // coming in and eating
    if (e.type === 'down' && canSwitchView() && viewButton.hit(e.x, e.y)) {
      view = view === 'shop' ? 'street' : 'shop'
      return
    }
    if (settingsCard.visible) {
      if (e.type === 'down') settingsCard.tap(e.x, e.y)
      return
    }
    if (loansCard.visible) return loansCard.pointer(e)
    if (prologue.visible) return prologue.pointer(e)
    if (letterCard.visible) return letterCard.pointer(e)
    if (newspaper.visible) return newspaper.pointer(e)
    if (historyCard.visible) return historyCard.pointer(e)
    if (choiceCard.visible && view === 'shop') {
      if (e.type !== 'down') return
      const id = choiceCard.tap(e.x, e.y)
      if (id && id !== 'consumed') storyChoice(id)
      return
    }
    if (machineSheet.visible) return machineSheet.pointer(e)
    if (bodega.visible) return bodega.pointer(e)
    if (inventoryCard.visible) {
      if (e.type === 'down' && inventoryCard.tap(e.x, e.y) === 'surtir') supplyCard.open()
      return
    }
    if (supplyCard.visible) {
      if (e.type !== 'down') return
      const result = supplyCard.tap(e.x, e.y)
      if (result?.type === 'order') placeOrder(result)
      if (result?.type === 'buyMachine') buyMachine(result.machine)
      if (result?.type === 'buyPhone') buyPhone(result.carrier)
      if (result?.type === 'buySaldo') buySaldo(result.carrier, result.face)
      return
    }
    if (e.type === 'down' && view === 'shop' && canSwitchView()) {
      const choice = menu.tap(e.x, e.y)
      if (choice) return onMenu(choice)
    }
    if (view === 'street') return street.pointer(e)
    if (e.type !== 'down') return
    if (test?.on) {
      const cam = camera()
      return handleWorldTap(e.x - cam.x, e.y - cam.y) // the card and the tickets wait
    }
    const closed = closedCard.tap(e.x, e.y)
    if (closed === 'next') return openNextDay()
    if (closed) return
    const result = card.tap(e.x, e.y)
    if (result && result !== 'consumed') return onCardAction(result)
    if (result === 'consumed' || card.modal) return
    const chip = tickets.tap(e.x, e.y)
    if (chip) {
      if (signTrip) return
      chore = null
      returnMop()
      return goToJob(chip)
    }
    const cam = camera()
    handleWorldTap(e.x - cam.x, e.y - cam.y)
  }

  // Display cases show a jumble of goods: the more total stock, the more crammed they look.
  // What's in stock, drawn on the furniture: the display cases show their goods behind the
  // glass (by group and amount), the back shelf has boxes for the total stock.
  // The sheet coming out of a machine that's printing (one per page).
  function drawPageOut(ctx, entry, x, y) {
    const run = runOf(entry)
    const out = PAGE_OUT[entry.type]
    if (run?.kind !== 'print' || run.t >= run.total || !out) return
    const len = 1 + Math.round(sweep(run) * 6)
    const [w, h] = out.side ? [len, 4] : [8, len]
    ctx.fillStyle = PALETTE.k
    ctx.fillRect(x + out.x - (out.side ? 0 : 1), y + out.y - (out.side ? 1 : 0), w + (out.side ? 1 : 2), h + (out.side ? 2 : 1))
    ctx.fillStyle = PALETTE.w
    ctx.fillRect(x + out.x, y + out.y, w, h)
  }

  function drawCaseGoods(ctx, o, x, y) {
    if (o.machine) return drawPageOut(ctx, o.machine, x, y)
    if (o.id === 'estante') {
      const total = shop.inventory.reduce((sum, item) => sum + (ITEM[item.id]?.forShop ? 0 : item.stock), 0)
      const count = total > 0 ? Math.max(1, Math.round(Math.min(1, total / FULL_STOCK) * SHELF_BOXES)) : 0
      for (const [sprite, dx, dy] of shelfBoxes(count)) drawSprite(ctx, sprite, x + dx, y + dy)
      return
    }
    const index = counters.indexOf(o)
    if (index < 0) return
    for (const [sprite, dx, dy] of caseGoods(index, shop.inventory)) drawSprite(ctx, sprite, x + dx, y + dy)
    // The glass goes over the goods: a light tint and a few shine streaks.
    ctx.globalAlpha = 0.3
    drawSprite(ctx, GLASS_TOP, x + 2, y + 2)
    drawSprite(ctx, GLASS_FRONT, x + 2, y + 11)
    ctx.globalAlpha = 0.65
    drawSprite(ctx, GLASS_TOP_SHINE, x + 2, y + 2)
    drawSprite(ctx, GLASS_FRONT_SHINE, x + 2, y + 11)
    ctx.globalAlpha = 1
  }

  // ---- Supplies ---------------------------------------------------------------
  let boxes = null // the delivered boxes, waiting by the door

  // Machines go to the bodega; the player places them.
  function buyMachine(type) {
    shop.money -= MACHINES[type].price
    equipment += MACHINES[type].price
    hud.spend(MACHINES[type].price)
    machines.buy(type)
  }

  function placeOrder(order) {
    shop.money -= order.cost
    hud.spend(order.cost)
    shop.delivery = { supplier: order.supplier, suppliers: order.suppliers, items: order.items, hoursLeft: DELIVERY_HOURS, state: 'onTheWay' }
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
      suppliers: d.suppliers,
      world,
      start: SHOP.entrance,
      drop,
      later,
      say: (c, text) => c.say(text, 3),
      onDrop: (tile) => {
        sfx('boxes')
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

  // Breadcrumbs for the error report: what's on screen and the jobs, logged when they change.
  const CARDS = { card, choiceCard, supplyCard, inventoryCard, bodega, confirm, settingsCard, loansCard, historyCard, newspaper, prologue, letterCard, foodCard, closedCard }
  function watchState() {
    watch('vista', view)
    watch('minijuego', minigame ? 'abierto' : '')
    watch('menú', menu.open ? 'abierto' : '')
    watch('tarjetas', Object.keys(CARDS).filter((k) => CARDS[k].visible).join(', '))
    watch('trabajos', jobs.map((j) => `${j.kind}:${j.status}`).join(' '))
    watch('modo prueba', test?.on ? 'sí' : '')
  }

  // The weather in the shop: the power going and coming back, the rush after the rain, the heat.
  function updateWeatherEffects(dt) {
    const w = weather.now()
    if (!w.powerOut) fanTime += dt
    if (w.powerOut !== powerWasOut) {
      powerWasOut = w.powerOut
      setPowerOff(w.powerOut)
      sfx(w.powerOut ? 'boom' : 'ready')
      hud.toast(w.powerOut ? '¡Se fue la luz!' : '¡Volvió la luz!')
      if (view === 'shop') {
        clerk.say(randomLine(w.powerOut ? POWER_OUT_LINES : POWER_BACK_LINES), 2.5)
        const waiting = customers().filter((c) => c.state === 'waiting')
        if (w.powerOut && waiting.length) later(2.8, () => waiting[0].state === 'waiting' && speech.say(waiting[0], randomLine(POWER_OUT_CUSTOMER), 2.4, { optional: true }))
      }
    }
    // The rain stops: people who waited it out come quickly.
    const pouring = pouringNow(w)
    if (wasPouring && !pouring) {
      rushLeft = RUSH.count
      customerTimer = Math.min(customerTimer, 2 + Math.random() * 3)
    }
    wasPouring = pouring
    // A scorching afternoon: the clerk complains now and then (half as often with a fan).
    if (view === 'shop' && scorching(w) && !clock.over && (heatTalkIn -= dt) <= 0 && !clerk.busy && !clerk.talking) {
      heatTalkIn = (60 + Math.random() * 60) * (hasFan() ? 2 : 1)
      clerk.say(randomLine(HEAT_LINES), 2.2)
    }
  }
  // The gap to the next customer, by the weather: longer in real rain, shorter in the rush after.
  function weatherGap() {
    if (rushLeft > 0) {
      rushLeft--
      return RUSH.gap
    }
    return RAIN_GAP[weather.now().raining] ?? 1
  }

  function update(dt) {
    time += dt
    watchState()
    getAudio()?.music(view === 'street' ? 'street' : 'shop')
    for (const e of input.consumeEvents()) handlePointer(e)
    hud.update(dt)
    foodCard.update(dt)
    supplyCard.update(dt)
    settingsCard.update(dt)
    loansCard.update(dt)
    newspaper.update(dt)
    prologue.update(dt)
    bodega.update(dt)
    machineSheet.update(dt)
    choiceCard.update(dt)
    // Ordering supplies, arranging the bodega, the menu, a question or a regular's decision stop
    // time: clock, customers and deliveries wait.
    if (choiceCard.visible || supplyCard.visible || inventoryCard.visible || bodega.visible || menu.open || confirm.visible || settingsCard.visible || loansCard.visible || historyCard.visible || newspaper.visible || prologue.visible || letterCard.visible) return
    // Eating: the whole shop waits (the clock too).
    if (lunch && view === 'shop') return updateLunch(dt)
    weather.update(dt)
    updateWeatherEffects(dt)
    if (test?.on) return updateTest(dt)
    updateDelivery(dt)
    updateRepair(dt)
    if (view === 'street') {
      street.update(dt) // shop and clock are paused
      return
    }

    const powerOut = weather.powerOut()
    clock.update(powerOut ? dt / POWER_SLOW : dt) // a power cut feels long
    clerk.speed = sugarRush() ? SWEET_SPEED : 1
    updateMail()
    // Closing with the cartero still waiting: the clerk remembers him (once).
    if (clock.over && mailman?.state === 'waiting' && !mailman.nagged) {
      mailman.nagged = true
      clerk.say('Falta el cartero...', 3)
    }
    // Customers keep coming: up to the hour's limit at once, and only while nobody else is still
    // waiting to be attended (the others are being served).
    const doorFree = !characters.some((c) => c.occupies(SHOP.entrance.x, SHOP.entrance.y))
    const unattended = customers().filter((c) => c.state === 'entering' || (c.state === 'waiting' && !c.patiencePaused)).length
    if ((customerTimer -= dt) <= 0 && doorFree && !powerOut && customers().length < maxCustomers(clock.hours) && unattended < MAX_WAITING && clock.hours < LAST_CUSTOMER) {
      spawnCustomer(story.due(clock.hours)) // a regular from the story, when one is due
      customerTimer = nextGap(clock.hours) * (shop.signOut ? SIGN_GAP : 1) * karmaGap() * (storyEvent()?.quiet ?? 1) * weatherGap() // the next one: less of a wait with the sign out and a good fame, more on a quiet holiday or in the rain
    }
    // Closing time: once the last customer is gone, show the day's summary.
    if (clock.over && !closedCard.visible && !transaction && !jobs.length && characters.length === 1) {
      deposit() // cash left in hand goes into the register before counting the day
      if (shop.signOut) {
        shop.signOut = false // brought in for the night
        placeSignObject()
      }
      const earned = shop.money - moneyAtOpen
      shop.history = [...shop.history, earned + equipment].slice(-HISTORY_DAYS) // buying machines isn't earning less
      shop.stats.earned += earned + equipment
      if (!shop.stats.best || earned + equipment > shop.stats.best.amount) shop.stats.best = { day: clock.day, amount: earned + equipment }
      closedCard.show(clock.day, earned + equipment, payInstallment(shop), equipment, yearDone(story.day) ? null : `${dateOf(story.day).day} de ${dateOf(story.day).month}`, remittance ? [`Remesa de tía Lidia: +L${remittance}`] : []) // the loan's installment comes out by itself
      save() // autosave between days
    }
    runTimers(timers, dt)

    // A power cut: machines stop where they are and the ciber's and consoles' time waits.
    if (!powerOut) {
      updateMachines(dt)
      ciber.update(dt)
      consolas.update(dt)
    }
    // Patience: noise wears them out, so does a scorching afternoon with no fan; in a power cut
    // they wait it out.
    const rate = powerOut ? 0 : (ciber.noisy() ? NOISE_PATIENCE : 1) * (scorching() && !hasFan() ? HEAT_PATIENCE : 1)
    for (const c of customers()) c.patienceRate = rate
    trackMud()
    // Paying by card and something cut them off: they try the register again.
    const payer = cardPayment?.customer
    if (payer && !payer.busy && cardPayment.walking && !atRegister(payer, 'down')) walkToRegister(payer)
    updateChores(dt)
    for (let i = effects.length - 1; i >= 0; i--) if ((effects[i].t -= dt) <= 0) effects.splice(i, 1)
    drawerOpen -= dt
    for (let i = floaters.length - 1; i >= 0; i--) if ((floaters[i].t -= dt) <= 0) floaters.splice(i, 1)
    speech.update(dt)
    for (const c of [...characters]) c.update(dt)
    marker.update(dt)
    if (marker.tile && !clerk.busy) marker.hide()
    card.update(dt)
    minigame?.update(dt)
  }

  // Sky behind the window glass, by time of day (stars at night).
  function drawSky(ctx, cam, light, wx) {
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
    drawRain(ctx, { x: gx, y: gy, w, h }, wx, 3) // rain outside the back window
  }

  // Light map: ambient + daylight from the door and window; at night the ceiling lights
  // light the whole shop evenly (the door and front windows still show the night outside).
  function drawLights(lctx, cam, light) {
    const L = SHOP.lights
    const win = SHOP.decals.find((d) => d.window)
    const at = (l) => ({ ...l, cx: cam.x + l.cx, cy: cam.y + l.cy })
    // Light stays inside the room (walls included).
    const bounds = { x0: cam.x, y0: cam.y, x1: cam.x + room.pixelWidth, y1: cam.y + room.pixelHeight }
    if (light.tubesOn) {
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
    if (light.tubesOn) for (const t of L.tubes) lctx.fillRect(cam.x + t.x - 11, cam.y + t.y - 2, 22, 5)
  }

  // The console stations' TVs (after lighting: they glow): the game when it faces us, a flicker
  // from the side; a bubble asking for more time, red when they're on their way to pay.
  function drawConsolas(ctx, cam) {
    for (const e of consolas.stations()) {
      const s = consolas.of(e)
      const { x, y } = room.objectPixel(machines.objectOf(e), cam)
      const facing = compuFacing(e)
      const glass = TV_GLASS[facing]
      const r = { x: x + glass.x, y: y + glass.y, w: glass.w, h: glass.h }
      if (weather.powerOut()) {
        ctx.fillStyle = PALETTE.N // no power: the TV is off
        ctx.fillRect(r.x, r.y, r.w, r.h)
      } else if (s?.state === 'playing') {
        if (facing === 'up') drawGame(ctx, r, s.game, time)
        else {
          ctx.fillStyle = PALETTE[Math.floor(time * 4) % 2 ? 'x' : 'c']
          ctx.fillRect(r.x, r.y, r.w, r.h)
        }
      } else {
        ctx.fillStyle = PALETTE[s?.state === 'toPay' ? (Math.floor(time * 3) % 2 ? 'r' : 'R') : 'N']
        ctx.fillRect(r.x, r.y, r.w, r.h)
      }
      if (s?.state === 'asking') {
        // A little bubble with a clock and a plus: one more game.
        const ay = (facing === 'down' ? y + 12 : y - 15) - (Math.floor(time * 3) % 2)
        ctx.fillStyle = PALETTE.k
        ctx.fillRect(x + 1, ay, 14, 13)
        ctx.fillStyle = PALETTE.y
        ctx.fillRect(x + 2, ay + 1, 12, 11)
        ctx.fillStyle = PALETTE.k
        ctx.fillRect(x + 4, ay + 6, 8, 2)
        ctx.fillRect(x + 7, ay + 3, 2, 8)
      }
    }
  }

  // The compus' screens (after lighting: they glow) and their time left.
  function drawCompus(ctx, cam) {
    const notes = []
    for (const e of ciber.compus()) {
      const asking = ciber.of(e)?.state === 'asking'
      const { x, y } = room.objectPixel(machines.objectOf(e), cam)
      const s = ciber.of(e)
      const on = s?.state === 'active'
      const owes = s?.state === 'toPay'
      ctx.fillStyle = PALETTE[weather.powerOut() ? 'N' : on ? GLOW[s.activity] : owes ? (Math.floor(time * 3) % 2 ? 'r' : 'R') : asking ? (Math.floor(time * 3) % 2 ? 'y' : 'Y') : 'B']
      const facing = compuFacing(e)
      const glass = SCREEN[facing]
      ctx.fillRect(x + glass.x, y + glass.y, glass.w, glass.h)
      if (asking) {
        // A little bubble with what they want: a clock with a plus, or a sheet.
        const ay = (facing === 'down' ? y + 12 : y - 15) - (Math.floor(time * 3) % 2)
        ctx.fillStyle = PALETTE.k
        ctx.fillRect(x + 1, ay, 14, 13)
        ctx.fillStyle = PALETTE.y
        ctx.fillRect(x + 2, ay + 1, 12, 11)
        if (s.ask.kind === 'print') drawSprite(ctx, JOB_ICONS.print, x + 4, ay + 3)
        else {
          ctx.fillStyle = PALETTE.k
          ctx.fillRect(x + 4, ay + 6, 8, 2)
          ctx.fillRect(x + 7, ay + 3, 2, 8)
        }
      }
      if (!on) continue
      if (s.necio?.kind === 'bulla') notes.push([x, y])
      ctx.fillStyle = PALETTE.K // something moving on the screen
      if (facing === 'up') for (let i = 0; i < 3; i++) ctx.fillRect(x + glass.x + 1, y + glass.y + 1 + i * 2, 2 + ((Math.floor(time * 3) + i * 3) % 6), 1)
      const label = String(Math.ceil(s.left))
      const w = textWidth(label) + 4
      const ly = facing === 'down' ? y + 14 : y - 13 // on the desk when their face is above it
      ctx.fillStyle = PALETTE[s.left <= 5 ? 'r' : 'k']
      ctx.fillRect(x + 8 - Math.floor(w / 2), ly + 1, w, 10)
      drawLabel(ctx, label, x + 10 - Math.floor(w / 2), ly, 'w')
    }
    // Music out loud: notes floating up, over everything.
    for (const [x, y] of notes)
      for (let i = 0; i < 3; i++) {
        const k = (time * 0.6 + i / 3) % 1
        ctx.globalAlpha = 1 - k * 0.7
        const nx = x + 4 + Math.round(Math.sin(k * 7 + i * 2) * 7), ny = y - 4 - Math.round(k * 22)
        drawSprite(ctx, NOTE, nx, ny)
        ctx.globalAlpha = 1
      }
  }

  function render() {
    const { ctx, width, height } = screen
    clearButtons()
    if (minigame) {
      minigame.draw(ctx)
      drawGuide(ctx, minigame.guide?.(), time)
      return
    }
    if (view === 'street') {
      street.draw(ctx, { topMin: BAR_H + 1 })
      hud.draw(ctx)
      if (test?.on) test.drawTag(ctx, BAR_H)
      foodCard.draw(ctx)
      if (canSwitchView()) viewButton.draw(ctx, 'Tienda')
      else viewButton.hide()
      menu.hide()
      return
    }
    const cam = camera()
    const wx = weather.now()
    const light = sampleLighting(clock.hours, wx)

    ctx.fillStyle = BACKGROUND
    ctx.fillRect(0, 0, width, height)

    room.drawBase(ctx, cam, (c) => drawSky(c, cam, light, wx))
    drawDirt(ctx, cam)

    // Y-sort furniture and characters (by the bottom of their tile) so they overlap correctly.
    const drawables = room.objects.map((o) => ({ y: room.sortY(o), draw: () => room.drawObject(ctx, o, cam, drawCaseGoods) }))
    for (const c of characters) if (!c.hidden) drawables.push({ y: c.pixel().py + TILE, draw: () => c.draw(ctx, cam) })
    // A chair's backrest goes over whoever is sitting on it.
    for (const s of ciber.sessions)
    {
      const back = CHAIR_BACK[compuFacing(s.entry)]
      const c = chairOf(s.entry)
      if ((s.state === 'active' || s.state === 'asking') && back) drawables.push({ y: (c.y + 1) * TILE + 0.5, draw: () => drawSprite(ctx, back, cam.x + c.x * TILE, cam.y + (c.y + 1) * TILE - back.length) })
    }
    for (const s of consolas.sessions) {
      const back = CHAIR_BACK[compuFacing(s.entry)]
      const c = chairOf(s.entry)
      if ((s.state === 'playing' || s.state === 'asking') && back) drawables.push({ y: (c.y + 1) * TILE + 0.5, draw: () => drawSprite(ctx, back, cam.x + c.x * TILE, cam.y + (c.y + 1) * TILE - back.length) })
    }
    // What the clerk carries goes just in front of him, or just behind when he faces up (his
    // body hides what's in his hands; the mop's handle and the sign stick out).
    const carry = (draw) => !clerk.hidden && drawables.push({ y: clerk.pixel().py + TILE + (clerk.facing === 'up' ? -0.5 : 0.5), draw })
    if (mopHeld) carry(() => drawMopHeld(ctx, cam))
    if (cashInHand || jobs.some((j) => j.status === 'held')) carry(() => drawHeld(ctx, cam))
    if (lunchBoxShown()) drawables.push({ y: 6 * TILE + 0.5, draw: () => drawLunchBox(ctx, cam) }) // on the display case
    if (lunch?.stage === 'eat') drawables.push({ y: 6 * TILE + 0.5, draw: () => drawLunchFood(ctx, cam) }) // on top of the counter
    // The recargas phones on the register counter, next to the cash box.
    const phonesOwned = Object.keys(shop.phones)
    if (phonesOwned.length)
      drawables.push({
        y: room.sortY(caja) + 0.5,
        draw: () => {
          const { x, y } = room.objectPixel(caja, cam)
          phonesOwned.forEach((c, i) => drawSprite(ctx, SMALL_PHONES[c], x + 19 + i * 6, y - 7 + i))
        },
      })
    // Back from Baleadas Tita: the bag in his hands from the door to where he eats (like on the street).
    if (lunch?.stage === 'walkIn' && !lunch.home)
      carry(() => {
        const { px, py } = clerk.pixel()
        drawSprite(ctx, FOOD_BAG, cam.x + px + 3, cam.y + py + TILE - 12 - (clerk.facing === 'up' ? HOLD_LIFT : 0))
      })
    if (signTrip?.carrying)
      carry(() => {
        const { px, py } = clerk.pixel()
        drawSprite(ctx, SIGN_CARRIED, cam.x + px + 3, cam.y + py - 2)
      })
    drawables.sort((a, b) => a.y - b.y)
    for (const d of drawables) d.draw()

    for (const o of SHOP.lights.outside) drawRain(ctx, { x: cam.x + o.x, y: cam.y + o.y, w: o.w, h: o.h }, wx, 4) // outside the door and the front windows (over their bars)
    room.drawCeiling(ctx, cam, fanTime)
    // Ceiling tubes are see-through, like the fan.
    ctx.globalAlpha = TUBE_ALPHA
    for (const t of SHOP.lights.tubes) drawSprite(ctx, light.tubesOn ? TUBE.on : TUBE.off, cam.x + t.x - 11, cam.y + t.y - 2)
    ctx.globalAlpha = 1

    // Lighting covers the world only; UI below stays readable.
    // The shop's lights only change with the game minute (and the camera): rebuilt once a real second.
    const lightKey = `${Math.floor(clock.hours * 60)}|${cam.x}|${cam.y}|${room.pixelWidth}|${wx.flash.toFixed(2)}|${wx.overcast.toFixed(2)}|${wx.heat.toFixed(2)}`
    lightMap.apply(ctx, light.ambient, (lctx) => drawLights(lctx, cam, light), lightKey)

    drawCompus(ctx, cam)
    drawConsolas(ctx, cam)
    drawMachineStatus(ctx, cam)
    drawRegisterCash(ctx, cam)
    drawChores(ctx, cam)
    if (lunch?.stage === 'happy') drawLunchHearts(ctx, cam)
    drawShopGuide(ctx, cam)
    for (const f of floaters) {
      const k = 1 - f.t / 1.4
      const w = textWidth(f.text, { bold: true })
      drawLabel(ctx, f.text, Math.round(cam.x + f.x - w / 2), Math.round(cam.y + f.y - 12 - k * 10), f.color, { bold: true })
    }
    marker.draw(ctx, cam)
    for (const c of characters) c.drawBubble(ctx, cam, width)
    if (!test?.on) card.draw(ctx, cam.y + CARD_BELOW_ROW * TILE + 6)
    if (!test?.on) choiceCard.draw(ctx, cam.y + CARD_BELOW_ROW * TILE + 6)
    hud.draw(ctx)
    if (test?.on) test.drawTag(ctx, BAR_H)
    else tickets.draw(ctx, jobs)
    supplyCard.draw(ctx)
    inventoryCard.draw(ctx)
    bodega.draw(ctx)
    machineSheet.draw(ctx)
    settingsCard.draw(ctx)
    loansCard.draw(ctx)
    historyCard.draw(ctx)
    newspaper.draw(ctx)
    prologue.draw(ctx)
    letterCard.draw(ctx)
    closedCard.draw(ctx)
    confirm.draw(ctx)
    test?.drawPicker(ctx)
    if (canSwitchView() && !test?.picking) {
      viewButton.draw(ctx, 'Calle')
      menu.draw(ctx)
    } else {
      viewButton.hide()
      menu.hide()
    }
  }

  // Read-only peek at the game state (for dev tools and tests).
  const inspect = () => ({ guideTargets, weather, ciber, consolas, room, world, test, pick: (x, y) => pickAt(x, y), recarga: () => recarga, chores: () => ({ signTrip, signOut: shop.signOut, mopHeld, chore, thirsty, thirstAt, hungry, hungerAt, lunch, plants: placedOf('planta').map((p) => plantStage(p)) }), cash: () => cashInHand, cardPayment: () => cardPayment, menu, inventoryCard, snapshot, shop, characters, clerk, transaction, jobs, card, minigame, clock, closedCard, street, view, supplyCard, foodCard, settingsCard, loansCard, historyCard, choiceCard, newspaper, prologue, letterCard, mail: () => ({ mailman, mailAt, due: letterDue() }), story, bodega, machines, confirm, boxes: () => boxes, camera: camera() })

  // ---- Saving -----------------------------------------------------------------

  // What goes in the save. Customers and open tickets aren't kept: a mid-day save
  // resumes at that time with an empty shop; after closing it opens the next morning.
  function snapshot() {
    const nextMorning = clock.over
    return {
      shopName: shop.name,
      clerkGender: clerkGender(),
      day: nextMorning ? clock.day + 1 : clock.day,
      hours: nextMorning ? SHIFT_START : clock.hours,
      money: shop.money + cashInHand + (cardPayment?.amount ?? 0) + ciber.owed() + consolas.owed(), // cash in hand counts
      stock: Object.fromEntries(shop.inventory.map((i) => [i.id, i.stock])),
      machines: shop.machines.map(({ uid, type, x, y, paid, status, wear, strikes, days, paper, ink }) => ({ uid, type, x, y, paid, status: status === 'broken' ? 'broken' : 'idle', wear, strikes, days, paper: paper && { ...paper }, ink: ink && { ...ink } })),
      decor: 1, // this save has decorations among its machines
      bodega: shop.bodega.map((b) => ({ ...b })),
      delivery: shop.delivery && { supplier: shop.delivery.supplier.id, suppliers: (shop.delivery.suppliers ?? [shop.delivery.supplier]).map((s) => s.id), items: shop.delivery.items, hoursLeft: Math.max(0, shop.delivery.hoursLeft), arrived: ['inShop', 'dropped'].includes(shop.delivery.state) },
      dirt: { ...shop.dirt },
      mud: { ...shop.mud },
      signOut: nextMorning ? false : shop.signOut,
      phones: Object.fromEntries(Object.entries(shop.phones).map(([c, p]) => [c, { ...p }])),
      hungry: nextMorning ? false : hungry,
      ateHome: nextMorning ? false : ateHome,
      sweetTurns: nextMorning ? 0 : sweetTurns,
      sweetUntil: nextMorning ? 0 : sweetUntil,
      loan: shop.loan && { ...shop.loan },
      story: story.snapshot(),
      weather: nextMorning ? null : weather.snapshot(), // the next morning rolls its own
      stats: JSON.parse(JSON.stringify(shop.stats)),
      history: [...shop.history],
      repair: shop.repair && { uid: shop.repair.uid, hoursLeft: shop.repair.state === 'onTheWay' ? Math.max(0, shop.repair.hoursLeft) : 0 },
    }
  }

  function save() {
    return writeSave(snapshot())
  }

  // ---- The story's decisions (data/story/chapters.js) ----------------------------
  // Pay from the cash in hand first, then the register (a gift, a fine).
  function spend(amount) {
    const fromHand = Math.min(cashInHand, amount)
    cashInHand -= fromHand
    shop.money = Math.max(0, shop.money - (amount - fromHand))
    hud.spend(amount)
  }

  function storyChoice(choiceId) {
    const { customer, choices } = transaction
    const id = customer.story.id
    crumb(`capítulo ${id}: ${choiceId}`)
    const chosen = story.choose(id, choiceId, choices)
    if (chosen.cost) spend(chosen.cost)
    choiceCard.close()
    transaction = null
    const r = REACTIONS[id][choiceId]
    clerk.say(r.clerk, 2.4)
    later(1.6, () => speech.say(customer, r.them, 3))
    const out = (amount, items = []) => {
      // Hand over what they take and get paid, then they say goodbye and go.
      for (const [itemId, qty] of items) {
        const item = shop.inventory.find((i) => i.id === itemId)
        if (item) item.stock -= Math.min(qty, item.stock)
      }
      later(3.2, () => finish(customer, amount))
    }
    const leaves = () => {
      customer.state = 'served'
      later(4.6, () => customer.leave())
    }
    // A copy job for Nando's drawings (free or paid), like any other ticket.
    const copies = (free) => {
      customer.request = { type: 'copia', doc: 'carta', color: false, twoSided: false, qty: 5, free, text: 'Cinco copias de mis dibujos.' }
      if (whyNot(customer.request)) {
        later(3.2, () => speech.say(customer, 'Ah... no tiene cómo sacarlas. Otro día será.', 2.5))
        return leaves()
      }
      jobs.push({ customer, kind: JOB_KIND.copia, status: 'todo' })
      customer.state = 'ticket'
    }
    if (id === 'kevin-fiado') {
      const stock = (itemId) => shop.inventory.find((i) => i.id === itemId)?.stock ?? 0
      if (choiceId === 'fiar') {
        const list = [['cuaderno-espiral', Math.min(1, stock('cuaderno-espiral'))], ['lapiz', Math.min(2, stock('lapiz'))]]
        const total = list.reduce((sum, [itemId, qty]) => sum + qty * ITEM[itemId].price, 0)
        return out(Math.max(0, total - 20), list)
      }
      const lapices = Math.min(2, stock('lapiz'))
      return lapices ? out(lapices * ITEM.lapiz.price, [['lapiz', lapices]]) : leaves()
    }
    if (id === 'nando-dibujos') {
      if (choiceId === 'reir') return leaves()
      return copies(choiceId === 'regalar')
    }
    if (id === 'marta-fiado') {
      // Then the neighborhood's voice: what people say about the shop.
      later(4.4, () => speech.say(customer, MARTA_GOSSIP[karmaTier()], 3.5))
      if (choiceId === 'no') {
        customer.state = 'served'
        return later(8, () => customer.leave())
      }
      const qty = Math.min(3, shop.inventory.find((i) => i.id === 'cuaderno-cosido')?.stock ?? 0)
      story.flags.martaOwes = (story.flags.martaOwes ?? 0) + qty * ITEM['cuaderno-cosido'].price
      for (const it of shop.inventory) if (it.id === 'cuaderno-cosido') it.stock -= qty
      return later(7, () => finish(customer, 0))
    }
    if (id === 'lic-identidad') {
      if (choiceId === 'negar') return leaves()
      // Two copies of someone else's ID, both sides, and he pays double.
      customer.request = { type: 'copia', doc: 'identidad', color: false, twoSided: true, qty: 2, double: true, text: 'Dos copias de la identidad, de los dos lados.' }
      if (whyNot(customer.request)) return leaves()
      jobs.push({ customer, kind: JOB_KIND.copia, status: 'todo' })
      customer.state = 'ticket'
      return
    }
    if (id === 'brayan-barrer') {
      if (choiceId === 'no') return leaves()
      const prize = brayanPrize()
      story.flags.brayanPremio = prize
      customer.state = 'served'
      // He mops the whole shop.
      later(3.5, () => {
        shop.dirt = {}
        shop.mud = {}
        sfx('ready')
        hud.toast('Brayan dejó la tienda rechinando de limpia.')
      })
      const station = consolas.free()[0]
      if (prize.includes('consola') && station) {
        // Fifteen minutes on the house.
        return later(5, () => {
          customer.request = { type: 'consola', model: station.type, minutes: 15, price: 0, free: true, text: 'Quince minutos.' }
          consolas.start(customer, station, 15)
        })
      }
      if (prize === 'un lápiz') for (const it of shop.inventory) if (it.id === 'lapiz' && it.stock) it.stock--
      later(5, () => speech.say(customer, `¡Gracias por ${prize}!`, 2.5))
      return later(7, () => customer.leave())
    }
    // A job for the regular: the first of these requests the shop can do (else they go).
    const job = (...requests) => {
      const r = requests.find((q) => !whyNot(q))
      if (!r) {
        later(3.2, () => speech.say(customer, 'Ah... no tiene cómo hacerlo. Otro día será.', 2.5))
        return leaves()
      }
      customer.request = r
      jobs.push({ customer, kind: JOB_KIND[r.type], status: 'todo' })
      customer.state = 'ticket'
    }
    const copyOf = (doc, qty, extra = {}) => ({ type: 'copia', doc, color: false, twoSided: false, qty, text: `${qty} copias.`, ...extra })
    const pay = (amount) => later(3.2, () => finish(customer, amount)) // they hand over money, then go
    if (id === 'kevin-feria') {
      const half = choiceId === 'descuento'
      return job(
        { type: 'ploteo', kind: 'plano', qty: 1, file: 'CARTEL', text: 'El cartel de la feria.', half },
        { type: 'impresion', color: true, pages: 2, file: 'CARTEL', text: 'El cartel de la feria.', half },
        copyOf('carta', 2, { color: true, half }),
        copyOf('carta', 2, { half }),
      )
    }
    if (id === 'nando-empaste') {
      if (choiceId === 'reir') return leaves()
      return job({ type: 'encuadernado', pages: 40, text: 'Mi proyecto, cuarenta hojas.', free: choiceId === 'defender' })
    }
    if (id === 'marta-cobro') {
      const owed = story.flags.martaOwes ?? 0
      story.flags.martaOwes = 0
      return choiceId === 'perdonar' ? leaves() : pay(owed)
    }
    if (id === 'lic-partida') return choiceId === 'hacer' ? pay(300) : leaves()
    if (id === 'estelita-matricula') return job(copyOf('constancia', 3, { free: choiceId === 'regalar' }))
    if (id === 'nando-suiza') {
      if (choiceId === 'sonar') return leaves()
      const free = choiceId === 'ayudar'
      return job({ type: 'escaneo', pages: 3, text: 'Mis planos, tres hojas.', free }, copyOf('carta', 3, { free }))
    }
    if (id === 'brayan-mama') {
      if (choiceId === 'gracias') later(3, () => {
        hungry = false // rosquillas
        clerk.setEmote(null)
        clerk.say('¡Qué ricas estas rosquillas!', 2)
      })
      return leaves()
    }
    if (id === 'inspector') {
      if (choiceId === 'multa') later(1.5, () => spend(1000))
      return leaves()
    }
    if (id === 'kevin-tesis') {
      // He pays back what he owed, and his mom's thanks.
      if (story.flags.kevinOwes) {
        later(2.6, () => {
          cashInHand += story.flags.kevinOwes + 30
          sfx('coin')
          const { px, py } = clerk.pixel()
          floatText(`+L${story.flags.kevinOwes + 30}`, px + 8, py + 2)
          story.flags.kevinOwes = 0
        })
      }
      const half = choiceId === 'descuento'
      return job({ type: 'empastado', pages: 80, cover: 'azul', text: 'Mi tesis, ochenta hojas, pasta azul.', half }, { type: 'encuadernado', pages: 80, text: 'Mi tesis, ochenta hojas.', half })
    }
    if (id === 'navidad') {
      later(3, () => {
        hungry = false // nacatamales
        clerk.setEmote(null)
        clerk.say('¡Qué ricos nacatamales! Esto es Navidad.', 2.5)
      })
      return leaves()
    }
    if (id === 'nando-final') {
      const helps = story.flags.nandoHelps ?? 0
      const gift = helps >= 3 ? 6000 : helps >= 1 ? 2000 : 0
      if (gift) later(3.4, () => {
        shop.money += gift
        moneyAtOpen += gift // a gift isn't the day's earnings
        hud.gain(gift)
        sfx('coin')
        hud.toast(`¡Nando le donó L${gift}!`)
      })
      return leaves()
    }
    leaves()
  }
  // What Brayan asks for, by what the shop has: a game, a bobaloo, or a pencil.
  const brayanPrize = () => (consolas.stations().length ? 'quince minutos en la consola' : placedOf('bobaloos').length ? 'un bobaloo' : 'un lápiz')

  // Banco Atlas (☰ → Préstamos): borrow (confirm, then read and sign the contract), or pay it off.
  // In test mode (T) it's practice: every amount, any day, and signing doesn't lend anything.
  function openLoans() {
    const practice = Boolean(test?.on)
    loansCard.open(
      { loan: practice ? null : shop.loan, limit: practice ? LOAN_AMOUNTS.at(-1) : loanLimit(clock.day, shop.history), money: shop.money, vars: { tienda: shop.name, dueno: toClerk({ m: 'dueño', f: 'dueña' }) } },
      {
        ask: (amount, days, go) => confirm.show('Banco Atlas', `¿Pedir L${amount} prestados?`, go),
        onSigned: (amount, days) => {
          if (practice) return hud.toast('Préstamo de prueba')
          shop.loan = newLoan(amount, days)
          shop.money += amount
          moneyAtOpen += amount // a loan isn't the day's earnings
          hud.gain(amount)
          sfx('coin')
          hud.toast(`¡Le depositaron L${amount}!`)
        },
        onPay: () =>
          confirm.show('Banco Atlas', `¿Pagar los L${shop.loan.owed} de una vez?`, () => {
            const owed = shop.loan.owed
            shop.money -= owed
            moneyAtOpen -= owed
            hud.spend(owed)
            shop.loan = null
            loansCard.close()
            sfx('clin')
            hud.toast('¡Préstamo pagado!')
          }),
      },
    )
  }

  function onMenu(choice) {
    crumb(`menú: ${choice}`)
    if (test?.on && (choice === 'salvar' || choice === 'salir')) return hud.toast('Salga de la prueba (T)')
    if (choice === 'inventario') inventoryCard.open()
    if (choice === 'surtir') supplyCard.open()
    if (choice === 'bodega') bodega.open()
    if (choice === 'prestamos') openLoans()
    if (choice === 'historia')
      historyCard.open(
        () => ({ story, stats: shop.stats, today: { customers: customersToday, earned: shop.money + cashInHand - moneyAtOpen + equipment }, testing: Boolean(test?.on), karma: getKarma() }),
        { onForce: (id) => (story.force(id), hud.toast('Llega al salir de la prueba (T)')), onKarma: (d) => addKarma(d), onPaper: (id) => (historyCard.close(), newspaper.show(paperById(id), () => onMenu('historia'))), onPrologue: () => (historyCard.close(), prologue.show(shop.name, () => onMenu('historia'))), onLetter: (id) => (historyCard.close(), showLetter(id, () => onMenu('historia'))), onForceLetter: (id) => ((forcedLetter = id), (mailAt = null), hud.toast('Llega al salir de la prueba (T)')) },
      )
    if (choice === 'ajustes') settingsCard.open(shop.name, rename, clerkGender(), regender)
    if (choice === 'salvar') hud.toast(save() ? 'Partida guardada' : 'No se pudo guardar')
    if (choice === 'salir') {
      const exit = () => options.onExit?.()
      confirm.show('Salir', '¿Salvar antes de salir?', () => (save(), exit()), { onNo: exit, cancel: true })
    }
  }

  // Delivered boxes in a loaded save wait by the door again.
  if (shop.delivery?.state === 'dropped') {
    boxes = room.addObject({ id: 'cajas', sprite: BOX_STACK, ...SHOP.deliveryDrops[0].box, interactable: true, use: ['up', 'down', 'left', 'right'] })
  }

  checkPaper() // El Heráldico, if today brings one (a new game: the first trimester's)
  // The cartero: waiting at his spot in a loaded save, or coming later today.
  if (story.flags.mail && LETTER[story.flags.mail]) spawnMailman(LETTER[story.flags.mail], true)
  else scheduleMail()

  return { update, render, inspect }
}

// Puts a loaded save into a fresh shop state (before the machines are placed).
function applySave(shop, data) {
  shop.money = data.money
  // Saves from before ink: "Tinta impresora" became the black cartridge (in stock and on the way).
  const renamed = (stock) => {
    if (!('tinta' in stock)) return stock
    const { tinta, ...rest } = stock
    return { ...rest, 'cartucho-negro': (rest['cartucho-negro'] ?? 0) + tinta }
  }
  const stock = renamed(data.stock)
  for (const item of shop.inventory) if (item.id in stock) item.stock = stock[item.id]
  if (data.delivery?.items) data.delivery.items = renamed(data.delivery.items)
  // Saves from before paper and ink: their machines come with full trays and full ink.
  const withPaper = (m) => ({ ...m, paper: m.paper ? { ...m.paper } : MACHINES[m.type] ? fullPaper(MACHINES[m.type]) : undefined, ink: m.ink ? { ...m.ink } : MACHINES[m.type] ? fullInk(MACHINES[m.type]) : undefined })
  shop.machines = data.machines.map(withPaper)
  shop.bodega = data.bodega.map(withPaper)
  shop.phones = Object.fromEntries(Object.entries(data.phones ?? {}).map(([c, p]) => [c, { ...p }])) // recargas
  const supplier = data.delivery && SUPPLIERS.find((x) => x.id === data.delivery.supplier)
  if (supplier) {
    const { items, hoursLeft, arrived } = data.delivery
    const suppliers = (data.delivery.suppliers ?? [supplier.id]).map((id) => SUPPLIERS.find((x) => x.id === id)).filter(Boolean)
    shop.delivery = { supplier, suppliers, items, hoursLeft, state: arrived ? 'dropped' : 'onTheWay' }
  }
  if (data.repair) shop.repair = { ...data.repair, state: 'onTheWay' }
  shop.loan = data.loan ? { ...data.loan } : null
  if (data.stats) shop.stats = JSON.parse(JSON.stringify(data.stats))
  shop.history = [...(data.history ?? [])]
  shop.dirt = { ...(data.dirt ?? {}) }
  shop.mud = { ...(data.mud ?? {}) }
  shop.signOut = Boolean(data.signOut)
  // Saves from before decorations: give them the shop's day-one decorations (the plant keeps its days).
  if (!data.decor) {
    const taken = (x, y) => shop.machines.some((m) => m.y === y && x >= m.x && x < m.x + (MACHINES[m.type].w ?? 1))
    SHOP.startMachines.filter((m) => isDecor(m.type) && !taken(m.x, m.y)).forEach((m, i) =>
      shop.machines.push({ uid: 9000 + i, type: m.type, x: m.x, y: m.y, paid: 0, status: 'idle', wear: 0, strikes: 0, days: m.type === 'planta' ? data.plantDays ?? 0 : undefined }),
    )
  }
}
