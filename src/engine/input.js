// Pointer input in game-pixel coordinates: taps for the world/UI, drags for minigames.
export function createInput(screen) {
  const { canvas } = screen
  const events = [] // { type: 'down' | 'move' | 'up', x, y } or { type: 'key', key }
  let down = false

  const push = (type, e) => events.push({ type, ...screen.toGame(e.clientX, e.clientY) })

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId)
    down = true
    push('down', e)
  })
  canvas.addEventListener('pointermove', (e) => {
    if (down) push('move', e)
  })
  const end = (e) => {
    if (!down) return
    down = false
    push('up', e)
  }
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)

  // Keys (dev shortcuts like the money cheat).
  window.addEventListener('keydown', (e) => {
    if (!e.repeat) events.push({ type: 'key', key: e.key.toLowerCase() })
  })

  return {
    // Returns and clears the pointer events since the last call.
    consumeEvents: () => events.splice(0),
  }
}
