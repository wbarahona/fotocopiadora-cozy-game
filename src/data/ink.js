// Ink in the machines, like paper (data/paper.js): each machine that prints has a gauge per ink,
// Negro and (if it prints color) Color, in % (entry.ink, saved). A job takes its ink when it
// starts; if a machine hasn't got enough for the whole job, it's refilled first (one item from
// stock per ink: the refill minigame, minigames/inkFeed.js), so it never runs dry halfway.
//
// What each kind takes (2000s): copiers and the big all-in-ones are lasers (tóner); printers
// take cartridges, or bottles if they have a "sistema continuo" (tank: true); the plotter, its
// own big cartridges. yields: units a full gauge lasts (copied sides, printed pages, planos or
// lonas), tuned so ink costs about 10-20% of a job (a bottle about 3%: why the tank printer).
export const INKS = {
  toner: { label: 'Tóner', items: { negro: 'toner-negro', color: 'toner-color' }, yields: { negro: 1000, color: 300 } },
  cartucho: { label: 'Tinta', items: { negro: 'cartucho-negro', color: 'cartucho-color' }, yields: { negro: 200, color: 120 } },
  botella: { label: 'Tinta', items: { negro: 'botella-negra', color: 'botella-color' }, yields: { negro: 800, color: 600 } },
  plotter: { label: 'Tinta', items: { negro: 'plotter-negro', color: 'plotter-color' }, yields: { negro: 40, color: 12 } },
}
export const LOW_INK = 20 // at or under this %: the drop icon shows, and tapping the machine refills it
export const EMPTY_INK = 5 // at or under this %: the drop icon turns red
export const STARTER_INK = 50 // what a bought machine comes with (the starter cartridges)
// How the missing ink is said (the clerk, and why Aceptar is locked).
export const INK_TEXT = {
  'toner-negro': 'tóner negro', 'toner-color': 'tóner de color',
  'cartucho-negro': 'cartuchos negros', 'cartucho-color': 'cartuchos de color',
  'botella-negra': 'botellas de tinta negra', 'botella-color': 'botellas de tinta de color',
  'plotter-negro': 'cartuchos negros de plotter', 'plotter-color': 'cartuchos de color de plotter',
}
export const missingInk = (item) => `No hay ${INK_TEXT[item]}... ¡a surtir!`
export const noInkText = (item) => `No hay ${INK_TEXT[item]}.`

// The kind of ink a machine takes (model from data/machines.js), or null.
export function inkKind(model) {
  if (model.kind === 'copier' || model.kind === 'multi') return 'toner'
  if (model.kind === 'printer') return model.tank ? 'botella' : 'cartucho'
  if (model.kind === 'plotter') return 'plotter'
  return null
}
// Its gauges, in order: Negro, and Color if it prints color (the plotter does: lonas).
export const inksOf = (model) => (!inkKind(model) ? [] : model.color || model.kind === 'plotter' ? ['negro', 'color'] : ['negro'])
export const inkItem = (model, c) => INKS[inkKind(model)].items[c]
export const fullInk = (model) => Object.fromEntries(inksOf(model).map((c) => [c, 100]))
export const starterInk = (model) => Object.fromEntries(inksOf(model).map((c) => [c, STARTER_INK]))

// The ink a request takes from this machine, in % per gauge ({ negro, color }), or null if it
// takes none. Color jobs use Color, and some Negro (the dark parts); B/N only Negro.
export function inkNeed(want, model) {
  const kind = inkKind(model)
  if (!kind) return null
  let units = 0
  let color = false
  if (want.type === 'copia') {
    units = want.qty * (want.twoSided ? 2 : 1)
    color = Boolean(want.color)
  } else if (want.type === 'impresion' || (want.type === 'internet' && want.pages)) {
    units = want.pages
    color = Boolean(want.color)
  } else if (want.type === 'ploteo') {
    units = want.qty
    color = want.kind === 'lona'
  } else return null
  const { yields } = INKS[kind]
  return color ? { negro: (units * 50) / yields.negro, color: (units * 100) / yields.color } : { negro: (units * 100) / yields.negro }
}
// The inks this machine is short of for that need (empty: it has enough).
export const shortOf = (entry, need) => Object.keys(need ?? {}).filter((c) => (entry.ink?.[c] ?? 0) < need[c])
export const isLowInk = (entry, c) => (entry.ink?.[c] ?? 0) <= LOW_INK
