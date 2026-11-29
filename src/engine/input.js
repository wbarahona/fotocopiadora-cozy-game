// Tap input in game-pixel coordinates.
export function createInput(screen) {
  const taps = []
  screen.canvas.addEventListener('pointerdown', (e) => {
    taps.push(screen.toGame(e.clientX, e.clientY))
  })
  return {
    // Returns and clears the taps since the last call.
    consumeTaps: () => taps.splice(0),
  }
}
