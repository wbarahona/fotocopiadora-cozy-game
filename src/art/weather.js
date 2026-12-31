// Weather icons for the top bar (8×8) and the umbrellas people carry in the rain.
import { rows } from '../engine/sprite.js'

export const WEATHER_ICONS = {
  soleado: rows('soleado', [
    '...y....',
    '.y...y..',
    '...yy...',
    'y.yyyy.y',
    '..yyyy..',
    '...yy...',
    '.y...y..',
    '...y....',
  ]),
  caluroso: rows('caluroso', [
    '...r....',
    '.r...r..',
    '...yy...',
    'r.yYYy.r',
    '..yYYy..',
    '...yy...',
    '.r...r..',
    '...r....',
  ]),
  nublado: rows('nublado', [
    '........',
    '...GG...',
    '..GwwG..',
    '.GwwwwG.',
    'GwwwwwwG',
    'GGGGGGGG',
    '........',
    '........',
  ]),
  llovizna: rows('llovizna', [
    '...GG...',
    '..GwwG..',
    '.GwwwwG.',
    'GGGGGGGG',
    '........',
    '.c...c..',
    '...c...c',
    '........',
  ]),
  lluvia: rows('lluvia', [
    '...gg...',
    '..gGGg..',
    '.gGGGGg.',
    'gggggggg',
    '.c.c.c..',
    'c.c.c.c.',
    '.c.c.c..',
    'c.c.c.c.',
  ]),
  tormenta: rows('tormenta', [
    '...gg...',
    '..gKKg..',
    '.gKKKKg.',
    'gggggggg',
    '...yy.c.',
    '..yy..c.',
    '.yyyy...',
    '...y..c.',
  ]),
  noche: rows('noche', [
    '..yyy...',
    '.yy.....',
    'yy......',
    'yy......',
    'yy......',
    '.yy...y.',
    '..yyyy..',
    '........',
  ]),
}

// An umbrella held over someone's head: a canopy in one color with its shadow, and the stick.
// 18×9 (wider than a person); its stick is at x 8.
export const UMBRELLA_W = 18
const UMBRELLA = [
  '.......kkkk.......',
  '.....kk1111kk.....',
  '...kk11111111kk...',
  '..k111111111111k..',
  '.k11111111111111k.',
  'k2222222222222222k',
  '.k..k...k...k..k..',
  '........k.........',
  '........k.........',
]
const recolor = (grid, a, b) => grid.map((r) => r.replace(/1/g, a).replace(/2/g, b))
export const UMBRELLAS = [['r', 'R'], ['b', 'B'], ['k', 'K'], ['v', 'V'], ['y', 'Y']].map(([a, b], i) => rows(`umbrella${i}`, recolor(UMBRELLA, a, b)))
