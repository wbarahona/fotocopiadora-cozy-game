// Feeding paper into a machine (one resma or roll from stock per paper fed).
// Copiers, all-in-ones and printers (drawers): pull the drawer out, tap the resma to unwrap it,
// drag the stack into the tray, slide the paper guide against it, push the drawer back in.
// Plotter (two roll holders): lift the cover, drag the roll onto its holder, pull the paper's
// edge down through the rollers, close the cover.
// feeds: the papers to feed, in order (data/paper.js ids). levels: the machine's loaded paper
// ({ carta: 80, ... }, shown on its gauges). onLoad(p): a resma or roll went in (take it from
// stock, fill the tray). model: the machine (data/machines.js), for which papers it shows.
import { sfx } from '../audio/audio.js'
import { fill, panel, contains, drawText, textWidth } from '../ui/draw.js'
import { drawPaperGauge } from '../ui/paperGauge.js'
import { PAPERS, papersOf } from '../data/paper.js'

const HEIGHT = 300
const OPEN = 70 // how far a drawer comes out
const UNWRAP_TIME = 0.35
const STACK = { w: 84, h: 46 }
const ROLL = { w: 132, h: 14 }
const BAND = { carta: 'r', oficio: 'b' } // the resma wrapper's color

const HINTS = {
  open: 'Saque la bandeja.',
  unwrap: 'Toque la resma para abrirla.',
  place: 'Ponga el papel en la bandeja.',
  guide: 'Ajuste la guía del papel.',
  close: 'Meta la bandeja.',
  cover: 'Levante la tapa.',
  roll: 'Ponga el rollo en su lugar.',
  thread: 'Jale la punta del papel.',
  shut: 'Baje la tapa.',
  done: '¡Listo!',
}

export function createPaperFeed(screen, { feeds, levels, model, onLoad, onDone }) {
  const W = screen.width
  const oy = Math.max(0, Math.floor((screen.height - HEIGHT) / 2))
  const papers = papersOf(model)
  const rolls = PAPERS[feeds[0]].roll

  let i = 0 // which feed
  let step = rolls ? 'cover' : 'open'
  let drag = null
  let time = 0
  let endT = 0
  let unwrapT = 0
  let open = 0 // drawer out (0..1) or cover lifted (0..1)
  let loaded = false // this feed's resma or roll went in
  const p = () => feeds[i]

  // ---- Drawers (copiers, all-in-ones, printers) ----
  const body = { x: 12, y: oy + 24, w: W - 24, h: 52 + papers.length * 40 }
  const drawerAt = (k) => ({ x: 24, y: oy + 64 + k * 40, w: W - 48, h: 30 })
  const drawer = () => drawerAt(papers.indexOf(p()))
  const front = () => ({ ...drawer(), y: drawer().y + Math.round(open * OPEN) })
  const handle = () => {
    const f = front()
    return { x: f.x + 46, y: f.y + 1, w: f.w - 92, h: 12 }
  }
  const tray = () => ({ x: drawer().x + 8, y: drawer().y + 10, ...STACK })
  const stackHome = { x: Math.floor((W - STACK.w) / 2), y: oy + 226 }
  let stack = { ...stackHome }
  const guideHome = () => tray().x + STACK.w + 34
  let guideX = 0
  const guideRect = () => ({ x: guideX, y: tray().y + 8, w: 6, h: STACK.h - 16 })

  // ---- Plotter ----
  const pBody = { x: 10, y: oy + 24, w: W - 20, h: 34 }
  const bay = { x: 18, y: pBody.y + pBody.h, w: W - 36, h: 74 }
  const holderOf = (paper) => ({ x: 30, y: bay.y + (paper === 'plano' ? 14 : 46), ...ROLL })
  const rollers = { x: bay.x, y: bay.y + bay.h + 4, w: bay.w, h: 4 }
  const rollHome = { x: 30, y: oy + 236 }
  let roll = { ...rollHome }
  let edge = 0 // how far the paper's edge is pulled (px below its roll)
  const EDGE_GOAL = () => rollers.y + 10 - (holderOf(p()).y + ROLL.h)
  const edgeTab = () => {
    const h = holderOf(p())
    return { x: h.x + ROLL.w / 2 - 14, y: h.y + ROLL.h - 2 + edge, w: 28, h: 10 }
  }
  const coverHandle = () => ({ x: bay.x + bay.w / 2 - 24, y: bay.y + Math.round(bay.h * (1 - open)) - 8, w: 48, h: 12 })

  function reset() {
    open = 0
    loaded = false
    stack = { ...stackHome }
    roll = { ...rollHome }
    edge = 0
    step = rolls ? 'cover' : 'open'
  }

  function next() {
    sfx('tap')
    if (i + 1 < feeds.length) {
      i++
      return reset()
    }
    step = 'done'
  }

  function pointer(e) {
    if (e.type === 'down') {
      if ((step === 'open' || step === 'close') && contains(handle(), e.x, e.y)) drag = { what: 'drawer', y0: e.y, start: open }
      else if (step === 'unwrap' && !unwrapT && contains({ ...stackHome, ...STACK }, e.x, e.y)) {
        unwrapT = UNWRAP_TIME
        sfx('tap')
      } else if (step === 'place' && contains({ ...stack, ...STACK }, e.x, e.y)) drag = { what: 'stack', ox: e.x - stack.x, oy: e.y - stack.y }
      else if (step === 'guide' && contains({ ...guideRect(), x: guideX - 6, w: 18 }, e.x, e.y)) drag = { what: 'guide', ox: e.x - guideX }
      else if ((step === 'cover' || step === 'shut') && contains(coverHandle(), e.x, e.y)) drag = { what: 'cover', y0: e.y, start: open }
      else if (step === 'roll' && contains({ ...roll, ...ROLL }, e.x, e.y)) drag = { what: 'roll', ox: e.x - roll.x, oy: e.y - roll.y }
      else if (step === 'thread' && contains(edgeTab(), e.x, e.y)) drag = { what: 'edge', y0: e.y, start: edge }
    } else if (e.type === 'move' && drag) {
      if (drag.what === 'drawer') open = Math.min(1, Math.max(0, drag.start + (e.y - drag.y0) / OPEN))
      else if (drag.what === 'cover') open = Math.min(1, Math.max(0, drag.start + (drag.y0 - e.y) / bay.h))
      else if (drag.what === 'stack') stack = { x: e.x - drag.ox, y: e.y - drag.oy }
      else if (drag.what === 'roll') roll = { x: e.x - drag.ox, y: e.y - drag.oy }
      else if (drag.what === 'guide') guideX = Math.min(guideHome(), Math.max(tray().x + STACK.w + 1, e.x - drag.ox))
      else if (drag.what === 'edge') edge = Math.min(EDGE_GOAL(), Math.max(0, drag.start + e.y - drag.y0))
    } else if (e.type === 'up' && drag) {
      const what = drag.what
      drag = null
      if (what === 'drawer') {
        if (step === 'open') {
          open = open > 0.6 ? 1 : 0
          if (open === 1) {
            step = 'unwrap'
            sfx('tap')
          }
        } else {
          open = open < 0.4 ? 0 : 1
          if (open === 0) next()
        }
      } else if (what === 'cover') {
        if (step === 'cover') {
          open = open > 0.6 ? 1 : 0
          if (open === 1) step = 'roll'
        } else {
          open = open < 0.4 ? 0 : 1
          if (open === 0) next()
        }
      } else if (what === 'stack') {
        const t = tray()
        if (contains({ ...t, y: t.y - 10, h: t.h + 20 }, stack.x + STACK.w / 2, stack.y + STACK.h / 2)) {
          stack = { x: t.x, y: t.y }
          loaded = true
          onLoad(p())
          sfx('tap')
          guideX = guideHome()
          step = 'guide'
        } else stack = { ...stackHome }
      } else if (what === 'roll') {
        const h = holderOf(p())
        if (Math.abs(roll.y - h.y) < 14 && Math.abs(roll.x - h.x) < 30) {
          roll = { x: h.x, y: h.y }
          loaded = true
          onLoad(p())
          sfx('tap')
          step = 'thread'
        } else roll = { ...rollHome }
      } else if (what === 'guide') {
        if (guideX <= tray().x + STACK.w + 4) {
          guideX = tray().x + STACK.w + 1
          sfx('tap')
          step = 'close'
        }
      } else if (what === 'edge') {
        if (edge >= EDGE_GOAL() - 4) {
          edge = EDGE_GOAL()
          sfx('tap')
          step = 'shut'
        } else edge = 0
      }
    }
  }

  function update(dt) {
    time += dt
    if (unwrapT && (unwrapT = Math.max(0, unwrapT - dt)) === 0) step = 'place'
    if (step === 'done' && (endT += dt) > 0.4) {
      step = 'finished'
      onDone()
    }
  }

  // ---- Drawing ----------------------------------------------------------------

  function drawStack(ctx, x, y) {
    panel(ctx, x, y, STACK.w, STACK.h, 'w')
    for (let k = 0; k < 3; k++) fill(ctx, x + 2, y + STACK.h - 4 - k * 2, STACK.w - 4, 1, 'G') // sheet edges
  }

  function drawResma(ctx) {
    const { x, y } = stackHome
    if (step === 'unwrap' && !unwrapT) {
      panel(ctx, x, y, STACK.w, STACK.h, 'w')
      fill(ctx, x + 1, y + 16, STACK.w - 2, 14, BAND[p()])
      const label = PAPERS[p()].label
      drawText(ctx, label, x + Math.floor((STACK.w - textWidth(label, { bold: true })) / 2), y + 18, 'w', { bold: true })
      return
    }
    if (step !== 'unwrap' && step !== 'place') return
    // The wrapper's halves flying off to the sides while it opens.
    if (unwrapT) {
      const k = 1 - unwrapT / UNWRAP_TIME
      const off = Math.round(k * 40)
      drawStack(ctx, x, y)
      panel(ctx, x - off, y, STACK.w / 2, STACK.h, 'w')
      fill(ctx, x - off + 1, y + 16, STACK.w / 2 - 2, 14, BAND[p()])
      panel(ctx, x + STACK.w / 2 + off, y, STACK.w / 2, STACK.h, 'w')
      fill(ctx, x + STACK.w / 2 + off + 1, y + 16, STACK.w / 2 - 2, 14, BAND[p()])
    }
  }

  function drawDrawers(ctx) {
    panel(ctx, body.x, body.y, body.w, body.h, 'G')
    fill(ctx, body.x + 1, body.y + 1, body.w - 2, 3, 'w')
    const name = model.name
    drawText(ctx, name, body.x + Math.floor((body.w - textWidth(name)) / 2), body.y + 12, 'K')
    const active = papers.indexOf(p())
    papers.forEach((paper, k) => {
      if (k === active) return
      drawFront(ctx, drawerAt(k), paper)
    })
    // The active drawer, pulled out: the tray inside shows between its slot and its front.
    const d = drawer()
    const out = Math.round(open * OPEN)
    if (out > 0) {
      panel(ctx, d.x + 2, d.y, d.w - 4, out + 4, 'K')
      fill(ctx, d.x + 4, d.y + 2, d.w - 8, out, 'k')
      // What's in the tray rides with the drawer and slides in under the casing: clipped to the opening.
      const shift = out - OPEN
      ctx.save()
      ctx.beginPath()
      ctx.rect(d.x + 2, d.y, d.w - 4, out + 4)
      ctx.clip()
      const t = tray()
      if (step !== 'open' && (loaded || levels[p()] > 0) && drag?.what !== 'stack') drawStack(ctx, t.x, t.y + shift)
      const g = { ...guideRect(), x: loaded ? guideX : guideHome() }
      panel(ctx, g.x, g.y + shift, g.w, g.h, 'b')
      ctx.restore()
    }
    drawFront(ctx, front(), p())
  }

  function drawFront(ctx, f, paper) {
    panel(ctx, f.x, f.y, f.w, f.h, 'g')
    fill(ctx, f.x + 46, f.y + 4, f.w - 92, 4, 'K') // handle
    drawPaperGauge(ctx, f.x + 6, f.y + 15, f.w - 12, paper, levels[paper] ?? 0, 'w')
  }

  function drawPlotter(ctx) {
    panel(ctx, pBody.x, pBody.y, pBody.w, pBody.h, 'K')
    fill(ctx, pBody.x + 1, pBody.y + 1, pBody.w - 2, 3, 'g')
    const half = Math.floor((pBody.w - 24) / 2)
    drawPaperGauge(ctx, pBody.x + 8, pBody.y + 12, half - 4, 'plano', levels.plano ?? 0, 'w')
    drawPaperGauge(ctx, pBody.x + 16 + half, pBody.y + 12, half - 4, 'lona', levels.lona ?? 0, 'w')
    // The bay with the two holders (and their rolls), under the cover.
    panel(ctx, bay.x, bay.y, bay.w, bay.h, 'k')
    for (const paper of ['plano', 'lona']) {
      const h = holderOf(paper)
      fill(ctx, h.x - 6, h.y + 5, ROLL.w + 12, 4, 'g')
      drawText(ctx, PAPERS[paper].label, bay.x + 4, h.y - 12 + 2, 'G')
      const here = paper === p() ? loaded || (levels[paper] ?? 0) > 0 && step !== 'roll' : (levels[paper] ?? 0) > 0
      if (here && !(paper === p() && drag?.what === 'roll')) drawRoll(ctx, h.x, h.y, paper)
    }
    // The paper pulled from the active roll toward the rollers.
    if (edge > 0 || step === 'thread' || step === 'shut' || step === 'done') {
      const h = holderOf(p())
      fill(ctx, h.x + 8, h.y + ROLL.h - 2, ROLL.w - 16, edge + 2, p() === 'lona' ? 'G' : 'w')
      const t = edgeTab()
      panel(ctx, t.x, t.y, t.w, t.h, p() === 'lona' ? 'G' : 'w')
    }
    panel(ctx, rollers.x, rollers.y, rollers.w, rollers.h, 'g')
    // The cover (lifted: shorter).
    const ch = Math.round(bay.h * (1 - open))
    if (ch > 0) {
      panel(ctx, bay.x - 2, bay.y, bay.w + 4, ch, 'g')
      fill(ctx, bay.x - 1, bay.y + 1, bay.w + 2, 2, 'G')
    }
    const hd = coverHandle()
    panel(ctx, hd.x, hd.y + 4, hd.w, 6, 'K')
    if (step === 'roll' || (drag?.what === 'roll')) drawRoll(ctx, roll.x, roll.y, p())
  }

  function drawRoll(ctx, x, y, paper) {
    panel(ctx, x, y, ROLL.w, ROLL.h, paper === 'lona' ? 'G' : 'w')
    fill(ctx, x + 2, y + 3, ROLL.w - 4, 2, paper === 'lona' ? 'g' : 'G')
    fill(ctx, x + ROLL.w - 6, y + 4, 3, 6, 'K') // the core's end
  }

  function draw(ctx) {
    fill(ctx, 0, 0, W, screen.height, 'k')
    const hint = HINTS[step] ?? ''
    drawText(ctx, hint, Math.floor((W - textWidth(hint)) / 2), oy + 6, 'w')
    if (rolls) drawPlotter(ctx)
    else {
      drawDrawers(ctx)
      drawResma(ctx)
      if (drag?.what === 'stack') drawStack(ctx, stack.x, stack.y)
      else if (step === 'place' && !unwrapT) drawStack(ctx, stack.x, stack.y)
    }
  }

  // What to touch now and where it goes (see guide.js).
  function guide() {
    const dragging = drag !== null
    if (unwrapT || step === 'done' || step === 'finished') return { busy: true }
    if (step === 'open' || step === 'close') {
      const hd = handle()
      const opening = step === 'open'
      const goalY = drawer().y + 1 + (opening ? OPEN : 0)
      return { touch: [hd], goal: [{ ...hd, y: goalY }], dragging, over: opening ? open > 0.6 : open < 0.4, arrow: opening ? 'down' : 'up' }
    }
    if (step === 'unwrap') return { touch: [{ ...stackHome, ...STACK }] }
    if (step === 'place') {
      const t = tray()
      return { touch: [{ ...stack, ...STACK }], goal: [t], dragging, over: contains({ ...t, y: t.y - 10, h: t.h + 20 }, stack.x + STACK.w / 2, stack.y + STACK.h / 2) }
    }
    if (step === 'guide') {
      const g = guideRect()
      return { touch: [g], goal: [{ ...g, x: tray().x + STACK.w + 1 }], dragging, over: guideX <= tray().x + STACK.w + 4, arrow: 'left' }
    }
    if (step === 'cover' || step === 'shut') {
      const hd = coverHandle()
      const lifting = step === 'cover'
      return { touch: [hd], goal: [{ ...hd, y: bay.y + (lifting ? 0 : bay.h) - 8 }], dragging, over: lifting ? open > 0.6 : open < 0.4, arrow: lifting ? 'up' : 'down' }
    }
    if (step === 'roll') {
      const h = holderOf(p())
      return { touch: [{ ...roll, ...ROLL }], goal: [h], dragging, over: Math.abs(roll.y - h.y) < 14 && Math.abs(roll.x - h.x) < 30 }
    }
    if (step === 'thread') {
      const t = edgeTab()
      return { touch: [t], goal: [{ ...t, y: holderOf(p()).y + ROLL.h - 2 + EDGE_GOAL() }], dragging, over: edge >= EDGE_GOAL() - 4, arrow: 'down' }
    }
    return { busy: true }
  }

  return { pointer, update, draw, guide, inspect: () => ({ step, feed: p(), handle: handle(), tray: tray(), stack, stackHome, guide: guideRect(), coverHandle: coverHandle(), roll, holder: holderOf(p()), edgeTab: edgeTab(), open }) }
}
