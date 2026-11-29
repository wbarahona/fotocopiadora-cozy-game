// The photocopy shop interior: 12×14 tiles.
import * as P from '../art/props.js'

export const SHOP = {
  tiles: [
    'LTTTTTTTTTTR',
    'LWWWWWWWWWWR',
    'L..........R',
    'L..........R',
    'L..........R',
    'L..........R',
    'L..........R',
    'L..........R',
    'L..........R',
    'L..........R',
    'L..........R',
    'L..........R',
    'L..........R',
    'LBBBBDDBBBBR',
  ],

  start: { x: 3, y: 5, facing: 'down' },

  // Tiles characters can walk on (inclusive).
  floor: { x0: 1, y0: 2, x1: 10, y1: 12 },

  // Flat decorations, in pixels.
  decals: [
    { sprite: P.SIGN, x: 44, y: 3 },
    { sprite: P.WINDOW, x: 128, y: 4 },
    { sprite: P.MAT, x: 80, y: 12 * 16 + 1 },
  ],

  // Furniture, in tiles (x, y = top-left of the footprint).
  objects: [
    { id: 'estante', sprite: P.SHELF, x: 1, y: 2, w: 2 },
    { id: 'fotocopiadora-1', sprite: P.COPIER, x: 4, y: 2 },
    { id: 'fotocopiadora-2', sprite: P.COPIER, x: 6, y: 2 },
    { id: 'maceta', sprite: P.PLANT, x: 10, y: 2 },
    {
      id: 'mostrador',
      sprite: P.COUNTER,
      x: 1,
      y: 8,
      w: 8,
      decor: [
        { sprite: P.CASH_BOX, dx: 16, dy: -3 },
        { sprite: P.PAPERS, dx: 92, dy: 2 },
      ],
    },
    { id: 'garrafon', sprite: P.COOLER, x: 10, y: 9 },
    { id: 'banca', sprite: P.BENCH, x: 1, y: 12, w: 2 },
  ],

  // Drawn above characters. x, y = center in pixels.
  ceiling: [{ frames: P.FAN, x: 96, y: 88, alpha: 0.5, frameTime: 0.06 }],
}
