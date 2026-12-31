// The street cat (street view only, an easter egg): it roams one side of the street, sitting or
// standing at its spots and running between them, and never crosses the street. The houses side:
// roof ridges, the walls between the houses, the front walls, the sidewalk. The lots side: the
// shop's door, the fallen mangoes, the stump, the log, the big tree, Baleadas Tita's door.
// The teal house's dog barks it off his roof and walls (scare). Tap it: "¡Miau!", and it runs off the block by the nearest end of its side and is gone for a
// while; it comes back later from either end of either side. In pouring rain (a lluvia or a
// tormenta) it runs off the block the same way and only comes back once it stops.
// Art: art-src/cat/brown.png at half size (src/art/cat.js, npm run sprites). Frames face right;
// facing left uses mirrored copies.
import * as C from '../art/cat.js'
import { drawSprite, flipX } from '../engine/sprite.js'
import { createBubble } from '../entities/bubble.js'
import { sfx } from '../audio/audio.js'

const frames = (name, n) => Array.from({ length: n }, (_, i) => C[`${name}${i}`])
const ANIMS = { sit: frames('sit', 12), stand: frames('stand', 11), run: frames('run', 6) }
const FPS = { sit: 4, stand: 6, run: 12 }
const MIRROR = new Map(Object.values(ANIMS).flat().map((g) => [g, flipX(g)]))
const EYES = Object.keys(C.CAT_PALETTE).filter((ch) => ['#ecdd12', '#a59b10'].includes(C.CAT_PALETTE[ch]))
const NOSE = 8 // the front of the frame is this far ahead of the cat's x (the middle of its body)
const SPEED = 70
const SCARED_SPEED = 115
const AWAY = [30, 90] // seconds gone after being tapped
const MAP_W = 352

// Where the cat can go (world pixels, x = middle of its body, y = its feet).
// spot: it can rest there ('roof' and 'wall' spots are its favorites). exit: off the block.
const HOUSE_X = [16, 80, 144, 208, 272]
const HOUSE_Y = 176
const NODES = {}
const EDGES = []
const node = (id, x, y, spot) => (NODES[id] = { id, x, y, spot, links: [] })
const link = (a, b) => EDGES.push([a, b])
const exit = (id, x, y, to) => {
  node(id, x, y)
  NODES[id].exit = true
  link(id, to)
}
// Houses side.
HOUSE_X.forEach((hx, i) => {
  node(`roof${i}`, hx + 32, HOUSE_Y + 48)
  node(`ridge${i}`, hx + 32, HOUSE_Y + 36, 'roof') // on the ridge; on the slab house, a column stub
  link(`roof${i}`, `ridge${i}`)
  if (i) link(`roof${i - 1}`, `roof${i}`)
})
HOUSE_X.slice(0, 4).forEach((hx, i) => {
  const x = hx + 64 // the brick walls between two houses
  node(`wallLow${i}`, x, HOUSE_Y + 28)
  node(`wall${i}`, x, HOUSE_Y + 16, 'wall')
  node(`cap${i}`, x, HOUSE_Y + 3) // on the front wall, over the sidewalk
  node(`walk${i}`, x, 170) // bottom sidewalk
  link(`roof${i}`, `wallLow${i}`)
  link(`roof${i + 1}`, `wallLow${i}`)
  link(`wallLow${i}`, `wall${i}`)
  link(`wall${i}`, `cap${i}`)
  link(`cap${i}`, `walk${i}`)
  if (i) {
    link(`cap${i - 1}`, `cap${i}`)
    link(`walk${i - 1}`, `walk${i}`)
  }
})
exit('roofLeft', -20, HOUSE_Y + 48, 'roof0')
exit('roofRight', MAP_W + 20, HOUSE_Y + 48, 'roof4')
exit('walkLeft', -20, 170, 'walk0')
exit('walkRight', MAP_W + 20, 170, 'walk3')
// Lots side.
for (const [i, x] of [80, 144, 208, 240, 272].entries()) {
  node(`top${i}`, x, 106) // top sidewalk
  if (i) link(`top${i - 1}`, `top${i}`)
}
node('shopDoor', 32, 106, 'lot') // by the copy shop's door, left of the sign
node('mango', 106, 94, 'lot') // under the mango tree, by the fallen mangoes
node('saleSide', 140, 40)
node('stump', 160, 24, 'lot')
node('log', 178, 82, 'lot')
node('bush', 240, 78, 'lot') // where the dirt path meets the big tree
node('baleadas', 320, 106, 'lot') // waiting at the comedor's door
link('shopDoor', 'top0')
link('top0', 'mango')
link('top1', 'saleSide')
link('saleSide', 'stump')
link('top1', 'log')
link('top3', 'bush')
link('top4', 'baleadas')
exit('topLeft', -20, 106, 'shopDoor')
exit('topRight', MAP_W + 20, 106, 'baleadas')
for (const [a, b] of EDGES) {
  NODES[a].links.push(b)
  NODES[b].links.push(a)
}
const SPOTS = Object.values(NODES).filter((n) => n.spot)
const EXITS = Object.values(NODES).filter((n) => n.exit)

const pick = (list) => list[Math.floor(Math.random() * list.length)]
const between = (a, b) => a + Math.random() * (b - a)
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

// Shortest route between two nodes (by distance): { path: node ids after `from`, length },
// or null when `to` is on the other side of the street.
function route(from, to) {
  const best = { [from]: 0 }, prev = {}, open = new Set([from])
  while (open.size) {
    const id = [...open].reduce((a, b) => (best[a] <= best[b] ? a : b))
    open.delete(id)
    if (id === to) break
    for (const next of NODES[id].links) {
      const d = best[id] + dist(NODES[id], NODES[next])
      if (d < (best[next] ?? Infinity)) {
        best[next] = d
        prev[next] = id
        open.add(next)
      }
    }
  }
  if (best[to] === undefined) return null
  const path = []
  for (let id = to; id !== from; id = prev[id]) path.unshift(id)
  return { path, length: best[to] }
}

// rainy(): pouring rain: it takes cover off the block.
export function createCat({ rainy = () => false } = {}) {
  const start = pick(SPOTS)
  const cat = { x: start.x, y: start.y, at: start.id, path: [], mode: 'sit', timer: between(4, 12), anim: 0, facing: pick([1, -1]), speed: SPEED }
  const bubble = createBubble()

  const frame = () => {
    const anim = cat.mode === 'run' || cat.mode === 'flee' ? 'run' : cat.mode === 'stand' ? 'stand' : 'sit'
    const list = ANIMS[anim]
    const grid = list[Math.floor(cat.anim * FPS[anim]) % list.length]
    return cat.facing > 0 ? grid : MIRROR.get(grid)
  }
  // Where the current frame goes (world pixels): its front ahead of x, the feet on y.
  const box = () => {
    const g = frame(), w = g[0].length, h = g.length
    return { g, x: Math.round(cat.facing > 0 ? cat.x + NOSE - w : cat.x - NOSE), y: Math.round(cat.y - h), w, h }
  }

  function goTo(target, mode, speed) {
    cat.path = route(cat.at, target).path
    cat.mode = mode
    cat.speed = speed
    cat.anim = 0
  }

  function rest() {
    cat.mode = Math.random() < 0.7 ? 'sit' : 'stand'
    cat.timer = cat.mode === 'sit' ? between(8, 20) : between(3, 7)
    cat.anim = 0
  }

  // Somewhere else on its side of the street (roofs and walls are its favorites).
  function wander() {
    const choices = SPOTS.filter((s) => s.id !== cat.at && route(cat.at, s.id))
    const weighted = choices.flatMap((s) => (s.spot === 'lot' ? [s] : [s, s, s]))
    goTo(pick(weighted).id, 'run', SPEED)
  }

  // Back from either end of either side, to a spot on that side.
  function comeBack() {
    const from = pick(EXITS)
    Object.assign(cat, { x: from.x, y: from.y, at: from.id })
    goTo(pick(SPOTS.filter((s) => route(from.id, s.id))).id, 'run', SPEED)
  }

  function update(dt) {
    bubble.update(dt)
    cat.anim += dt
    if (cat.mode === 'gone') {
      if (rainy()) cat.timer = Math.max(cat.timer, between(5, 15)) // back a little after it stops
      else if ((cat.timer -= dt) <= 0) comeBack()
      return
    }
    if (rainy() && cat.mode !== 'flee') return leave()
    if (cat.mode === 'run' || cat.mode === 'flee') {
      const next = NODES[cat.path[0]]
      const dx = next.x - cat.x, dy = next.y - cat.y, d = Math.hypot(dx, dy)
      if (Math.abs(dx) > 0.5) cat.facing = Math.sign(dx)
      const step = cat.speed * dt
      if (step >= d) {
        Object.assign(cat, { x: next.x, y: next.y, at: next.id })
        cat.path.shift()
        if (cat.path.length) return
        if (next.exit) {
          cat.mode = 'gone'
          cat.timer = between(...AWAY)
          bubble.clear()
        } else rest()
      } else {
        cat.x += (dx / d) * step
        cat.y += (dy / d) * step
      }
      return
    }
    if ((cat.timer -= dt) > 0) return
    // Rested: sometimes it just sits down, usually it goes somewhere else.
    if (cat.mode === 'stand' && Math.random() < 0.4) {
      cat.mode = 'sit'
      cat.timer = between(6, 14)
    } else wander()
  }

  // A tap at a world point: true if it was the cat.
  function tap(wx, wy) {
    if (cat.mode === 'gone') return false
    const b = box()
    if (wx < b.x - 3 || wx > b.x + b.w + 3 || wy < b.y - 3 || wy > b.y + b.h + 3) return false
    bubble.say('¡Miau!', 1.5)
    sfx('miau')
    if (cat.mode !== 'flee') leave()
    return true
  }

  // Off the block by the nearest end of its side (from where it's headed if it's running).
  function leave() {
    const from = cat.mode === 'run' ? cat.path[0] : cat.at
    const out = EXITS.map((e) => route(from, e.id)).filter(Boolean).sort((a, b) => a.length - b.length)[0]
    cat.path = cat.mode === 'run' ? [from, ...out.path] : out.path
    cat.mode = 'flee'
    cat.speed = SCARED_SPEED
  }

  return {
    update,
    tap,
    // The spot it's resting at, if it's one of `ids` (the dog watches its house).
    restingAt: (ids) => ((cat.mode === 'sit' || cat.mode === 'stand') && ids.includes(cat.at) ? NODES[cat.at] : null),
    // Barked at: it runs to a spot somewhere else on its side (it stays on the block).
    scare(ids) {
      const choices = SPOTS.filter((s) => !ids.includes(s.id) && route(cat.at, s.id))
      if (choices.length) goTo(pick(choices).id, 'run', SCARED_SPEED)
    },
    // For the Y-sorted list: where it touches the ground, and how to draw it.
    get y() {
      return cat.y
    },
    draw(ctx, cam) {
      if (cat.mode === 'gone') return
      const b = box()
      drawSprite(ctx, b.g, cam.x + b.x, cam.y + b.y, C.CAT_PALETTE)
    },
    // At night its eyes catch the light (drawn into the light map).
    drawEyes(lctx, cam) {
      if (cat.mode === 'gone') return
      const b = box()
      lctx.fillStyle = '#ffffff'
      b.g.forEach((row, y) => [...row].forEach((ch, x) => EYES.includes(ch) && lctx.fillRect(cam.x + b.x + x, cam.y + b.y + y, 1, 1)))
    },
    drawBubble(ctx, cam, screenWidth) {
      if (cat.mode === 'gone') return
      const b = box()
      bubble.draw(ctx, cam.x + b.x + b.w / 2, cam.y + b.y, screenWidth)
    },
    inspect: () => ({ ...cat, nodes: NODES }),
  }
}
