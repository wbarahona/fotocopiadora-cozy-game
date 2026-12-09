// The ciber's sessions: a customer walks to their compu, sits, the time runs out by itself
// and they come to the counter to pay (see game.js for the request and the charging).
import { MACHINES } from '../data/machines.js'
import { chairOf, compuFacing, ACTIVITIES, SEND_LINES, DONE_LINES, NECIO_CHANCE, NECIOS, NECIO_SCREEN, SHOUTS, CUT_CLERK, CUT_PAY, CUT_INNOCENT, STUDENT_CUT_PAY, STUDENT_CUT_INNOCENT, CUT_OOPS, NEIGHBOR_LINES, NEIGHBOR_LEAVES, MORE_CHANCE, PRINT_CHANCE, ASK_ANNOYED, ASK_GIVE_UP, MORE_THANKS, GAVE_UP, moreRequest, printRequest } from '../data/ciber.js'
import { toClerk } from '../entities/clerk.js'
import { randomLine, IMPATIENT, STUDENT_IMPATIENT, complaint } from '../data/dialogue.js'
import { sfx } from '../audio/audio.js'
import { GAMES } from '../art/screenGames.js' // what's on the screen when they're gaming

const ANNOYED_AFTER = 25 // seconds waiting to pay (annoyed, but they always pay)
const COMPLAIN_AFTER = 8 // seconds of adult pages before a neighbor complains...
const NEIGHBOR_LEAVES_AFTER = 16 // ...and may leave early (half the time)
const MIN_CHARGE = 5 // cut short by closing time

// canPrint() → { any, color }: what the printers can do. onPrintAsk(session) / onPrintDropped(session):
// someone on a compu wants something printed, or got tired of waiting for it.
// payGoals(): tiles where they wait to pay. onSeated(): they left the counter.
// testing(): the test mode (T) is on; only its own made-up customers run (customer.test).
export function createCiber({ shop, clock, clerk, speak, payGoals, onLeftCounter, later, canPrint = () => ({ any: false, color: false }), onPrintAsk = () => {}, onPrintDropped = () => {}, waitingForSheets = () => false, testing = () => false }) {
  const sessions = [] // { entry, customer, minutes, left, price, activity, state: 'walking' | 'active' | 'asking' | 'toPay', t,
  // base: what they owe from before (time they added later is in minutes, left and price), ask: what they ask for }
  const compus = () => shop.machines.filter((e) => MACHINES[e.type].kind === 'ciber')
  // Who has a compu: someone walking to it, sitting at it or asking from it. Once they get up to pay
  // (time up, more time not asked, or Imprimir sent them to the counter) it's free for the next one.
  const of = (entry) => sessions.find((s) => s.entry === entry && s.state !== 'toPay') ?? null
  const free = () => compus().filter((e) => !of(e))

  function walkToSeat(s) {
    s.customer.goTo([{ ...chairOf(s.entry), face: compuFacing(s.entry) }], () => {
      if (s.state !== 'walking') return
      s.state = 'active'
      sfx('tap')
    })
  }

  function walkToPay(s) {
    s.customer.goTo(payGoals(), () => {
      s.customer.seat = null
      s.customer.state = 'toPay'
      speak(s.customer, toClerk(randomLine(s.lines ?? DONE_LINES)), 3)
    })
  }

  function goPay(s) {
    s.ask = null
    s.state = 'toPay'
    s.t = 0
    s.customer.setEmote(null)
    walkToPay(s)
  }

  // ---- Their time is up: some ask for something first, from their chair --------------------

  // Returns true if they ask.
  function askSomething(s) {
    if (s.asked || s.wasNecio || s.customer.test || clock.over) return false
    const roll = Math.random()
    const more = moreRequest(Math.random, s.customer.register)
    if (roll < MORE_CHANCE && clock.hours + more.minutes / 60 < 19.9) s.ask = more
    else if (roll >= MORE_CHANCE && roll < MORE_CHANCE + PRINT_CHANCE && canPrint().any) s.ask = printRequest(canPrint().color, Math.random, s.customer.register)
    if (!s.ask) return false
    s.asked = true // only once
    s.state = 'asking'
    s.t = 0
    s.customer.face('down') // turns to the counter
    speak(s.customer, s.ask.text, 4)
    if (s.ask.kind === 'print') {
      s.customer.request = s.ask
      onPrintAsk(s)
    }
    return true
  }

  function updateAsking(s, dt) {
    const before = s.t
    s.t += dt
    if (before < ASK_ANNOYED && s.t >= ASK_ANNOYED) {
      s.customer.setEmote('angry')
      speak(s.customer, randomLine(complaint(s.customer, IMPATIENT, STUDENT_IMPATIENT)), 3)
    }
    if (s.t < ASK_GIVE_UP && !clock.over) return
    if (s.ask.kind === 'print') onPrintDropped(s)
    s.lines = GAVE_UP
    goPay(s)
  }

  // ---- Clientes necios ---------------------------------------------------------------

  // Decided when they sit: does this one turn out necio, how and when.
  function planNecio(s, forced) {
    if (!forced && Math.random() >= NECIO_CHANCE) return
    const kinds = NECIOS.filter((k) => k !== 'paginas' || !s.customer.student)
    s.plan = { kind: forced ?? randomLine(kinds), at: forced ? s.minutes : s.minutes * (0.5 + Math.random() * 0.35) }
  }

  function startNecio(s) {
    s.necio = { kind: s.plan.kind, t: 0, next: 0, glance: 0 }
    s.activity = NECIO_SCREEN[s.necio.kind]
    s.plan = null
    if (s.necio.kind === 'paginas') s.customer.blush = true
  }

  function stopNecio(s) {
    if (!s.necio) return
    s.wasNecio = true
    s.necio = null
    s.customer.shaking = false
    s.customer.stopTalking()
  }

  function updateNecio(s, dt) {
    const n = s.necio
    const { customer } = s
    n.t += dt
    n.next -= dt
    if (n.kind === 'bulla' && n.next <= 0) {
      sfx('bulla')
      n.next = 1.8
    }
    if (n.kind === 'gritos') {
      customer.shaking = customer.talking
      if (n.next <= 0) {
        sfx('grito')
        customer.say(randomLine(SHOUTS), 1.8)
        n.next = 3 + Math.random() * 1.5
      }
    }
    if (n.kind === 'paginas') {
      // Nervous: looks around, red and sweating, with a "!".
      n.glance -= dt
      if (n.next <= 0) {
        n.glance = 1.6
        n.next = 3.2
        customer.face('down')
        customer.say('!', 1.6)
      } else if (n.glance <= 0) customer.face(compuFacing(s.entry))
      const before = n.t - dt
      const neighbor = sessions.find((o) => o !== s && o.state === 'active' && o.customer.test === customer.test)
      if (neighbor && before < COMPLAIN_AFTER && n.t >= COMPLAIN_AFTER) speak(neighbor.customer, randomLine(NEIGHBOR_LINES), 2.5)
      if (neighbor && before < NEIGHBOR_LEAVES_AFTER && n.t >= NEIGHBOR_LEAVES_AFTER && Math.random() < 0.5) {
        neighbor.lines = NEIGHBOR_LEAVES
        chargeUsed(neighbor)
        stopNecio(neighbor)
        neighbor.state = 'toPay'
        walkToPay(neighbor)
      }
    }
  }

  // Left early: they owe only what they used.
  function chargeUsed(s) {
    s.price = Math.max(MIN_CHARGE, Math.round(s.price * (1 - s.left / s.minutes)))
    s.left = 0
  }

  return {
    // Control Ciber gives them the time they asked for.
    addTime(s) {
      if (s.state !== 'asking' || s.ask.kind !== 'more') return false
      s.base += s.price
      Object.assign(s, { price: s.ask.price, minutes: s.ask.minutes, left: s.ask.minutes, ask: null, state: 'active', t: 0 })
      s.customer.setEmote(null)
      s.customer.face(compuFacing(s.entry))
      speak(s.customer, randomLine(MORE_THANKS), 1.5)
      return true
    },
    // What they sent is printing: they come to the counter for it (and to pay everything).
    printSent(s) {
      s.lines = ['Aquí espero las hojas.']
      goPay(s)
    },
    sessionOf: (customer) => sessions.find((s) => s.customer === customer) ?? null,
    // Someone being loud (music or shouts).
    noisy: () => sessions.some((s) => s.necio && s.necio.kind !== 'paginas' && !s.customer.test),
    // 'Terminar sesión' in Control Ciber. A necio pays the full price; anyone else leaves angry
    // without paying.
    cut(entry) {
      const s = of(entry)
      if (s?.state !== 'active' || Boolean(s.customer.test) !== testing()) return false
      const { customer } = s
      const kind = s.necio?.kind
      stopNecio(s)
      if (kind) {
        s.cut = true
        s.left = 0
        s.lines = customer.student ? STUDENT_CUT_PAY[kind] : CUT_PAY[kind]
        s.state = 'toPay'
        clerk.say(randomLine(CUT_CLERK[kind]), 3)
        walkToPay(s)
        return true
      }
      sessions.splice(sessions.indexOf(s), 1)
      customer.state = 'served'
      customer.face('down')
      customer.setEmote('angry')
      customer.say(toClerk(randomLine(customer.student ? STUDENT_CUT_INNOCENT : CUT_INNOCENT)), 2.5)
      later(1, () => clerk.say(randomLine(CUT_OOPS), 2))
      later(1.8, () => {
        customer.leave()
        customer.seat = null
      })
      return true
    },
    sessions,
    compus,
    of,
    free,
    // necio: force one kind (test mode).
    start(customer, entry, necio = null) {
      const { minutes, price } = customer.request
      const s = { entry, customer, minutes, left: minutes, price, base: 0, activity: randomLine(ACTIVITIES), game: randomLine(GAMES), state: 'walking', t: 0 }
      sessions.push(s)
      planNecio(s, necio)
      customer.ciber = true // no longer counts as the customer at the counter
      customer.state = 'surfing'
      customer.seat = chairOf(entry) // the only one who may step on this chair
      if (!customer.test) clerk.say(randomLine(SEND_LINES).replace('{n}', compus().indexOf(entry) + 1), 2)
      walkToSeat(s)
      if (!customer.test) onLeftCounter()
    },
    // They paid: the compu is free again. Returns what they owe.
    settle(customer) {
      const i = sessions.findIndex((s) => s.customer === customer)
      return i < 0 ? 0 : ((s) => s.base + s.price)(sessions.splice(i, 1)[0])
    },
    // What everyone owes so far (for saving).
    owed: () => sessions.reduce((sum, s) => sum + s.base + Math.round(s.price * (s.state === 'toPay' || s.state === 'asking' ? 1 : 1 - s.left / s.minutes)), 0),
    update(dt) {
      for (const s of [...sessions]) {
        if (Boolean(s.customer.test) !== testing()) continue
        const { customer } = s
        if (s.state === 'walking' && !customer.busy) walkToSeat(s) // someone was in the way
        if (s.state === 'active') {
          s.left = Math.max(0, s.left - dt * clock.speed)
          if (s.plan && s.left <= s.plan.at && !sessions.some((o) => o.necio && o.customer.test === customer.test)) startNecio(s)
          if (s.necio) updateNecio(s, dt)
          if (s.left > 0 && !clock.over) continue
          if (s.left > 0) chargeUsed(s) // closing
          stopNecio(s)
          sfx('ready')
          if (!askSomething(s)) goPay(s)
        } else if (s.state === 'asking') {
          updateAsking(s, dt)
        } else if (s.state === 'toPay') {
          if (customer.state === 'surfing' && !customer.busy) walkToPay(s)
          if (customer.state !== 'toPay') continue
          if (waitingForSheets(s)) continue // they know it's printing
          const before = s.t
          s.t += dt
          if (before < ANNOYED_AFTER && s.t >= ANNOYED_AFTER) {
            customer.setEmote('angry')
            speak(customer, randomLine(complaint(customer, IMPATIENT, STUDENT_IMPATIENT)), 3)
          }
        }
      }
    },
  }
}
