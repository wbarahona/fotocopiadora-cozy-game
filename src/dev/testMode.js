// Dev only (`npm run dev`, never in a build): press T for "modo prueba". Walk up to anything
// and its minigame or chore runs, with no customer or job needed. Meanwhile the clock and the
// customers freeze. Tests don't pay, wear machines or use kits, and T again restores what
// they change (see `enter` in game.js). Money (F) and bought or moved machines are kept.
import { MACHINES, MAINTENANCE_TASKS, fitsCopy } from '../data/machines.js'
import { ORIGINALS } from '../data/catalog.js'
import { COVER_COLORS, createCoverGame } from '../minigames/coverJob.js'
import { createCopierGame } from '../minigames/copier.js'
import { createScanGame } from '../minigames/scanJob.js'
import { createBindGame } from '../minigames/bindJob.js'
import { createPrintGame } from '../minigames/printJob.js'
import { createPlotGame } from '../minigames/plotJob.js'
import { createMaintenanceGame } from '../minigames/maintenance.js'
import { createPaperFeed } from '../minigames/paperFeed.js'
import { PAPERS, papersOf } from '../data/paper.js'
import { createInkFeed } from '../minigames/inkFeed.js'
import { INKS, inkKind, inksOf } from '../data/ink.js'
import { createCardPayment } from '../minigames/cardPayment.js'
import { createConsolaAdmin } from '../minigames/consolaAdmin.js'
import { panel, fill, button, buttonRect, contains, drawText, textWidth, BUTTON_H } from '../ui/draw.js'

const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
const pick = (list) => list[Math.floor(Math.random() * list.length)]

// api (game.js): canToggle(), enter() → restore(), play(create, options, onDone?), chore(object), entryOf(object),
// boot(entry, run): runs it, after the boot screen if that PC is slow. testNecio(kind): a made-up necio sits at a free compu. playCiber(): Control Ciber with made-up customers,
// showCopying(entry, want), showPrinting(pages): the machine working by itself afterwards,
// isRegister(object), worn(entry), feeRate, gauges(kind, paper?): { ink, paper } gauges of the first working printer or plotter,
// drainInk(entry): its real ink to 10%.
export function createTestMode(screen, api) {
  let restore = null // set while it's on
  let picker = null // { title, options: [[label, run]] }
  let hits = []

  function copyTests(entry, model) {
    const copy = (want) => () => {
      const doc = pick(Object.keys(ORIGINALS).filter((d) => fitsCopy(model, { ...want, doc: d })))
      const job = { qty: between(2, 4), color: false, twoSided: false, ...want }
      const autoRun = !job.twoSided || model.duplex
      api.play(createCopierGame, { ...job, doc, model, worn: api.worn(entry), autoRun, paper: Object.fromEntries(papersOf(model).map((p) => [p, entry.paper?.[p] ?? 0])), ink: { levels: { ...entry.ink }, colors: inksOf(model), label: INKS[inkKind(model)].label } }, autoRun ? () => api.showCopying(entry, job) : undefined)
    }
    const list = [['Un lado', copy({})], ['Dos lados', copy({ twoSided: true })]]
    if (model.color) list.push(['A color', copy({ color: true })], ['Color, dos lados', copy({ color: true, twoSided: true })])
    return list
  }

  function testsFor(entry) {
    const model = MACHINES[entry.type]
    const scan = ['Escanear', () => api.play(createScanGame, { pages: between(1, 5), model })]
    const list = []
    if (model.kind === 'copier') list.push(...copyTests(entry, model))
    if (model.kind === 'multi') list.push(...copyTests(entry, model), scan)
    if (model.kind === 'scanner') list.push(scan)
    if (model.kind === 'binder') list.push(['Encuadernar', () => api.play(createBindGame, { pages: between(10, 80), model })])
    if (model.kind === 'hardcover') list.push(['Empastar', () => api.play(createCoverGame, { pages: between(60, 150), color: pick(Object.keys(COVER_COLORS)) })])
    if (model.kind === 'pc') {
      const print = (o) => () => api.boot(entry, () => api.play(createPrintGame, { ...o, ...api.gauges(o.device ? 'plotter' : 'printer', o.device ? (o.color ? 'lona' : 'plano') : 'carta') }, o.device ? undefined : () => api.showPrinting(o.pages)))
      list.push(
        ['Control Ciber', () => api.boot(entry, () => api.playCiber())],
        ['Cliente con bulla', () => api.testNecio('bulla')],
        ['Cliente que grita', () => api.testNecio('gritos')],
        ['Cliente cochino', () => api.testNecio('paginas')],
        ['Imprimir', print({ file: 'TRABAJO', pages: between(1, 20), color: false })],
        ['Imprimir a color', print({ file: 'FOTOS', pages: between(1, 6), color: true })],
        ['Al plotter: plano', print({ file: 'PLANOS', pages: 2, color: false, device: 'Plotter', summary: '2 planos' })],
        ['Al plotter: lona', print({ file: 'LONA', pages: 1, color: true, device: 'Plotter', summary: '1 lona' })],
      )
    }
    if (model.kind === 'plotter') {
      // Imprimir, then straight to rolling up the printed sheet.
      const plot = (kind, qty) => () => {
        const gauges = api.gauges('plotter')
        api.play(createPlotGame, { kind, qty, mode: 'load', ...gauges }, () => api.play(createPlotGame, { kind, qty, mode: 'roll', ...gauges }))
      }
      list.push(['Plano', plot('plano', between(1, 2))], ['Lona', plot('lona', 1)])
    }
    if (model.kind === 'consola') list.push(['Console Admin', () => api.play(createConsolaAdmin, { want: { text: '¿Me alquila el ' + model.name + ' media hora, porfa?' }, model: entry.type })])
    // Feeding every paper it takes, on made-up nearly empty trays (no stock used).
    const papers = papersOf(model)
    if (papers.length) {
      list.push(['Cargar papel', () => {
        const levels = Object.fromEntries(papers.map((p) => [p, Math.floor(PAPERS[p].cap * 0.1)]))
        api.play(createPaperFeed, { feeds: papers, levels, model, onLoad: (p) => (levels[p] = PAPERS[p].cap) })
      }])
    }
    // Refilling every ink it takes, on made-up nearly empty gauges (no stock used).
    const inks = inksOf(model)
    if (inks.length) {
      list.push(['Cargar tinta', () => {
        const levels = Object.fromEntries(inks.map((c) => [c, 10]))
        api.play(createInkFeed, { kind: inkKind(model), colors: inks, levels, model, onLoad: (c) => (levels[c] = 100) })
      }], ['Vaciar tinta', () => api.drainInk(entry)])
    }
    const tasks = MAINTENANCE_TASKS[model.kind]
    if (tasks) list.push(['Mantenimiento', () => api.play(createMaintenanceGame, { tasks, name: model.name })])
    return list
  }

  function offer(title, options) {
    if (options.length === 1) options[0][1]()
    else if (options.length) picker = { title, options }
  }

  return {
    get on() {
      return restore !== null
    },
    get picking() {
      return picker !== null
    },
    get hits() {
      return hits
    },
    toggle() {
      if (!api.canToggle()) return
      picker = null
      if (restore) {
        const undo = restore
        restore = null
        undo()
      } else restore = api.enter()
    },
    // The clerk reached something.
    interact(object) {
      if (api.isRegister(object)) {
        const card = ['Cobrar con tarjeta', () => api.play(createCardPayment, { amount: between(5, 400), feeRate: api.feeRate })]
        return offer('Caja', api.recarga ? [card, ['Recarga', api.recarga]] : [card])
      }
      if (api.chore(object)) return
      const entry = api.entryOf(object)
      if (entry) offer(MACHINES[entry.type].name, testsFor(entry))
    },
    // Taps while the picker is open choose a test; anywhere else closes it.
    tap(px, py) {
      const hit = hits.find((h) => contains(h.rect, px, py))
      picker = null
      hit?.run()
    },
    drawTag(ctx, top) {
      const w = textWidth('PRUEBA', { bold: true }) + 8
      fill(ctx, 3, top + 3, w, 12, 'r')
      drawText(ctx, 'PRUEBA', 7, top + 4, 'w', { bold: true })
    },
    drawPicker(ctx) {
      hits = []
      if (!picker) return
      const rows = [...picker.options, ['Cancelar', () => {}]]
      const w = Math.min(screen.width - 4, Math.max(166, textWidth(picker.title, { bold: true }) + 12)), step = BUTTON_H + 4, h = 22 + rows.length * step // wide enough for long names
      const x = Math.floor((screen.width - w) / 2), y = Math.floor((screen.height - h) / 2)
      panel(ctx, x, y, w, h, 'w')
      drawText(ctx, picker.title, x + Math.floor((w - textWidth(picker.title, { bold: true })) / 2), y + 5, 'B', { bold: true })
      rows.forEach(([label, run], i) => {
        const rect = buttonRect(label, x + 6, y + 20 + i * step, w - 12)
        button(ctx, rect, i === rows.length - 1 ? 'g' : 'v')
        hits.push({ rect, run })
      })
    },
  }
}
