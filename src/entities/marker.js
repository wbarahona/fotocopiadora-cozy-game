// Pulsing corner brackets on the tile the player tapped.
import { drawSprite } from '../engine/sprite.js'
import { TILE } from '../world/room.js'
import { MARKER } from '../art/marker.js'

const FRAME_TIME = 0.12

export function createMarker() {
  let tile = null
  let time = 0
  return {
    get tile() {
      return tile
    },
    show(x, y) {
      tile = { x, y }
      time = 0
    },
    hide() {
      tile = null
    },
    update(dt) {
      time += dt
    },
    draw(ctx, cam) {
      if (!tile) return
      const frame = MARKER[Math.floor(time / FRAME_TIME) % MARKER.length]
      drawSprite(ctx, frame, cam.x + tile.x * TILE, cam.y + tile.y * TILE)
    },
  }
}
