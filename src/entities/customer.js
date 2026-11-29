// A customer: walks in greeting, goes to a display case, states a request,
// waits to be helped, then leaves through the door.
import { createCharacter } from './character.js'
import { randomLook } from '../art/characters/looks.js'
import { randomGreeting, randomRequest, randomName, randomLine, IMPATIENT, ANGRY_LEAVING } from '../data/dialogue.js'

const GREETING_TIME = 2.5
const REQUEST_TIME = 4
const IMPATIENT_AFTER = 20 // seconds waiting at the counter
const GIVE_UP_AFTER = 40

// counters: display cases to pick from. entrance: door tile to come in and leave by.
// onReach(customer, counter) fires at the counter; onGiveUp(customer) when they run out of patience;
// onGone(customer) once out the door.
// canDo(type): which services the shop can offer (customers ask for those more).
export function createCustomer({ x, y, world, room, counters, onReach, onGiveUp, onGone, canDo, rand = Math.random }) {
  const look = randomLook(rand)
  const customer = createCharacter({ look, x, y, facing: 'up', world })
  const entrance = { x, y }

  customer.name = randomName(look.body, rand)
  customer.request = randomRequest(rand, canDo)
  customer.canUseDoor = true // the door is walkable for customers only
  customer.state = 'entering' // entering → waiting → leaving
  Object.defineProperty(customer, 'waiting', { get: () => customer.state === 'waiting' })

  const counter = counters[Math.floor(rand() * counters.length)]
  customer.counter = counter

  customer.say(randomGreeting(rand), GREETING_TIME)
  // Customers stand on the front (customer) side of the display case.
  customer.goTo(room.accessTiles({ ...counter, use: ['down'] }), () => {
    customer.state = 'waiting'
    customer.say(customer.request.text, REQUEST_TIME)
    onReach?.(customer, counter)
  })

  customer.leave = () => {
    customer.state = 'leaving'
    customer.setEmote(null)
    customer.goTo([entrance], () => onGone?.(customer))
  }

  // Patience: counts while waiting at the counter, paused once the clerk accepts the job.
  customer.patience = 0
  customer.patiencePaused = false
  const timers = [] // { t, fn }, run by this customer's update
  const characterUpdate = customer.update

  customer.update = (dt) => {
    characterUpdate(dt)
    for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= dt) <= 0) timers.splice(i, 1)[0].fn()
    if (customer.state !== 'waiting' || customer.patiencePaused) return

    const before = customer.patience
    customer.patience += dt
    if (before < IMPATIENT_AFTER && customer.patience >= IMPATIENT_AFTER) {
      customer.setEmote('angry')
      customer.say(randomLine(IMPATIENT, rand), 3)
    }
    if (customer.patience >= GIVE_UP_AFTER) {
      customer.state = 'served'
      customer.say(randomLine(ANGRY_LEAVING, rand), 2.5)
      onGiveUp?.(customer)
      timers.push({ t: 1.2, fn: () => customer.leave() })
    }
  }

  return customer
}
