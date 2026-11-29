// A customer: walks in greeting, goes to the counter and states their business.
import { createCharacter } from './character.js'
import { randomLook } from '../art/characters/looks.js'
import { randomGreeting, randomRequest } from '../data/dialogue.js'

const GREETING_TIME = 2.5
const REQUEST_TIME = 4

// counters: display cases customers can go to; onReach(customer, counter) fires on arrival.
export function createCustomer({ look, x, y, world, room, counters, onReach, rand = Math.random }) {
  const customer = createCharacter({ look: look ?? randomLook(rand), x, y, facing: 'up', world })

  customer.say(randomGreeting(rand), GREETING_TIME)

  const counter = counters[Math.floor(rand() * counters.length)]
  customer.counter = counter
  customer.waiting = false // true once at the counter, waiting to be helped
  customer.request = randomRequest(rand)
  // Customers stand on the front (customer) side of the counter.
  const spots = room.accessTiles({ ...counter, use: ['down'] })
  customer.goTo(spots, () => {
    customer.waiting = true
    customer.say(customer.request, REQUEST_TIME)
    onReach?.(customer, counter)
  })

  return customer
}
