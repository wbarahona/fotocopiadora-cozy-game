// The photocopy shop interior: 12×14 tiles.
import * as P from '../art/props.js'
import { MOP_IN_BUCKET } from '../art/chores.js'

// Glass display case on the counter row; it shows a jumble of goods, fuller with more stock.
const vitrina = (id, x) => ({
  id,
  sprite: P.DISPLAY_CASE,
  x,
  y: 5,
  w: 2,
  interactable: true,
  use: ['up', 'down'],
})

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
    'LBVVBDBVVBBR',
  ],

  start: { x: 3, y: 3, facing: 'down' },

  // Customers come in and leave through this doorway tile; the first one arrives after this many seconds.
  entrance: { x: 5, y: 13 },

  // Behind the counter, where machines can go (inclusive), and the back counter's tiles.
  backArea: { x0: 1, y0: 2, x1: 10, y1: 4 },
  tableTiles: [{ x: 3, y: 2 }, { x: 4, y: 2 }],
  // Machines on day one.
  startMachines: [{ type: 'copiadora-basica', x: 5, y: 2 }],
  // Where the delivery man leaves the boxes (first free spot), standing next to them.
  deliveryDrops: [{ box: { x: 3, y: 12 }, stand: { x: 4, y: 12, face: 'left' } }, { box: { x: 8, y: 12 }, stand: { x: 7, y: 12, face: 'right' } }],

  // Flat decorations, in pixels.
  decals: [
    { sprite: P.SIGN, x: 44, y: 3 },
    { sprite: P.WINDOW, x: 128, y: 4, window: true },
    { sprite: P.MAT, x: 72, y: 12 * 16 + 1 }, // centered on the door
  ],

  // Furniture, in tiles (x, y = top-left of the footprint). All furniture blocks movement.
  // interactable: can be used; use: sides it can be used from (up/down/left/right).
  objects: [
    { id: 'estante', sprite: P.SHELF, x: 1, y: 2, w: 2, interactable: true, use: ['down'] },
    // Back counter for the PC and printer (they sit on top of it). Machines are placed by the player.
    { id: 'mesa', sprite: P.REGISTER_COUNTER, x: 3, y: 2, w: 2 },
    { id: 'maceta', sprite: P.PLANT, x: 10, y: 2, interactable: true, use: ['left', 'down'] }, // water it (from beside it when free)
    {
      id: 'caja',
      sprite: P.REGISTER_COUNTER,
      x: 1,
      y: 5,
      w: 2,
      interactable: true,
      use: ['up'], // the clerk uses it from behind; card customers stand in front (row 6)
      decor: [
        { sprite: P.CASH_BOX, dx: 3, dy: -3 },
        { sprite: P.PAPERS, dx: 18, dy: 2 },
      ],
    },
    vitrina('vitrina-1', 3),
    vitrina('vitrina-2', 5),
    vitrina('vitrina-3', 7),
    { id: 'garrafon', sprite: P.COOLER, x: 10, y: 9, interactable: true, use: ['left'] }, // drink when thirsty (standing beside it)
    { id: 'trapeador', sprite: MOP_IN_BUCKET, x: 10, y: 12, interactable: true, use: ['left', 'up'] }, // mop in its bucket
    { id: 'banca', sprite: P.BENCH, x: 1, y: 12, w: 2, interactable: true, use: ['up', 'down', 'left', 'right'] },
  ],

  // Light sources, in room pixels.
  //   door / frontWindows: daylight cones from the front door and the windows beside it.
  //   window: daylight patch on the floor below the back window.
  //   tubes: ceiling fluorescent lights (on at night, lighting the whole shop evenly).
  //   outside: the door and front windows, which keep the outside light at night.
  lights: {
    door: { cx: 88, cy: 207, w0: 16, w1: 44, length: 70, dir: 'up' },
    frontWindows: [
      { cx: 48, cy: 207, w0: 30, w1: 50, length: 50, dir: 'up' },
      { cx: 128, cy: 207, w0: 30, w1: 50, length: 50, dir: 'up' },
    ],
    window: { cx: 144, cy: 32, w0: 28, w1: 40, length: 26, dir: 'down' },
    tubes: [{ x: 96, y: 58 }, { x: 44, y: 150 }, { x: 148, y: 150 }],
    outside: [
      { x: 80, y: 208, w: 16, h: 16 },
      { x: 34, y: 212, w: 28, h: 8 },
      { x: 114, y: 212, w: 28, h: 8 },
    ],
  },

  // Drawn above characters. x, y = center in pixels.
  ceiling: [{ frames: P.FAN, x: 96, y: 120, alpha: 0.5, frameTime: 0.06 }],
}
