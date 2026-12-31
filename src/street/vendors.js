// Street vendors: the hot dog man (Hot Dogs Ricky) and the paletero (Helados Holanda) push their
// carts along the shop's sidewalk in the daytime, ringing their little bells (tilín tilín tilín, a
// pause, again) and calling out now and then. One at a time passes now and then; while the clerk is
// hungry, the hot dog man always comes a few seconds into street view (once the street is clear). Tap one and the clerk walks out to buy (see goToVendor in street.js and game.js).
import { drawSprite } from '../engine/sprite.js'
import { createCharacter } from '../entities/character.js'
import { randomLook } from '../art/characters/looks.js'
import { CARTS, VENDOR_PALETTE } from '../art/food.js'
import { VENDORS } from '../data/food.js'
import { sfx } from '../audio/audio.js'

const T = 16
const FIRST = 'hotdog'
const TEST_GAP = 3
const BELL_EVERY = 2.9 // the ring (~0.9 s) and 2 s of quiet
const OPEN = 8.5 // they work daytime hours only (game hours)
const CLOSE = 17.5
const between = (a, b) => a + Math.random() * (b - a)
const pick = (list) => list[Math.floor(Math.random() * list.length)]
const mirror = (grid) => grid.map((r) => [...r].reverse().join(''))
const CARTS_LEFT = Object.fromEntries(Object.entries(CARTS).map(([k, frames]) => [k, frames.map(mirror)]))

// row: the sidewalk they walk on; cols: tiles across the map; world: the street's walkable tiles.
// hours(): the game time; hungry(): the clerk wants a hot dog; toClerk(line): resolves { m, f }.
// testing(): T mode: a vendor comes TEST_GAP seconds after the street is clear, at any hour, taking turns.
// rainy(): a lluvia or tormenta: nobody pushes a cart out in that (a llovizna is fine).
export function createVendors({ row, cols, world, hours, hungry, toClerk, testing = () => false, rainy = () => false }) {
  const list = [] // { kind, man, dir, stopped, callIn }
  let timer = between(20, 45)
  let hungryIn = between(2, 4) // the hot dog man's sure visit while the clerk is hungry
  let time = 0
  let testIn = TEST_GAP
  let testNext = 0 // which kind comes next in T mode

  function spawn(kind) {
    const fromLeft = Math.random() < 0.5
    const dir = fromLeft ? 1 : -1
    const man = createCharacter({ look: randomLook(Math.random, 'hombre'), x: fromLeft ? -2 : cols + 1, y: row, facing: fromLeft ? 'right' : 'left', world, stepTime: 0.65 })
    const v = { kind, man, dir, stopped: false, callIn: between(2, 4), bellIn: 0.3 }
    list.push(v)
    walkOn(v)
  }
  const walkOn = (v) => v.man.goTo([{ x: v.dir > 0 ? cols + 1 : -2, y: row }], () => list.splice(list.indexOf(v), 1))
  const daytime = () => hours() >= OPEN && hours() < CLOSE

  function update(dt) {
    time += dt
    if (testing()) {
      if (list.length) testIn = TEST_GAP
      else if ((testIn -= dt) <= 0) {
        testIn = TEST_GAP
        const kinds = Object.keys(VENDORS)
        spawn(kinds[testNext++ % kinds.length])
      }
    } else if (daytime() && !rainy()) {
      if ((timer -= dt) <= 0) {
        timer = between(35, 70)
        if (!list.length) spawn(pick(Object.keys(VENDORS)))
      }
      if (hungry() && !list.length && (hungryIn -= dt) <= 0) {
        hungryIn = between(10, 20) // if he passes by unbought, he comes round again
        spawn(FIRST)
      }
    }
    for (const v of [...list]) {
      v.man.update(dt)
      if (v.stopped) continue
      if ((v.bellIn -= dt) <= 0) {
        v.bellIn = BELL_EVERY
        sfx('handbell')
      }
      if ((v.callIn -= dt) <= 0) {
        v.callIn = between(6, 10)
        v.man.say(pick(VENDORS[v.kind].calls), 2)
      }
    }
  }

  // Where the cart is drawn (its handle at his hands, ahead of him), and its frame.
  function cartAt(v, cam) {
    const { px, py } = v.man.pixel()
    return { x: cam.x + px + (v.dir > 0 ? 10 : -10), y: cam.y + py - 6, w: 16, h: 22 }
  }
  const cartSprite = (v) => {
    const frames = (v.dir > 0 ? CARTS : CARTS_LEFT)[v.kind]
    return frames[v.man.busy && !v.stopped ? Math.floor(time * 6) % 4 : 0]
  }

  function tap(wx, wy) {
    for (const v of list) {
      if (v.stopped) continue
      const { px, py } = v.man.pixel()
      const c = cartAt(v, { x: 0, y: 0 })
      const onMan = wx >= px && wx < px + T && wy >= py - T && wy < py + T
      const onCart = wx >= c.x && wx < c.x + c.w && wy >= c.y && wy < c.y + c.h
      if (onMan || onCart) return v.kind
    }
    return null
  }

  return {
    update,
    tap,
    // He stops for the clerk; returns where the clerk stands to buy (the cart's side or the
    // vendor's, whichever is nearer the shop door, `from`) and the vendor turns to him.
    stop(kind, from) {
      const v = list.find((o) => o.kind === kind && !o.stopped)
      if (!v) return null
      v.stopped = true
      v.man.goTo([v.man.tile])
      v.man.stopTalking?.()
      const { x } = v.man.tile
      const spots = [
        { x: x + 2 * v.dir, y: row, face: v.dir > 0 ? 'left' : 'right' }, // across the cart
        { x: x - v.dir, y: row, face: v.dir > 0 ? 'right' : 'left' }, // behind him
      ].filter((s) => s.x >= 0 && s.x < cols)
      spots.sort((a, b) => Math.abs(a.x - from.x) - Math.abs(b.x - from.x))
      const spot = spots[0]
      v.spot = spot
      return spot
    },
    // Facing the clerk once he's there (he turns around if the clerk came up behind him).
    face(kind) {
      const v = list.find((o) => o.kind === kind && o.stopped)
      if (v) v.man.face(v.spot.x > v.man.tile.x ? 'right' : 'left')
    },
    say(kind, text, s = 2.5) {
      list.find((o) => o.kind === kind && o.stopped)?.man.say(toClerk(text), s)
    },
    // The clerk's done: back to pushing the cart.
    release(kind) {
      const v = list.find((o) => o.kind === kind && o.stopped)
      if (!v) return
      v.stopped = false
      v.man.face(v.dir > 0 ? 'right' : 'left')
      v.callIn = between(3, 6)
      v.bellIn = 0.5
      walkOn(v)
    },
    // Drawables for the street's depth sort: him, then his cart just in front of him.
    items(ctx, cam) {
      return list.flatMap((v) => {
        const feet = v.man.pixel().py + T
        return [
          { y: feet, draw: () => v.man.draw(ctx, cam) },
          { y: feet + 0.1, draw: () => { const c = cartAt(v, cam); drawSprite(ctx, cartSprite(v), c.x, c.y, VENDOR_PALETTE) } },
        ]
      })
    },
    drawBubbles(ctx, cam, width) {
      for (const v of list) v.man.drawBubble(ctx, cam, width)
    },
    inspect: () => list.map((v) => ({ kind: v.kind, tile: v.man.tile, dir: v.dir, stopped: v.stopped })),
  }
}
