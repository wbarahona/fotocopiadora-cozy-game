// Paper loaded in the machines: what each one takes, how much fits, and what a job uses.
// Game scale: a resma fills a tray (100 sheets); a roll does 15 planos or 8 lonas. Feeding
// takes one resma or roll from the shop's stock (bought in Surtir) and fills that tray up.
import { ORIGINALS } from './catalog.js'

export const PAPERS = {
  carta: { item: 'resma', cap: 100, label: 'Carta', out: 'se acabó el papel carta', missing: 'No hay resmas de papel bond... ¡a surtir!', none: 'No hay papel carta.' },
  oficio: { item: 'resma-oficio', cap: 100, label: 'Oficio', out: 'se acabó el papel oficio', missing: 'No hay resmas tamaño oficio... ¡a surtir!', none: 'No hay papel oficio.' },
  plano: { item: 'rollo-bond', cap: 15, label: 'Bond', roll: true, out: 'se acabó el rollo de papel bond', missing: 'No hay rollos de papel bond... ¡a surtir!', none: 'No hay rollo de papel bond.' },
  lona: { item: 'rollo-lona', cap: 8, label: 'Lona', roll: true, out: 'se acabó el rollo de lona', missing: 'No hay rollos de lona... ¡a surtir!', none: 'No hay rollo de lona.' },
}
export const LOW_PAPER = 0.2 // at or under this part of a tray: the paper icon shows, and it can be fed

// The papers a machine takes (model from data/machines.js): copiers and all-in-ones by their glass.
export function papersOf(model) {
  if (model.kind === 'copier' || model.kind === 'multi') return model.maxSize === 'carta' ? ['carta'] : ['carta', 'oficio']
  if (model.kind === 'printer') return ['carta']
  if (model.kind === 'plotter') return ['plano', 'lona']
  return []
}

// The paper a request uses (half-letter and IDs are copied on carta), and how many sheets.
export function paperFor(want) {
  if (want.type === 'copia') return ORIGINALS[want.doc]?.size === 'oficio' ? 'oficio' : 'carta'
  if (want.type === 'impresion') return 'carta'
  if (want.type === 'ploteo') return want.kind === 'plano' ? 'plano' : 'lona'
  return null
}
export const sheetsFor = (want) => (want.type === 'impresion' ? want.pages : want.qty) // a two-sided copy is one sheet

export const paperLeft = (entry, p) => entry.paper?.[p] ?? 0
export const isLow = (entry, p) => paperLeft(entry, p) <= PAPERS[p].cap * LOW_PAPER
// Full trays (the shop's starting machines, and machines in saves from before paper).
export const fullPaper = (model) => Object.fromEntries(papersOf(model).map((p) => [p, PAPERS[p].cap]))
