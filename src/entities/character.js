// Character prefab: collision-aware movement along a path, facing, walk animation, drawing.
// The clerk and customers are all built from this.
import { drawSprite, outlineOf } from '../engine/sprite.js'
import { TILE } from '../world/room.js'
import { findPath, closestReachable } from '../world/pathfinding.js'
import { buildCharacter, FEET_Y } from '../art/characters/index.js'
import { createBubble } from './bubble.js'
import { ANGRY_MARK } from '../art/items.js'
import { DROP_BUBBLE } from '../art/chores.js'
import { FOOD_BUBBLE } from '../art/food.js'
import { PALETTE } from '../art/palette.js'

export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }

// Frame row just above the top of the head (where speech bubbles point).
const HEAD_TOP = 4

const HEAD_BOTTOM = 21 // frame row below the chin

// A palette with the skin blended toward red.
function redFace(palette) {
  const mix = (hex, to, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
  return { ...palette, s: mix(palette.s, '#e03c3c', 0.5), S: mix(palette.S, '#b02430', 0.5) }
}

const dirOf = (dx, dy) => (dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down')

// world.isBlocked(x, y, character) tells whether a tile can't be entered.
export function createCharacter({ look, x, y, facing = 'down', stepTime = 0.25, world }) {
  let { frames, palette } = buildCharacter(look)
  let blushPalette = null // the same palette with a red face
  let move = null // current step: { tx, ty, t: 0..1 }
  let path = []
  let goals = [] // where we're heading: [{ x, y, face? }]
  let target = null // the goal the current path leads to
  let onArrive = null
  let stride = 0 // alternates walk frames
  const bubble = createBubble()
  let emote = null // 'angry' | 'thirsty' | 'hungry' | null
  let emoteTime = 0

  const blocked = (tx, ty) => world.isBlocked(tx, ty, self)

  function plan(from) {
    const route = findPath(from, goals, blocked)
    if (route) return route
    // Can't reach any goal: walk to the closest reachable spot instead.
    const near = closestReachable(from, goals[0], blocked)
    return findPath(from, [{ x: near.x, y: near.y }], blocked)
  }

  function stop() {
    path = []
    goals = []
    target = null
    onArrive = null
  }

  function arrive() {
    const goal = target
    const callback = onArrive
    stop()
    if (goal?.face) facing = goal.face
    callback?.(goal)
  }

  function startNextStep() {
    let next = path[0]
    if (!next) return false
    // Something moved into the way: find a new route.
    if (blocked(next.x, next.y)) {
      const route = plan({ x, y })
      if (route && !goals.includes(route.goal)) onArrive = null // settling for a closer spot
      target = route ? route.goal : null
      path = route ? route.steps : []
      if (!path.length) return false
      next = path[0]
    }
    path.shift()
    facing = dirOf(next.x - x, next.y - y)
    move = { tx: next.x, ty: next.y, t: 0 }
    stride ^= 1
    return true
  }

  const self = {
    speed: 1, // walking speed multiplier (the clerk after a cold treat)
    get tile() {
      return { x, y }
    },
    // True while walking or about to arrive somewhere.
    get busy() {
      return move !== null || target !== null
    },
    // Tiles this character takes up (its tile, plus the one it's stepping into).
    occupies(tx, ty) {
      return (tx === x && ty === y) || (move !== null && tx === move.tx && ty === move.ty)
    },

    // Head to the cheapest reachable goal; onArrive(goal) runs on arrival.
    // If none can be reached, walks to the closest spot (no callback).
    goTo(newGoals, callback = null) {
      goals = newGoals
      const from = move ? { x: move.tx, y: move.ty } : { x, y }
      const route = plan(from)
      if (!route) return stop()
      const reached = goals.includes(route.goal)
      path = route.steps
      target = route.goal
      onArrive = reached ? callback : null
    },

    walkTo(tx, ty) {
      self.goTo([{ x: tx, y: ty }])
    },

    // Put it on a tile right away, without walking (e.g. coming back in through the door).
    place(tx, ty, dir = facing) {
      stop()
      move = null
      x = tx
      y = ty
      facing = dir
    },

    // Is the point (room pixels) on this character's body? Used for taps.
    // A tap anywhere on the character's frame (16×32, head to feet) counts.
    hitTest(wx, wy) {
      const { px, py } = self.pixel()
      const top = py + TILE - FEET_Y
      return wx >= px && wx < px + TILE && wy >= top && wy < top + 32
    },

    get talking() {
      return bubble.visible
    },
    // Speech bubble above the head; duration in seconds, or null to keep it up.
    // Turn around without moving.
    face(dir) {
      if (!move) facing = dir
    },
    get facing() {
      return facing
    },
    blush: false, // red face and a drop of sweat (embarrassed)
    lift: 0, // pixels off the floor (a little hop)
    shiftX: 0, // pixels sideways from its tile (e.g. lining up with a door that isn't on the tile grid)
    shaking: false, // trembling with excitement
    say(text, duration = null) {
      bubble.say(text, duration)
    },
    stopTalking() {
      bubble.clear()
    },
    // Dress it differently (the clerk after picking a man or a woman in Ajustes).
    setLook(newLook) {
      look = newLook
      ;({ frames, palette } = buildCharacter(look))
      blushPalette = null
    },
    // Small mark over the head ('angry'), or null to remove it.
    setEmote(kind) {
      emote = kind
    },

    update(dt) {
      bubble.update(dt)
      emoteTime += dt
      if (!move) {
        if (!startNextStep()) {
          if (target) arrive()
          return
        }
      }
      move.t += (dt * self.speed) / stepTime
      if (move.t < 1) return
      const leftover = move.t - 1
      x = move.tx
      y = move.ty
      move = null
      // Chain into the next step without a pause.
      if (startNextStep()) move.t = leftover
      else if (target) arrive()
    },

    // Pixel position of the tile the character stands on.
    pixel() {
      if (!move) return { px: x * TILE, py: y * TILE }
      return { px: (x + (move.tx - x) * move.t) * TILE, py: (y + (move.ty - y) * move.t) * TILE }
    },

    // The contour of the character as it's drawn now (color: a palette letter).
    drawOutline(ctx, cam, color) {
      const { px, py } = self.pixel()
      drawSprite(ctx, outlineOf(frames[facing][0], color), Math.round(cam.x + px) - 2, Math.round(cam.y + py) + TILE - FEET_Y - 2)
    },

    draw(ctx, cam) {
      const { px, py } = self.pixel()
      // Walk cycle per tile: step frame, then stand; alternate steps use frames 3 and 0.
      const cycle = frames[facing]
      const frame = !move ? cycle[0] : move.t < 0.5 ? cycle[stride ? 1 : 3] : cycle[stride ? 2 : 0]
      const dx = self.shaking ? Math.round(Math.sin(emoteTime * 40)) : 0
      const x0 = Math.round(cam.x + px + self.shiftX) + dx, y0 = Math.round(cam.y + py) + TILE - FEET_Y - Math.round(self.lift)
      drawSprite(ctx, frame, x0, y0, palette)
      if (!self.blush || facing === 'up') return
      // Just the head, redder, and a drop of sweat sliding down the forehead.
      blushPalette ??= redFace(palette)
      ctx.save()
      ctx.beginPath()
      ctx.rect(x0, y0, TILE, HEAD_BOTTOM)
      ctx.clip()
      drawSprite(ctx, frame, x0, y0, blushPalette)
      ctx.restore()
      const sx = x0 + { down: 10, left: 4, right: 11 }[facing]
      const sy = y0 + (look.short ? 12 : 9) + (Math.floor(emoteTime * 3) % 2)
      ctx.fillStyle = PALETTE.b
      ctx.fillRect(sx - 1, sy + 1, 3, 2)
      ctx.fillRect(sx, sy, 1, 1)
      ctx.fillStyle = PALETTE.w
      ctx.fillRect(sx, sy + 1, 1, 2)
    },

    // Drawn after the world so bubbles are always on top.
    drawBubble(ctx, cam, screenWidth) {
      const { px, py } = self.pixel()
      const headY = cam.y + py + TILE - FEET_Y + HEAD_TOP
      if (emote === 'angry') {
        // Pulsing mark beside the top of the head.
        const pop = Math.floor(emoteTime * 4) % 2
        drawSprite(ctx, ANGRY_MARK, cam.x + px + 11 - pop, headY + 1 - pop, PALETTE)
      }
      if (emote === 'thirsty' && !bubble.visible) {
        // A water drop in a little bubble over the head, bobbing.
        const bob = Math.floor(emoteTime * 3) % 2
        drawSprite(ctx, DROP_BUBBLE, cam.x + px + 3, headY - 13 - bob, PALETTE)
      }
      if (emote === 'hungry' && !bubble.visible) {
        // A baleada in a little bubble over the head, bobbing.
        const bob = Math.floor(emoteTime * 3) % 2
        drawSprite(ctx, FOOD_BUBBLE, cam.x + px + 3, headY - 13 - bob, PALETTE)
      }
      bubble.draw(ctx, cam.x + px + TILE / 2, headY, screenWidth)
    },
  }
  return self
}
