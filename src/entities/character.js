// Character prefab: tile-by-tile movement along a path, facing, walk animation, drawing.
// The clerk and customers are all built from this.
import { drawSprite } from '../engine/sprite.js'
import { TILE } from '../world/room.js'
import { buildCharacter, FEET_Y } from '../art/characters/index.js'

export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }

const dirOf = (dx, dy) => (dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down')

// L-shaped path: horizontal first, then vertical. (No collisions yet.)
function pathTo(fromX, fromY, toX, toY) {
  const steps = []
  let x = fromX, y = fromY
  while (x !== toX) steps.push({ x: (x += Math.sign(toX - x)), y })
  while (y !== toY) steps.push({ x, y: (y += Math.sign(toY - y)) })
  return steps
}

export function createCharacter({ look, x, y, facing = 'down', stepTime = 0.25 }) {
  const { frames, palette } = buildCharacter(look)
  let move = null // current step: { tx, ty, t: 0..1 }
  let path = []
  let stride = 0 // alternates walk frames

  function startNextStep() {
    const next = path.shift()
    if (!next) return false
    facing = dirOf(next.x - x, next.y - y)
    move = { tx: next.x, ty: next.y, t: 0 }
    stride ^= 1
    return true
  }

  return {
    get tile() {
      return { x, y }
    },
    get moving() {
      return move !== null || path.length > 0
    },

    // Walk to a tile. If mid-step, the new path starts where that step ends.
    walkTo(tx, ty) {
      const from = move ? { x: move.tx, y: move.ty } : { x, y }
      path = pathTo(from.x, from.y, tx, ty)
    },

    update(dt) {
      if (!move && !startNextStep()) return
      move.t += dt / stepTime
      if (move.t < 1) return
      const leftover = move.t - 1
      x = move.tx
      y = move.ty
      move = null
      // Chain into the next step without a pause.
      if (startNextStep()) move.t = leftover
    },

    // Pixel position of the tile the character stands on.
    pixel() {
      if (!move) return { px: x * TILE, py: y * TILE }
      return { px: (x + (move.tx - x) * move.t) * TILE, py: (y + (move.ty - y) * move.t) * TILE }
    },

    draw(ctx, cam) {
      const { px, py } = this.pixel()
      // Walk cycle per tile: step frame, then stand; alternate steps use frames 3 and 0.
      const cycle = frames[facing]
      const frame = !move ? cycle[0] : move.t < 0.5 ? cycle[stride ? 1 : 3] : cycle[stride ? 2 : 0]
      drawSprite(ctx, frame, cam.x + px, cam.y + py + TILE - FEET_Y, palette)
    },
  }
}
