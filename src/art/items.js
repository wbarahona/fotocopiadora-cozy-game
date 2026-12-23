// Item art: 8×8 icons (lists), clutter for the display cases, supplier logos,
// delivery boxes and the angry mark.
import { paint } from '../engine/sprite.js'
import { textSprite } from '../engine/text.js'
import { ITEMS } from '../data/catalog.js'

// ---- 8×8 icons, one painter per kind of item (c = main color) --------------------
const ICON_PAINTERS = {
  ream: (g, c) => {
    g.box(0, 2, 8, 6, 'w')
    g.hline(1, 2, 6, 'G')
    g.rect(1, 4, 6, 2, c)
  },
  sheet: (g, c) => {
    g.box(0, 1, 8, 7, c)
    g.line(2, 2, 5, 2, c === 'w' ? 'G' : 'w')
  },
  pen: (g, c) => {
    g.line(1, 6, 5, 2, 'G')
    g.line(2, 6, 6, 2, 'w')
    g.line(1, 7, 2, 6, 'k')
    g.rect(5, 0, 2, 3, c)
    g.px(7, 1, c)
  },
  pencil: (g, c) => {
    g.line(1, 6, 6, 1, c)
    g.line(2, 6, 7, 1, c)
    g.px(0, 7, 'k')
    g.px(1, 7, 'u')
    g.px(7, 0, 'P')
  },
  marker: (g, c) => {
    g.box(1, 2, 7, 4, c === 'y' ? 'y' : 'w')
    g.rect(0, 3, 2, 2, c)
    g.hline(3, 2, 3, c)
  },
  bottle: (g, c) => {
    g.box(2, 2, 5, 6, c)
    g.rect(3, 0, 3, 3, c === 'w' ? 'b' : 'r')
    g.vline(3, 4, 2, c === 'w' ? 'G' : 'Y')
  },
  notebook: (g, c) => {
    g.box(1, 0, 7, 8, c)
    for (let y = 1; y < 8; y += 2) g.px(0, y, 'G')
    g.rect(3, 2, 3, 2, 'w')
  },
  folder: (g) => {
    g.box(0, 2, 8, 6, 'l')
    g.rect(0, 1, 4, 2, 'l')
    g.hline(1, 4, 6, 'u')
  },
  envelope: (g) => {
    g.box(0, 1, 8, 6, 'l')
    g.line(1, 2, 3, 4, 'O')
    g.line(6, 2, 4, 4, 'O')
  },
  box: (g, c) => {
    g.box(0, 2, 8, 6, c)
    g.rect(1, 3, 6, 2, 'w')
  },
  stapler: (g) => {
    g.box(0, 3, 8, 3, 'K')
    g.box(0, 5, 8, 3, 'g')
    g.px(1, 4, 'G')
  },
  tape: (g, c) => {
    g.disc(4, 4, 3, c)
    g.disc(4, 4, 1, 'w')
    g.px(4, 4, '.')
  },
  stick: (g, c) => {
    g.box(2, 1, 4, 7, c)
    g.rect(3, 0, 2, 2, 'w')
  },
  scissors: (g, c) => {
    g.line(1, 7, 6, 1, 'G')
    g.line(6, 7, 1, 1, 'G')
    g.disc(1, 6, 1, c)
    g.disc(6, 6, 1, c)
  },
  ruler: (g, c) => {
    g.box(0, 3, 8, 3, c)
    for (let x = 1; x < 8; x += 2) g.px(x, 3, 'k')
  },
  eraser: (g, c) => {
    g.box(1, 2, 6, 4, c)
    g.rect(1, 2, 3, 4, 'w')
  },
  sharpener: (g, c) => {
    g.box(2, 2, 5, 5, c)
    g.px(3, 4, 'k')
  },
  crayons: (g) => {
    g.box(0, 3, 8, 5, 'y')
    for (const [x, c] of [[1, 'r'], [3, 'b'], [5, 'v']]) g.rect(x, 0, 2, 4, c)
  },
  roll: (g, c) => {
    // a roll lying down, its end toward you
    g.box(0, 2, 7, 5, c)
    g.hline(1, 3, 5, c === 'w' ? 'G' : 'g')
    g.box(5, 2, 3, 5, c)
    g.px(6, 4, 'k')
  },
  kit: (g, c) => {
    // toolbox
    g.box(0, 3, 8, 5, c)
    g.hline(1, 5, 6, 'R')
    g.box(2, 1, 4, 3, 'g')
    g.px(3, 2, '.')
    g.px(4, 2, '.')
  },
  bag: (g, c) => {
    g.box(1, 1, 6, 7, c)
    g.box(2, 4, 4, 3, 'B')
    g.rect(3, 0, 2, 1, 'k')
    g.px(4, 5, 'y')
  },
  usb: (g, c) => {
    g.box(2, 2, 4, 6, c)
    g.rect(3, 0, 2, 2, 'G')
    g.px(3, 4, 'c')
  },
  // Ink (c: 'k' negro, 'cmy' color): the label says which.
  ink: (g, c) => {
    // a printer cartridge
    g.box(1, 1, 6, 7, 'K')
    inkLabel(g, 2, 3, 4, c)
  },
  bottle: (g, c) => {
    g.box(3, 0, 2, 2, 'K') // cap
    g.box(1, 2, 6, 6, c === 'k' ? 'K' : 'w')
    inkLabel(g, 2, 4, 4, c)
  },
  toner: (g, c) => {
    // a long toner cartridge, lying down
    g.box(0, 2, 8, 5, 'G')
    g.hline(1, 3, 6, 'w')
    inkLabel(g, 2, 4, 4, c)
  },
  plotCart: (g, c) => {
    // a big plotter cartridge, standing
    g.box(1, 0, 6, 8, 'g')
    g.hline(2, 1, 4, 'G')
    inkLabel(g, 2, 3, 4, c)
    g.px(3, 6, 'K')
    g.px(4, 6, 'K')
  },
  case: (g, c) => {
    g.box(0, 2, 8, 5, c)
    g.hline(1, 3, 6, 'w')
    g.px(6, 4, 'k')
  },
  paints: (g) => {
    g.box(0, 3, 8, 5, 'w')
    for (const [x, c] of [[1, 'r'], [3, 'y'], [5, 'b']]) {
      g.rect(x, 1, 2, 2, 'k')
      g.rect(x, 4, 2, 3, c)
    }
  },
  brush: (g, c) => {
    g.line(0, 7, 4, 3, c)
    g.rect(4, 2, 2, 2, 'G')
    g.rect(6, 0, 2, 2, 'O')
  },
  square: (g, c) => {
    for (let y = 0; y < 8; y++) g.hline(0, y, y + 1, y === 7 ? 'k' : c)
    for (let y = 0; y < 8; y++) g.px(0, y, 'k')
    g.line(0, 0, 7, 7, 'k')
    g.rect(2, 5, 2, 1, 'w')
  },
  compass: (g, c) => {
    g.rect(3, 0, 2, 2, 'K')
    g.line(3, 2, 1, 7, c)
    g.line(4, 2, 6, 7, c)
    g.px(6, 7, 'r')
  },
  book: (g, c) => {
    g.box(1, 0, 6, 8, c)
    g.vline(2, 1, 6, 'k')
    g.rect(3, 2, 3, 2, 'w')
    g.hline(2, 7, 5, 'w')
  },
  calculator: (g) => {
    g.box(1, 0, 6, 8, 'K')
    g.rect(2, 1, 4, 2, 'c')
    for (let y = 4; y < 7; y += 2) for (let x = 2; x < 6; x += 2) g.px(x, y, 'G')
  },
  // A scientific one: darker, more keys.
  sciCalc: (g, c) => {
    g.box(1, 0, 6, 8, c)
    g.rect(2, 1, 4, 2, 'x')
    for (let y = 4; y < 8; y++) for (let x = 2; x < 6; x += 2) if (y % 2 === 0 || x === 2) g.px(x + (y % 2), y, 'G')
  },
  // Hole punch: a lever over a base.
  punch: (g, c) => {
    g.box(0, 5, 8, 3, 'g')
    g.box(1, 2, 6, 4, c)
    g.hline(2, 3, 4, 'G')
    g.px(2, 7, 'k')
    g.px(5, 7, 'k')
  },
  // Lever arch file: a fat spine with a ring.
  binder: (g, c) => {
    g.box(1, 0, 6, 8, c)
    g.rect(2, 1, 2, 6, 'w')
    g.px(5, 3, 'G')
    g.px(5, 4, 'G')
  },
  // A pad of sticky notes, one curling up.
  postit: (g, c) => {
    g.box(1, 2, 7, 6, c)
    g.rect(0, 1, 5, 4, 'Y')
    g.rect(1, 1, 3, 3, c)
    g.hline(2, 5, 4, 'Y')
  },
  whiteEnvelope: (g) => {
    g.box(0, 2, 8, 6, 'w')
    g.line(1, 3, 3, 5, 'G')
    g.line(6, 3, 4, 5, 'G')
  },
  // Clear plastic folder with its snap.
  plasticFolder: (g, c) => {
    g.box(0, 1, 8, 7, c)
    g.rect(1, 2, 6, 5, 'c')
    g.rect(3, 1, 2, 1, 'w')
  },
  // Whiteboard in its aluminum frame, with a scribble.
  board: (g) => {
    g.box(0, 1, 8, 6, 'w', 'g')
    g.line(2, 4, 4, 3, 'b')
    g.px(5, 4, 'b')
    g.hline(1, 7, 6, 'G')
  },
  boardEraser: (g, c) => {
    g.box(0, 3, 8, 3, c)
    g.rect(0, 6, 8, 2, 'G')
    g.hline(1, 4, 6, 'K')
  },
  // A little tube of leads.
  leads: (g, c) => {
    g.box(2, 0, 4, 8, 'c')
    g.vline(3, 1, 6, c)
    g.vline(4, 2, 5, c)
  },
  colorPencils: (g) => {
    for (const [x, col] of [[1, 'r'], [3, 'y'], [5, 'v']]) {
      g.vline(x, 1, 6, col)
      g.vline(x + 1, 2, 5, col)
      g.px(x, 0, 'u')
    }
    g.hline(0, 7, 8, 'b')
  },
  // Sticks of modeling clay in colors.
  clay: (g) => {
    g.rect(0, 1, 8, 7, 'k')
    for (const [y, col] of [[2, 'r'], [4, 'y'], [6, 'v']]) g.rect(1, y, 6, 1, col)
  },
  glueGun: (g, c) => {
    g.box(0, 1, 7, 4, c)
    g.box(2, 4, 3, 4, c)
    g.hline(7, 2, 1, 'G') // nozzle
    g.px(1, 2, 'w')
  },
  // A coiled USB cable.
  cable: (g, c) => {
    g.rect(0, 2, 2, 3, 'G') // plug
    for (let x = 2; x < 7; x++) g.px(x, 3 + ((x % 2) ? -1 : 1), c)
    g.rect(6, 2, 2, 3, 'G')
  },
  // Wall charger: a white cube with prongs.
  charger: (g, c) => {
    g.box(1, 2, 6, 6, c, 'g')
    g.vline(2, 0, 2, 'G')
    g.vline(5, 0, 2, 'G')
  },
  headphones: (g, c) => {
    g.hline(2, 0, 4, c)
    g.px(1, 1, c)
    g.px(6, 1, c)
    g.vline(0, 2, 2, c)
    g.vline(7, 2, 2, c)
    g.rect(0, 4, 2, 4, c)
    g.rect(6, 4, 2, 4, c)
  },
  mouse: (g, c) => {
    g.box(1, 1, 6, 7, c)
    g.vline(4, 1, 3, 'g')
    g.px(4, 0, 'k') // the cord
  },
}

// A 2-row label on an ink item: black, or cyan-magenta-yellow.
function inkLabel(g, x, y, w, c) {
  if (c === 'k') return g.rect(x, y, w, 2, 'k')
  for (let i = 0; i < w; i++) g.rect(x + i, y, 1, 2, ['1', 'I', 'y'][i % 3])
}

export const ICONS = Object.fromEntries(
  ITEMS.map(({ id, icon: [kind, color] }) => [id, paint(8, 8, (g) => ICON_PAINTERS[kind](g, color))]),
)

// ---- Supplier logos (32×20): winks at real Honduran stores, not copies ----------------
const LW = 32
const logo = (draw) => paint(LW, 20, draw)
const centered = (g, text, y, color, bold) => {
  const t = textSprite(text, color, { bold, trim: true })
  g.stamp(t, LW / 2 - Math.floor(t[0].length / 2), y)
}
export const LOGOS = {
  'ofis-dipo': logo((g) => {
    g.box(0, 0, LW, 20, 'r')
    centered(g, 'Ofis', 1, 'w', true)
    centered(g, 'Dipo', 9, 'w', true)
    g.line(4, 18, 27, 17, 'w') // swoosh
  }),
  'precio-listo': logo((g) => {
    g.box(0, 0, LW, 20, 'w')
    centered(g, 'Precio', 2, 'B')
    centered(g, 'Listo', 10, 'r', true)
  }),
  'utiles-de-catrachos': logo((g) => {
    g.box(0, 0, LW, 20, 'c')
    g.rect(1, 7, LW - 2, 6, 'w') // flag stripe
    for (const [x, y] of [[9, 9], [16, 8], [23, 9], [13, 11], [19, 11]]) g.px(x, y, 'b') // five stars
    centered(g, 'UdC', 1, 'B', true)
    g.hline(1, 18, LW - 2, 'B')
  }),
  'abz-escolar': logo((g) => {
    g.box(0, 0, LW, 20, 'w')
    for (const [x, c, l, tc] of [[2, 'r', 'A', 'w'], [11, 'y', 'B', 'k'], [20, 'b', 'Z', 'w']]) {
      g.rect(x, 4, 9, 12, c)
      const t = textSprite(l, tc, { bold: true, trim: true })
      g.stamp(t, x + 2, 6)
    }
  }),
  dispropa: logo((g) => {
    g.box(0, 0, LW, 20, 'v')
    for (let i = 0; i < 3; i++) g.box(3 + i * 2, 11 - i * 3, 10, 5, 'w') // stacked paper
    g.stamp(textSprite('DP', 'w', { bold: true, trim: true }), 17, 6)
  }),
}

// ---- Delivery boxes -----------------------------------------------------------------
// Carried box (held in front of the delivery man) and the stack left by the door.
export const CARRY_BOX = paint(10, 8, (g) => {
  g.box(0, 0, 10, 8, 'l')
  g.hline(1, 1, 8, 'u')
  g.vline(4, 1, 6, 'y')
})
export const BOX_STACK = paint(16, 18, (g) => {
  g.box(0, 6, 16, 12, 'l')
  g.hline(1, 7, 14, 'u')
  g.vline(7, 7, 10, 'y')
  g.box(3, 0, 11, 8, 'l')
  g.hline(4, 1, 9, 'u')
  g.vline(8, 1, 6, 'y')
})
export const BOX_ICON = paint(8, 8, (g) => {
  g.box(0, 1, 8, 7, 'l')
  g.hline(1, 2, 6, 'u')
  g.vline(3, 2, 5, 'y')
})

// Angry mark shown over impatient customers.
export const ANGRY_MARK = paint(7, 7, (g) => {
  for (const [x, y] of [[1, 0], [0, 1], [5, 0], [6, 1], [0, 5], [1, 6], [6, 5], [5, 6]]) g.px(x, y, 'r')
  g.rect(2, 1, 1, 2, 'r')
  g.rect(1, 2, 2, 1, 'r')
  g.rect(4, 1, 1, 2, 'r')
  g.rect(4, 2, 2, 1, 'r')
  g.rect(2, 4, 1, 2, 'r')
  g.rect(1, 4, 2, 1, 'r')
  g.rect(4, 4, 1, 2, 'r')
  g.rect(4, 4, 2, 1, 'r')
})

// ---- Machine status: wear warning, broken sign, técnico's toolbox ---------------------
export const WRENCH_ICON = paint(7, 7, (g) => {
  g.line(1, 5, 4, 2, 'K')
  g.line(2, 5, 5, 2, 'K')
  g.px(0, 6, 'k')
  g.rect(4, 0, 3, 2, 'K')
  g.px(5, 1, '.')
  g.px(6, 2, 'K')
})
export const OUT_OF_ORDER = paint(12, 9, (g) => {
  g.box(0, 0, 12, 9, 'w')
  g.line(3, 2, 8, 6, 'r')
  g.line(8, 2, 3, 6, 'r')
})
export const TOOLBOX = paint(10, 8, (g) => {
  g.box(0, 2, 10, 6, 'r')
  g.hline(1, 4, 8, 'R')
  g.box(3, 0, 4, 3, 'g')
  g.px(4, 1, '.')
  g.px(5, 1, '.')
})

// ---- Jobs: chip icons and the stack of finished work the clerk carries ------------------
export const JOB_ICONS = {
  copy: paint(8, 8, (g) => {
    g.box(1, 0, 6, 8, 'w')
    g.box(0, 1, 6, 7, 'w')
    g.hline(1, 3, 3, 'G')
    g.hline(1, 5, 3, 'G')
  }),
  print: paint(8, 8, (g) => {
    g.box(2, 0, 4, 3, 'w')
    g.box(0, 2, 8, 4, 'G')
    g.box(1, 5, 6, 3, 'w')
  }),
  scan: paint(8, 8, (g) => {
    g.box(0, 3, 8, 5, 'G')
    g.hline(1, 4, 6, 'c')
    g.box(2, 0, 4, 4, 'y') // USB
  }),
  cover: paint(8, 8, (g) => {
    g.box(0, 0, 8, 8, 'R')
    g.vline(1, 1, 6, 'k')
    g.hline(2, 3, 5, 'y')
  }),
  bind: paint(8, 8, (g) => {
    g.box(1, 0, 7, 8, 'w')
    for (let y = 1; y < 8; y += 2) g.px(0, y, 'b')
  }),
  // A game controller.
  consola: paint(8, 8, (g) => {
    g.box(0, 2, 8, 5, 'K')
    g.rect(0, 5, 2, 3, 'K')
    g.rect(6, 5, 2, 3, 'K')
    g.hline(1, 4, 3, 'G') // the cross
    g.vline(2, 3, 3, 'G')
    g.px(5, 3, 'r')
    g.px(6, 4, 'v')
  }),
  ciber: paint(8, 8, (g) => {
    g.box(0, 0, 8, 6, 'K')
    g.rect(1, 1, 6, 4, 'c')
    g.hline(2, 7, 4, 'k')
    g.rect(3, 6, 2, 1, 'k')
  }),
  plot: paint(8, 8, (g) => {
    g.box(0, 2, 8, 4, 'B')
    g.disc(1, 4, 1, 'w')
    g.disc(6, 4, 1, 'w')
  }),
}
// Finished jobs in the clerk's hands: one sheet per job (up to 3).
export const HELD_STACK = [1, 2, 3].map((n) =>
  paint(10, 6 + n, (g) => {
    for (let i = 0; i < n; i++) g.box(i % 2, n - 1 - i, 9, 6, i === n - 1 ? 'w' : 'G')
  }),
)

// A folded lempira bill (cash in the clerk's hand, and on the register's badge).
export const CASH_BILL = paint(8, 5, (g) => {
  g.box(0, 0, 8, 5, 'x', 'V')
  g.px(3, 2, 'V')
  g.px(4, 2, 'V')
})

// The cash the clerk hasn't deposited yet: 1–3 folded bills piled in his hands (more money, more bills).
export const CASH_STACK = [1, 2, 3].map((n) =>
  paint(9, 4 + n, (g) => {
    for (let i = 0; i < n; i++) {
      const x = (i + 1) % 2
      const y = n - 1 - i
      g.box(x, y, 8, 5, 'x', 'V')
      if (i === n - 1) {
        g.px(x + 3, y + 2, 'V')
        g.px(x + 4, y + 2, 'V')
      }
    }
  }),
)

// A sheet with a folded corner: over a machine whose paper is low or out (7×7).
export const PAPER_ICON = paint(7, 7, (g) => {
  g.box(0, 0, 7, 7, 'w')
  g.rect(5, 0, 2, 2, '.')
  g.px(5, 1, 'k')
  g.px(6, 2, 'k')
  g.px(5, 0, 'k')
  g.hline(1, 3, 4, 'G')
  g.hline(1, 5, 4, 'G')
})

// A drop of ink: over a machine whose ink is low or nearly out (7×7).
export const INK_ICON = paint(7, 7, (g) => {
  g.px(3, 0, 'k')
  g.rect(2, 1, 3, 2, 'k')
  g.rect(1, 3, 5, 3, 'k')
  g.rect(2, 6, 3, 1, 'k')
  g.px(2, 3, 'g') // its shine
})
