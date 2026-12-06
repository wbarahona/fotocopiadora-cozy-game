// Console sessions (see data/consolas.js): the kid (and the friend, if they came as two) goes to
// the station the clerk set the dial on, plays while the time runs out by itself (shouting now
// and then), then some beg for one more game; then they come to the counter to pay. Like the
// ciber (world/ciber.js), but started on the station's timer dial.
import { MACHINES } from '../data/machines.js'
import { chairOf, compuFacing } from '../data/ciber.js'
import { CONSOLAS, GAME_SHOUTS, MORE_CHANCE, MORE_LINES, STUDENT_MORE_LINES, MORE_THANKS, DONE_LINES, STUDENT_DONE_LINES, SHORT_LINES, STUDENT_SHORT_LINES, START_LINES, priceFor, moreMinutes, timeText } from '../data/consolas.js'
import { randomLine, forCustomer } from '../data/dialogue.js'
import { sfx } from '../audio/audio.js'

const ASK_GIVE_UP = 30 // seconds begging for more time before they just come to pay
const MIN_CHARGE = 5 // cut short by closing time

// payGoals(): tiles where they wait to pay. onLeftCounter(): they left the counter (a spot freed).
// speak(customer, line, seconds): talk in turn. testing(): the test mode (T) is on.
export function createConsolas({ shop, clock, clerk, speak, payGoals, onLeftCounter, testing = () => false }) {
  const sessions = [] // { entry, customer, asked, minutes, left, price, game, state: 'walking' | 'playing' | 'asking' | 'toPay', t, shout, ask }
  const stations = () => shop.machines.filter((e) => MACHINES[e.type].kind === 'consola')
  const of = (entry) => sessions.find((s) => s.entry === entry) ?? null
  const free = (model = null) => stations().filter((e) => !of(e) && (!model || e.type === model))

  function walkToSeat(s) {
    s.customer.goTo([{ ...chairOf(s.entry), face: compuFacing(s.entry) }], () => {
      if (s.state !== 'walking') return
      s.state = 'playing'
      s.shout = 4 + Math.random() * 6
    })
  }

  function walkToPay(s) {
    s.customer.goTo(payGoals(), () => {
      s.customer.seat = null
      s.customer.state = 'toPay'
      const kid = s.customer.student
      // Less than they asked: they complain. More: they don't say a thing (the shop loses that time).
      const line = s.minutes < s.asked ? randomLine(kid ? STUDENT_SHORT_LINES : SHORT_LINES) : randomLine(kid ? STUDENT_DONE_LINES : DONE_LINES)
      speak(s.customer, line, 3)
    })
  }

  function goPay(s) {
    s.ask = null
    s.state = 'toPay'
    s.t = 0
    s.customer.setEmote(null)
    walkToPay(s)
  }

  // What they owe for a stretch: what they asked for, or less if the dial gave them less.
  const owe = (asked, set) => priceFor(Math.min(asked, set))

  return {
    sessions,
    stations,
    of,
    free,
    sessionOf: (customer) => sessions.find((s) => s.customer === customer) ?? null,
    // The dial was set: they go play. minutes: what the dial says.
    start(customer, entry, minutes) {
      const { minutes: asked } = customer.request
      const s = { entry, customer, asked, minutes, left: minutes, price: owe(asked, minutes), game: randomLine(CONSOLAS[entry.type].games), state: 'walking', t: 0 }
      sessions.push(s)
      customer.ciber = true // like the ciber: no longer the customer at the counter
      customer.state = 'playing'
      customer.seat = chairOf(entry) // the only one who may step on its seat
      if (!customer.test) clerk.say(randomLine(START_LINES), 2)
      walkToSeat(s)
      if (!customer.test) onLeftCounter()
    },
    // The dial again, for the extra time they begged for.
    addTime(s, minutes) {
      if (s.state !== 'asking') return false
      s.price += owe(s.ask.minutes, minutes)
      Object.assign(s, { asked: s.asked + s.ask.minutes, minutes: s.minutes + minutes, left: minutes, ask: null, state: 'playing', t: 0 })
      s.customer.setEmote(null)
      s.customer.face(compuFacing(s.entry))
      speak(s.customer, randomLine(MORE_THANKS), 1.5)
      return true
    },
    // They paid: the station is free again. Returns what they owe.
    settle(customer) {
      const i = sessions.findIndex((s) => s.customer === customer)
      return i < 0 ? 0 : sessions.splice(i, 1)[0].price
    },
    // What everyone owes so far (for saving).
    owed: () => sessions.reduce((sum, s) => sum + (s.state === 'playing' ? Math.round(s.price * (1 - s.left / s.minutes)) : s.price), 0),
    update(dt) {
      for (const s of [...sessions]) {
        if (Boolean(s.customer.test) !== testing()) continue
        const { customer } = s
        if (s.state === 'walking' && !customer.busy) walkToSeat(s) // someone was in the way
        if (s.state === 'playing') {
          s.left = Math.max(0, s.left - dt * clock.speed)
          // Now and then a shout at the game (they, or their friend).
          if ((s.shout -= dt) <= 0) {
            const who = customer.friend && Math.random() < 0.5 ? customer.friend : customer
            if (!who.talking) who.say(randomLine(GAME_SHOUTS), 1.4)
            s.shout = 7 + Math.random() * 8
          }
          if (s.left > 0 && !clock.over) continue
          if (s.left > 0) {
            // Closing: only what they used.
            s.price = Math.max(MIN_CHARGE, Math.round(s.price * (1 - s.left / s.minutes)))
            s.left = 0
          }
          sfx('ready')
          if (!s.asked2 && !clock.over && !customer.test && Math.random() < MORE_CHANCE && clock.hours < 19.7) {
            const minutes = moreMinutes()
            s.asked2 = true // only once
            s.ask = { minutes }
            s.state = 'asking'
            s.t = 0
            customer.face('down')
            speak(customer, forCustomer(randomLine(customer.student ? STUDENT_MORE_LINES : MORE_LINES), customer).replace('{t}', timeText(minutes)), 4)
          } else goPay(s)
        } else if (s.state === 'asking') {
          if ((s.t += dt) >= ASK_GIVE_UP || clock.over) goPay(s)
        } else if (s.state === 'toPay' && customer.state === 'playing' && !customer.busy) walkToPay(s)
      }
    },
  }
}
