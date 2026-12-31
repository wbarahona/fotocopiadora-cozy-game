// The dog of the teal house (the second from the left). He trots around his front yard and now and
// then goes in under the roof for a rest (the house's roof-only sprite is drawn again over him, like
// Doña Marta: no fading). He barks at people walking by on the bottom sidewalk (they sprint off,
// startled: "¡Ay!") and at the cat when it sits on his roof or his walls (it runs somewhere else).
// Resting, he stands or sits down, blinking now and then (not facing up: no eyes to see).
// Tap him: "¡Guau!", a confused "?", he looks every way, and goes inside for a while. At night
// (from 6 p. m.) he sleeps inside. The user's sprites: art-src/misc/street-view-assets → streetVendors.js.
import { drawSprite } from '../engine/sprite.js'
import { createBubble } from '../entities/bubble.js'
import * as S from '../art/streetVendors.js'
import { sfx } from '../audio/audio.js'

const HOUSE = { x: 80, y: 176 } // the teal house's top-left (HOUSES[1])
const YARD = { x0: HOUSE.x + 24, x1: HOUSE.x + 52, y0: HOUSE.y + 15, y1: HOUSE.y + 21 } // feet, out of the garden
const DOOR_X = HOUSE.x + 31 // he goes in and out under the roof here
const INSIDE_Y = HOUSE.y + 44 // feet under the roof: out of sight
const WALL_Y = HOUSE.y + 14 // barking at the front wall
const SPEED = 24
const RUN = 46
const NIGHT = 18
// The cat's spots on his house: its roof and ridge, the walls on either side of his yard.
const CAT_SPOTS = ['roof1', 'ridge1', 'wall0', 'wallLow0', 'cap0', 'wall1', 'wallLow1', 'cap1']
const BARK_AT = 0.6 // of the people walking by
const SCARED = ['¡Ay!', '¡Uy, qué bravo!', 'Uy, jodincho...']
const SPRINT = { speed: 2.5, seconds: 1.4 }
const FRAMES = {
  up: [S.dogUp0, S.dogUp1, S.dogUp2, S.dogUp3],
  down: [S.dogDown0, S.dogDown1, S.dogDown2, S.dogDown3],
  left: [S.dogLeft0, S.dogLeft1, S.dogLeft2, S.dogLeft3],
  right: [S.dogRight0, S.dogRight1, S.dogRight2, S.dogRight3],
}
// Eyes shut for a blink (no eyes to see from behind), and sitting: [eyes open, shut].
const BLINK = { left: S.dogBlinkLeft1, right: S.dogBlinkRight1, down: S.dogBlinkDown1 }
const SIT = {
  up: [S.dogSitUp, S.dogSitUp],
  down: [S.dogSitDown0, S.dogSitDown1],
  left: [S.dogSitLeft0, S.dogSitLeft1],
  right: [S.dogSitRight0, S.dogSitRight1],
}
const BLINK_TIME = 0.15
const LOOK = ['left', 'right', 'down', 'up'] // after a tap: confused, looking every way
const between = (a, b) => a + Math.random() * (b - a)
const pick = (list) => list[Math.floor(Math.random() * list.length)]

// hours(): game time. walkers(): the people on the bottom sidewalk. cat: the street cat (restingAt, scare).
// storm(): pouring rain (a lluvia or a tormenta): he stays inside, like at night.
export function createDog({ hours, walkers, cat, storm = () => false }) {
  const dog = { x: DOOR_X, y: INSIDE_Y, dir: 'up', mode: 'inside', timer: between(2, 6), anim: 0, path: [], speed: SPEED, then: null, cooldown: 0, look: 0, blinkIn: 3, blink: 0 }
  const bubble = createBubble()
  const seen = new WeakSet() // walkers he already decided about
  const scared = [] // { p, t }: walkers sprinting off

  const out = () => dog.mode !== 'inside' && dog.mode !== 'goingIn' && dog.mode !== 'comingOut'
  // Walk through points (straight lines), then `then()`.
  function walk(points, speed, mode, then) {
    Object.assign(dog, { path: points, speed, mode, then })
  }
  const goIn = (stay) =>
    walk([{ x: DOOR_X, y: YARD.y1 }, { x: DOOR_X, y: INSIDE_Y }], SPEED, 'goingIn', () => Object.assign(dog, { mode: 'inside', timer: stay, dir: 'up' }))
  const comeOut = () => walk([{ x: DOOR_X, y: YARD.y1 }], SPEED, 'comingOut', idle)
  function idle() {
    dog.mode = 'idle'
    dog.timer = between(2, 6)
  }
  function wander() {
    if (Math.random() < 0.15) return goIn(between(15, 40)) // a rest under the roof
    walk([{ x: between(YARD.x0, YARD.x1), y: between(YARD.y0, YARD.y1) }], SPEED, 'walk', idle)
  }

  // Runs to the front wall (or toward the cat) and barks, facing it.
  function barkAt(tx, ty, done) {
    const x = Math.max(YARD.x0, Math.min(YARD.x1, tx))
    const y = ty < HOUSE.y ? WALL_Y : YARD.y1
    walk([{ x, y }], RUN, 'run', () => {
      const dx = tx - dog.x, dy = ty - dog.y
      dog.dir = Math.abs(dx) > Math.abs(dy) * 1.5 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'
      dog.mode = 'bark'
      dog.timer = 1.2
      bubble.say('¡Guau, guau!', 1.4)
      sfx('bark')
      dog.cooldown = between(4, 7)
      done?.()
    })
  }

  function lookOut() {
    if (!out() || dog.mode === 'run' || dog.mode === 'bark' || dog.cooldown > 0) return
    // Someone walking by in front of the house.
    for (const p of walkers()) {
      if (seen.has(p) || !p.busy) continue
      const { px } = p.pixel()
      if (px + 16 < HOUSE.x || px > HOUSE.x + 64) continue
      seen.add(p)
      if (Math.random() > BARK_AT) continue
      return barkAt(px + 8, HOUSE.y - 4, () => {
        p.say(pick(SCARED), 1.5)
        p.speed = SPRINT.speed
        scared.push({ p, t: SPRINT.seconds })
      })
    }
    // The cat on his roof or his walls.
    const spot = cat.restingAt(CAT_SPOTS)
    if (spot) barkAt(spot.x, spot.y, () => cat.scare(CAT_SPOTS))
  }

  function update(dt) {
    bubble.update(dt)
    dog.anim += dt
    dog.cooldown -= dt
    dog.blink -= dt
    if ((dog.blinkIn -= dt) <= 0) {
      dog.blinkIn = between(2, 5)
      dog.blink = BLINK_TIME
    }
    for (let i = scared.length - 1; i >= 0; i--)
      if ((scared[i].t -= dt) <= 0) {
        scared[i].p.speed = scared[i].p.baseSpeed ?? 1 // back to walking (or running from the rain)
        scared.splice(i, 1)
      }
    const night = hours() >= NIGHT || storm()
    if (dog.path.length) {
      const to = dog.path[0]
      const dx = to.x - dog.x, dy = to.y - dog.y, d = Math.hypot(dx, dy)
      if (d > 0.5) dog.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'
      const step = dog.speed * dt
      if (step >= d) {
        dog.x = to.x
        dog.y = to.y
        dog.path.shift()
        if (!dog.path.length) {
          const then = dog.then
          dog.then = null
          then?.()
        }
      } else {
        dog.x += (dx / d) * step
        dog.y += (dy / d) * step
      }
      return
    }
    if (dog.mode === 'inside') {
      if (!night && (dog.timer -= dt) <= 0) comeOut()
      return
    }
    if (night) return goIn(1)
    if (dog.mode === 'confused') {
      if ((dog.timer -= dt) > 0) return
      if (++dog.look < LOOK.length) {
        dog.dir = LOOK[dog.look]
        dog.timer = 0.45
      } else goIn(between(20, 40))
      return
    }
    if (dog.mode === 'tapped') {
      // The bark, then a confused "?" and a look around.
      if ((dog.timer -= dt) > 0) return
      bubble.say('?', 2)
      Object.assign(dog, { mode: 'confused', look: 0, dir: LOOK[0], timer: 0.45 })
      return
    }
    if (dog.mode === 'bark') {
      if ((dog.timer -= dt) <= 0) idle()
      return
    }
    lookOut()
    if (dog.mode !== 'idle' && dog.mode !== 'sit') return
    if ((dog.timer -= dt) > 0) return
    // Rested standing: sometimes he sits down for a while; then off somewhere else.
    if (dog.mode === 'idle' && Math.random() < 0.5) Object.assign(dog, { mode: 'sit', timer: between(4, 10) })
    else wander()
  }

  const sprite = () => {
    const shut = dog.blink > 0
    if (dog.path.length) return FRAMES[dog.dir][Math.floor(dog.anim * (dog.speed > SPEED ? 12 : 8)) % 4]
    if (dog.mode === 'sit') return SIT[dog.dir][shut ? 1 : 0]
    return shut && BLINK[dog.dir] ? BLINK[dog.dir] : FRAMES[dog.dir][0]
  }
  // The frame's box in world pixels: centered on x, feet on y (the barking dog hops a little).
  const box = () => {
    const g = sprite(), w = g[0].length, h = g.length
    const hop = dog.mode === 'bark' && Math.floor(dog.anim * 8) % 2 ? 1 : 0
    return { g, x: Math.round(dog.x - w / 2), y: Math.round(dog.y - h - hop), w, h }
  }

  return {
    update,
    get y() {
      return dog.y
    },
    // A tap at a world point: true if it was the dog (in the yard).
    tap(wx, wy) {
      if (!out() || dog.mode === 'tapped' || dog.mode === 'confused') return false
      const b = box()
      if (wx < b.x - 2 || wx > b.x + b.w + 2 || wy < b.y - 2 || wy > b.y + b.h + 2) return false
      Object.assign(dog, { path: [], then: null, mode: 'tapped', timer: 0.9 })
      bubble.say('¡Guau!', 0.9)
      sfx('bark')
      return true
    },
    // Then his house's roof again over him, so going in under it hides him.
    draw(ctx, cam, roof) {
      const b = box()
      drawSprite(ctx, b.g, cam.x + b.x, cam.y + b.y, S.VENDOR_PALETTE)
      drawSprite(ctx, roof, cam.x + HOUSE.x, cam.y + HOUSE.y)
    },
    drawBubble(ctx, cam, width) {
      const b = box()
      bubble.draw(ctx, cam.x + b.x + b.w / 2, cam.y + b.y, width)
    },
    inspect: () => ({ ...dog, path: [...dog.path] }),
  }
}
