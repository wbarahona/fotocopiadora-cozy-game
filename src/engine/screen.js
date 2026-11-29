// Logical (game-pixel) resolution. Width is fixed so gameplay coordinates are
// stable on every phone; height follows the viewport's aspect ratio.
export const WIDTH = 192 // 12 tiles × 16px
const MIN_HEIGHT = 320 // ~9:16. Below this we letterbox instead of squashing.

export function createScreen(canvas) {
  const ctx = canvas.getContext('2d')
  const screen = { canvas, ctx, width: WIDTH, height: MIN_HEIGHT, scale: 1 }

  function resize() {
    const vw = window.visualViewport?.width ?? window.innerWidth
    const vh = window.visualViewport?.height ?? window.innerHeight

    // Fit to width; if the viewport is too wide (desktop/landscape),
    // fit to height and show a centered phone-shaped column.
    let scale = vw / WIDTH
    let height = Math.round(vh / scale)
    if (height < MIN_HEIGHT) {
      height = MIN_HEIGHT
      scale = vh / MIN_HEIGHT
    }

    canvas.width = WIDTH
    canvas.height = height
    canvas.style.width = `${WIDTH * scale}px`
    canvas.style.height = `${height * scale}px`

    // Resetting canvas size resets context state.
    ctx.imageSmoothingEnabled = false

    screen.height = height
    screen.scale = scale
  }

  resize()
  window.addEventListener('resize', resize)
  window.visualViewport?.addEventListener('resize', resize)

  // Converts a pointer event to game-pixel coordinates.
  screen.toGame = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect()
    return {
      x: Math.floor((clientX - rect.left) / screen.scale),
      y: Math.floor((clientY - rect.top) / screen.scale),
    }
  }

  return screen
}
