// Brand names on the machines' lids. Most are plain text in the game's font; the cheap
// no-name copier says 便宜货 ("cheap stuff"), hand-drawn as a logo (the font has no Chinese).
import { rows, drawSprite } from '../engine/sprite.js'
import { drawText, textWidth } from '../engine/text.js'

const BIAN = [
  '...#.########',
  '...#....#....',
  '..#..#######.',
  '..#..#..#..#.',
  '.##..#######.',
  '#.#..#..#..#.',
  '..#..#######.',
  '..#.....#....',
  '..#..#..#....',
  '..#...#.#....',
  '..#....#.....',
  '..#...#.##...',
  '..#.##....###',
]
const YI = [
  '......#......',
  '.###########.',
  '.#.........#.',
  '.#.........#.',
  '...#######...',
  '...#.....#...',
  '...#######...',
  '...#.....#...',
  '...#######...',
  '...#.....#...',
  '...#.....#...',
  '#############',
  '.............',
]
const HUO = [
  '...#..#......',
  '..#...#..##..',
  '.##...###....',
  '#.#.###....#.',
  '..#...######.',
  '.............',
  '..#########..',
  '..#.......#..',
  '..#...#...#..',
  '..#...#...#..',
  '..#...#...#..',
  '....##.##....',
  '.###.....###.',
]
const LOGOS = {
  barata: rows('brand barata', BIAN.map((r, i) => [r, YI[i], HUO[i]].join('...').replaceAll('#', 'G'))),
}

// A drawn logo by itself (for machines without a lid).
export const brandLogo = (brand) => LOGOS[brand] ?? null

// On a lid hanging from its hinge: lid = { x, y, w, h } as it is now, full = its closed
// height. The name is in the middle of the closed lid and shows as it comes down.
export function drawLidBrand(ctx, brand, lid, full) {
  if (!brand || lid.h <= 0) return
  const logo = LOGOS[brand]
  const w = logo ? logo[0].length : textWidth(brand, { bold: true })
  const h = logo ? logo.length : 11
  const x = lid.x + Math.floor((lid.w - w) / 2)
  const y = lid.y + Math.floor((full - h) / 2)
  ctx.save()
  ctx.beginPath()
  ctx.rect(lid.x, lid.y, lid.w, lid.h)
  ctx.clip()
  if (logo) drawSprite(ctx, logo, x, y)
  else drawText(ctx, brand, x, y, 'G', { bold: true })
  ctx.restore()
}
