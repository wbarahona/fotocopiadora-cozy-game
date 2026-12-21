// A customer: walks in greeting, goes to a display case and waits quietly to be
// helped (the request shows only on the help card, when tapped), then leaves through the door.
import { createCharacter } from './character.js'
import { randomLook, studentLook } from '../art/characters/looks.js'
import { randomGreeting, randomRequest, randomName, randomLine, IMPATIENT, ANGRY_LEAVING, STUDENT_IMPATIENT, STUDENT_ANGRY_LEAVING, complaint, registerOf, forCustomer } from '../data/dialogue.js'
import { toClerk } from './clerk.js'
import { karmaTier } from '../world/karma.js'
import { mood } from '../data/story/karmaLines.js'

const GREETING_TIME = 2.5
const IMPATIENT_AFTER = 20 // seconds waiting at the counter
const GIVE_UP_AFTER = 40

// counters: display cases to pick from. entrance: door tile to come in and leave by.
// onReach(customer, counter) fires at the counter; onGiveUp(customer) when they run out of patience;
// onGone(customer) once out the door.
// canDo(type): which services the shop can offer (customers ask for those more).
// speak(customer, text, seconds, { optional }): talk through the shared speech queue (one at a time).
// student: a student in uniform (shorter, asks for school things).
// story: a regular from the story (data/story): { chapter, look, name, student, greeting, text }.
// theme: request types to ask for (an event day, data/story/events.js), or null.
export function createCustomer({ x, y, world, room, counters, onReach, onGiveUp, onGone, canDo, speak, student = false, story = null, theme = null, rand = Math.random }) {
  if (story) student = Boolean(story.student)
  const look = story ? story.look : student ? studentLook(rand) : randomLook(rand)
  const customer = createCharacter({ look, x, y, facing: 'up', world })
  const entrance = { x, y }

  customer.student = student
  customer.body = look.body
  customer.name = story ? story.name : randomName(look.body, rand, { student })
  // How they talk to the clerk: whoever greets with "vos" keeps "vos" the whole visit.
  const greeting = story ? story.greeting : randomGreeting(rand, { student })
  customer.register = registerOf(greeting)
  if (story) {
    customer.story = story.chapter
    customer.request = { type: 'historia', qty: 1, text: story.text }
  } else {
    customer.request = randomRequest(rand, canDo, { student, register: customer.register })
    for (let i = 0; theme && !theme.includes(customer.request.type) && i < 15; i++) customer.request = randomRequest(rand, canDo, { student, register: customer.register })
    // The shop's fame: shy and a bit afraid with bad karma, warm with good.
    customer.request.plain = customer.request.text // without the karma prefix, for tight spots (the recarga phone)
    customer.request.text = mood(customer.request.text, karmaTier(), { student, rand })
  }
  // Every line they say comes out their way: usted or vos, their own o or a, the clerk's gender.
  const say = customer.say
  customer.say = (text, seconds) => say(toClerk(forCustomer(text, customer)), seconds)
  customer.canUseDoor = true // the door is walkable for customers only
  customer.state = 'entering' // entering → waiting → leaving
  Object.defineProperty(customer, 'waiting', { get: () => customer.state === 'waiting' })

  // Any free spot in front of the display cases (the nearest one).
  const spots = counters.flatMap((c) => room.accessTiles({ ...c, use: ['down'] }).map((t) => ({ ...t, counter: c })))
  customer.counter = counters[0]

  const talk = speak ?? ((c, text, seconds) => c.say(text, seconds))
  talk(customer, greeting, GREETING_TIME, { optional: true })
  // Customers stand on the front (customer) side of the display case.
  const goToCounter = () =>
    customer.goTo(spots, (spot) => {
      customer.counter = spot.counter
      customer.state = 'waiting'
      onReach?.(customer, spot.counter)
    })
  goToCounter()

  customer.leave = () => {
    customer.state = 'leaving'
    customer.setEmote(null)
    customer.goTo([entrance]) // update() finishes the exit (and retries if blocked)
  }

  // Patience: counts while waiting at the counter, paused once the clerk accepts the job.
  customer.patience = 0
  customer.patiencePaused = false
  const timers = [] // { t, fn }, run by this customer's update
  const characterUpdate = customer.update

  let gone = false
  customer.update = (dt) => {
    characterUpdate(dt)
    for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= dt) <= 0) timers.splice(i, 1)[0].fn()
    if (customer.state === 'entering' && !customer.busy) goToCounter() // someone was in the way
    // Leaving: the doorway is one tile, so others can be in the way. Keep trying until out.
    if (customer.state === 'leaving' && !customer.busy && !gone) {
      const { x, y } = customer.tile
      if (x === entrance.x && y === entrance.y) {
        gone = true
        onGone?.(customer)
      } else customer.goTo([entrance], () => {
        if (!gone) {
          gone = true
          onGone?.(customer)
        }
      })
    }
    if (customer.state !== 'waiting' || customer.patiencePaused) return

    const before = customer.patience
    customer.patience += dt * (customer.patienceRate ?? 1) // noise in the shop wears them out
    if (before < IMPATIENT_AFTER && customer.patience >= IMPATIENT_AFTER) {
      customer.setEmote('angry')
      talk(customer, randomLine(complaint(customer, IMPATIENT, STUDENT_IMPATIENT), rand), 3)
    }
    if (customer.patience >= GIVE_UP_AFTER) {
      customer.state = 'served'
      talk(customer, randomLine(complaint(customer, ANGRY_LEAVING, STUDENT_ANGRY_LEAVING), rand), 2.5)
      onGiveUp?.(customer)
      timers.push({ t: 1.2, fn: () => customer.leave() })
    }
  }

  return customer
}
