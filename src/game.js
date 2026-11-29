import { createRoom, TILE } from './world/room.js'
import { SHOP } from './world/shop.js'
import { createClerk } from './entities/clerk.js'
import { createMarker } from './entities/marker.js'

const BACKGROUND = '#1a1420'

export function createGame(screen, input) {
  const room = createRoom(SHOP)
  const characters = []

  // Collision: walls, furniture and other characters.
  const world = {
    isBlocked: (x, y, self) => room.isSolid(x, y) || characters.some((c) => c !== self && c.occupies(x, y)),
  }

  const clerk = createClerk(SHOP.start, world)
  characters.push(clerk)
  const marker = createMarker()
  let time = 0

  // Room centered on screen; extra space stays dark.
  const camera = () => ({
    x: Math.floor((screen.width - room.pixelWidth) / 2),
    y: Math.floor((screen.height - room.pixelHeight) / 2),
  })

  // Interaction trigger: a character reached an object and is facing it.
  // Starting point for speech bubbles and actions.
  function onInteract(character, object) {
    console.info('[interact]', character === clerk ? 'clerk' : 'character', '→', object.id)
  }

  function handleTap(tx, ty) {
    if (!room.inBounds(tx, ty)) return
    marker.show(tx, ty)
    const object = room.objectAt(tx, ty)
    if (object?.interactable) {
      // Walk to the nearest side it can be used from, then face it and interact.
      clerk.goTo(room.accessTiles(object), () => onInteract(clerk, object))
    } else {
      // Free tile, wall or decoration: go there, or as close as possible.
      clerk.walkTo(tx, ty)
    }
  }

  function update(dt) {
    time += dt
    const cam = camera()

    for (const tap of input.consumeTaps()) {
      handleTap(Math.floor((tap.x - cam.x) / TILE), Math.floor((tap.y - cam.y) / TILE))
    }

    for (const c of characters) c.update(dt)
    marker.update(dt)
    if (marker.tile && !clerk.busy) marker.hide()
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
    for (const c of characters) drawables.push({ y: c.pixel().py + TILE, draw: () => c.draw(ctx, cam) })
    drawables.sort((a, b) => a.y - b.y)
    for (const d of drawables) d.draw()

    room.drawCeiling(ctx, cam, time)
  }

  return { update, render }
}
