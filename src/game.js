import { createRoom, TILE } from './world/room.js'
import { SHOP } from './world/shop.js'
import { createClerk } from './entities/clerk.js'
import { createMarker } from './entities/marker.js'

const BACKGROUND = '#1a1420'

export function createGame(screen, input) {
  const room = createRoom(SHOP)
  const clerk = createClerk(SHOP.start)
  const marker = createMarker()
  let time = 0

  // Room centered on screen; extra space stays dark.
  const camera = () => ({
    x: Math.floor((screen.width - room.pixelWidth) / 2),
    y: Math.floor((screen.height - room.pixelHeight) / 2),
  })

  // Walkable area: inside the walls (furniture is ignored for now).
  const { floor } = SHOP
  const inFloor = (x, y) => x >= floor.x0 && x <= floor.x1 && y >= floor.y0 && y <= floor.y1

  function update(dt) {
    time += dt
    const cam = camera()

    for (const tap of input.consumeTaps()) {
      const tx = Math.floor((tap.x - cam.x) / TILE)
      const ty = Math.floor((tap.y - cam.y) / TILE)
      if (!inFloor(tx, ty)) continue
      clerk.walkTo(tx, ty)
      marker.show(tx, ty)
    }

    clerk.update(dt)
    marker.update(dt)

    const t = marker.tile
    if (t && !clerk.moving && clerk.tile.x === t.x && clerk.tile.y === t.y) marker.hide()
  }

  function render() {
    const { ctx, width, height } = screen
    const cam = camera()

    ctx.fillStyle = BACKGROUND
    ctx.fillRect(0, 0, width, height)

    room.drawBase(ctx, cam)
    marker.draw(ctx, cam)

    // Y-sort furniture and characters (by the bottom of their tile) so they overlap correctly.
    const drawables = room.objects.map((o) => ({ y: room.sortY(o), draw: () => room.drawObject(ctx, o, cam) }))
    drawables.push({ y: clerk.pixel().py + TILE, draw: () => clerk.draw(ctx, cam) })
    drawables.sort((a, b) => a.y - b.y)
    for (const d of drawables) d.draw()

    room.drawCeiling(ctx, cam, time)
  }

  return { update, render }
}
