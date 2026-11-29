// Bottom buttons: the view switch ("Calle" / "Tienda") on the left, the bodega in the center,
// and re-supply ("Surtir") on the right, where the thumb reaches it more easily.
import { button, buttonRect, contains } from './draw.js'

const MARGIN = 4

// side: 'left' | 'center' | 'right'
export function createCornerButton(screen, side) {
  let rect = null
  return {
    draw(ctx, label, color = 'B') {
      rect = buttonRect(label, 0, screen.height - 18, 56)
      rect.x = side === 'left' ? MARGIN : side === 'center' ? Math.floor((screen.width - rect.w) / 2) : screen.width - rect.w - MARGIN
      button(ctx, rect, color)
    },
    hide() {
      rect = null
    },
    hit: (x, y) => rect !== null && contains(rect, x, y),
    get rect() {
      return rect
    },
  }
}
