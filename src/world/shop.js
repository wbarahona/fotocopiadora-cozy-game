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

  // Flat decorations, in pixels.
  decals: [
    { sprite: P.SIGN, x: 44, y: 3 },
    { sprite: P.WINDOW, x: 128, y: 4 },
    { sprite: P.MAT, x: 80, y: 12 * 16 + 1 },
  ],

  // Furniture, in tiles (x, y = top-left of the footprint). All furniture blocks movement.
  // interactable: can be used; use: sides it can be used from (up/down/left/right).
  objects: [
    { id: 'estante', sprite: P.SHELF, x: 1, y: 2, w: 2, interactable: true, use: ['down'] },
    { id: 'fotocopiadora-1', sprite: P.COPIER, x: 4, y: 2, interactable: true, use: ['down'] },
    { id: 'fotocopiadora-2', sprite: P.COPIER, x: 6, y: 2, interactable: true, use: ['down'] },
    { id: 'maceta', sprite: P.PLANT, x: 10, y: 2 },
    {
      id: 'mostrador',
      sprite: P.COUNTER,
      x: 1,
      y: 8,
      w: 8,
      interactable: true,
      use: ['up', 'down'],
      decor: [
        { sprite: P.CASH_BOX, dx: 16, dy: -3 },
        { sprite: P.PAPERS, dx: 92, dy: 2 },
      ],
    },
    { id: 'garrafon', sprite: P.COOLER, x: 10, y: 9 },
    { id: 'banca', sprite: P.BENCH, x: 1, y: 12, w: 2, interactable: true, use: ['up', 'down', 'left', 'right'] },
  ],

  // Drawn above characters. x, y = center in pixels.
  ceiling: [{ frames: P.FAN, x: 96, y: 88, alpha: 0.5, frameTime: 0.06 }],
}
