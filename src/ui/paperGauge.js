// How much paper a machine has loaded, per paper: "Carta" and a bar (red when low). Shown only
// inside that machine's minigames (copier, feeding, plotter, the PC's print dialog).
import { fill, drawText, textWidth } from './draw.js'
import { PAPERS, LOW_PAPER } from '../data/paper.js'

// A gauge for paper p with n sheets (or roll lengths) in a w-wide row at x, y (10 rows tall).
export function drawPaperGauge(ctx, x, y, w, p, n, textColor = 'k') {
  const { label, cap } = PAPERS[p]
  drawText(ctx, label, x, y, textColor)
  const bx = x + textWidth(label) + 3
  const bw = x + w - bx
  if (bw < 6) return
  fill(ctx, bx, y + 3, bw, 5, 'k')
  const k = Math.max(0, Math.min(1, n / cap))
  if (k > 0) fill(ctx, bx + 1, y + 4, Math.max(1, Math.round((bw - 2) * k)), 3, k <= LOW_PAPER ? 'r' : 'v')
}
