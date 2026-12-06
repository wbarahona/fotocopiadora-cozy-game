// Préstamos (☰ → Préstamos): Banco Atlas' card. Time stops while it's open.
// - No loan: pick the amount (up to what the bank lends: loanLimit) and the days to pay it,
//   Solicitar → "¿Seguro?" → the contract: two pages to scroll down (with a few clauses about
//   how banks treat people), sign with your finger in the box, Firmar → stamped, money in.
// - Owing: what's left, the daily installment, days behind, and "Pagar todo".
import { panel, fill, button, buttonRect, contains, drawText, textWidth } from './draw.js'
import { wrapText } from '../engine/text.js'
import { drawSprite } from '../engine/sprite.js'
import { BANK_LOGO } from '../art/bank.js'
import { LOAN_AMOUNTS, LOAN_TERMS, INTEREST, LATE_FEE, loanTotal, dailyFor } from '../data/loans.js'
import { drawGuide } from '../minigames/guide.js'
import { sfx } from '../audio/audio.js'

const PAGE_W = 172 // the contract's paper
const TEXT_W = 154
const LINE = 10
const SIGN_H = 40
const INK_NEEDED = 50 // pixels of signature before Firmar works
const STAMP_TIME = 1.1

// The contract's clauses. {monto}, {total}, {cuota}, {dias}, {tienda}, {dueno}: filled in.
function clauses(v) {
  return [
    ['PRIMERA. El préstamo.', `EL BANCO presta a EL CLIENTE, ${v.dueno} de la tienda “${v.tienda}”, la cantidad de L${v.monto}, que EL CLIENTE recibe contando los billetes delante del cajero, aunque haya fila.`],
    ['SEGUNDA. Las cuotas.', `EL CLIENTE pagará L${v.total} en ${v.dias} cuotas diarias de L${v.cuota}, al cierre de cada día, aunque llueva, haya paro de buses o se vaya la luz.`],
    ['TERCERA. Intereses.', `La tasa es del ${Math.round(INTEREST * 100)}%. EL BANCO podrá cambiarla cuando quiera, sin avisar, por razones que ni EL BANCO entiende.`],
    ['CUARTA. Mora.', `Si EL CLIENTE no paga la cuota, se le cobrarán L${LATE_FEE} de mora por día, más el cargo por recordarle, más el cargo por el cargo.`],
    ['QUINTA. Comisiones.', 'Por abrir este contrato: L0. Por leerlo: L0. Por llegar hasta aquí leyéndolo: felicidades, nadie lo hace.'],
    ['SEXTA. Atención al cliente.', 'EL CLIENTE puede presentar sus reclamos de lunes a viernes, de 9:00 a 9:05 a. m., en la ventanilla 7, que está cerrada.'],
    ['SÉPTIMA. La fila.', 'EL CLIENTE acepta hacer fila el tiempo que haga falta, aunque haya un solo cajero abierto y doce con el rótulo “Cerrada”.'],
    ['OCTAVA. Seguro.', 'El préstamo incluye un seguro que lo cubre todo, menos lo que pase.'],
    ['NOVENA. Llamadas.', 'EL BANCO podrá llamar para cobrar a cualquier hora: a la casa, a la tienda y a la tía.'],
    ['DÉCIMA. Requisitos.', 'EL CLIENTE presentó constancia de trabajo, copia de la identidad por ambos lados (sacada en su propia fotocopiadora), dos referencias, recibo de la luz y la paciencia de un santo.'],
    ['DÉCIMA PRIMERA. Pago anticipado.', 'EL CLIENTE puede pagar todo antes de tiempo sin ningún castigo. (Esta cláusula se nos coló.)'],
    ['DÉCIMA SEGUNDA. Letra pequeña.', 'Lo que dice la letra pequeña también aplica a la letra grande.'],
  ]
}

// Lays the contract out as lines on two pages: [{ page, y, text, color, bold, center }], the
// signature box and each page's height.
function layout(v) {
  const pages = [[], []]
  const heights = [0, 0]
  let page = 0
  let y = 34 // under the letterhead
  const add = (text, color = 'k', bold = false, center = false) => {
    pages[page].push({ y, text, color, bold, center })
    y += LINE
  }
  add('CONTRATO DE PRÉSTAMO', 'B', true, true)
  add('PERSONAL', 'B', true, true)
  add('No. 0004417-B', 'K', false, true)
  y += 4
  for (const line of wrapText('Entre BANCO ATLAS, S. A., en adelante “EL BANCO”, y quien firma al final, en adelante “EL CLIENTE”, se acuerda lo siguiente:', TEXT_W)) add(line)
  y += 4
  const list = clauses(v)
  list.forEach(([head, body], i) => {
    if (i === 6) {
      // Page two.
      heights[page] = y + 18
      page = 1
      y = 12
    }
    for (const line of wrapText(head, TEXT_W, { bold: true })) add(line, 'B', true)
    for (const line of wrapText(body, TEXT_W)) add(line)
    y += 4
  })
  y += 6
  add('Firma de EL CLIENTE:', 'k', true)
  const sign = { page: 1, y, h: SIGN_H }
  y += SIGN_H + 8
  add('Por EL BANCO:', 'k', true)
  y += 16 // the bank's scribble
  add('Lic. (firma ilegible), gerente', 'K')
  heights[1] = y + 18
  return { pages, heights, sign }
}

export function createLoansCard(screen) {
  let open = null // { mode: 'offer' | 'owing' | 'contract' | 'closed', ... }
  let hits = []
  let time = 0
  let shake = null // { id, t }
  // The contract.
  let c = null // { lay, scroll, max, ink: [[{x,y}]], inkLen, drag, sign, stamped }

  const W = () => screen.width
  const H = () => screen.height
  const view = () => ({ x: 0, y: 20, w: W(), h: H() - 46 }) // where the paper scrolls
  const pageX = () => Math.floor((W() - PAGE_W) / 2)
  const pageTop = (i) => (i === 0 ? 0 : c.lay.heights[0] + 8)
  // The signature box on screen.
  const signRect = () => ({ x: pageX() + 10, y: view().y + 6 + pageTop(1) + c.lay.sign.y - c.scroll, w: PAGE_W - 20, h: SIGN_H })
  const signVisible = () => {
    const r = signRect(), v = view()
    return r.y >= v.y && r.y + r.h <= v.y + v.h
  }
  const buttons = () => {
    const y = H() - 22
    // Three equal buttons with a gap.
    const bw = Math.floor((W() - 12 - 8) / 3)
    const at = (label, i) => ({ ...buttonRect(label, 0, y), x: 6 + i * (bw + 4), w: bw })
    const cancel = at('Cancelar', 0)
    const erase = at('Borrar', 1)
    const sign = at('Firmar', 2)
    return { cancel, erase, sign }
  }

  function startContract() {
    const { amount, days, vars } = open
    const lay = layout({ ...vars, monto: amount, total: loanTotal(amount), cuota: dailyFor(amount, days), dias: days })
    c = { lay, scroll: 0, max: 0, ink: [], inkLen: 0, drag: null, stamped: null }
    c.max = Math.max(0, lay.heights[0] + 8 + lay.heights[1] + 12 - view().h)
    open.mode = 'contract'
  }

  const nope = (id) => {
    shake = { id, t: 0.4 }
    sfx('nope')
  }

  function contractPointer(e) {
    if (c.stamped) return
    if (e.type === 'down') {
      const b = buttons()
      if (contains(b.cancel, e.x, e.y)) {
        sfx('tap')
        c = null
        open.mode = 'offer'
        return
      }
      if (contains(b.erase, e.x, e.y)) {
        sfx('tap')
        c.ink = []
        c.inkLen = 0
        return
      }
      if (contains(b.sign, e.x, e.y)) {
        if (c.inkLen < INK_NEEDED) return nope('sign')
        c.stamped = { t: 0 }
        sfx('punch')
        return
      }
      const s = signRect()
      if (signVisible() && contains(s, e.x, e.y)) {
        c.drag = { signing: true, last: { x: e.x - s.x, y: e.y - s.y } }
        c.ink.push([c.drag.last])
        return
      }
      if (contains(view(), e.x, e.y)) c.drag = { y0: e.y, scroll0: c.scroll }
    } else if (e.type === 'move' && c.drag) {
      if (c.drag.signing) {
        const s = signRect()
        const p = { x: Math.max(1, Math.min(s.w - 2, e.x - s.x)), y: Math.max(1, Math.min(s.h - 2, e.y - s.y)) }
        c.inkLen += Math.hypot(p.x - c.drag.last.x, p.y - c.drag.last.y)
        c.ink[c.ink.length - 1].push(p)
        c.drag.last = p
      } else c.scroll = Math.max(0, Math.min(c.max, c.drag.scroll0 - (e.y - c.drag.y0)))
    } else if (e.type === 'up') c.drag = null
  }

  // A pixel line (the signature's ink).
  function line(ctx, a, b, ox, oy) {
    const n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y), 1)
    for (let i = 0; i <= n; i++) fill(ctx, Math.round(ox + a.x + ((b.x - a.x) * i) / n), Math.round(oy + a.y + ((b.y - a.y) * i) / n), 1, 1, 'B')
  }

  function drawContract(ctx) {
    fill(ctx, 0, 0, W(), H(), 'K')
    const title = 'Lea bien antes de firmar.'
    drawText(ctx, title, Math.floor((W() - textWidth(title)) / 2), 6, 'w')
    const v = view()
    ctx.save()
    ctx.beginPath()
    ctx.rect(v.x, v.y, v.w, v.h)
    ctx.clip()
    const x = pageX()
    for (let i = 0; i < 2; i++) {
      const top = v.y + 6 + pageTop(i) - c.scroll
      const h = c.lay.heights[i]
      fill(ctx, x + 2, top + 2, PAGE_W, h, 'k') // shadow
      fill(ctx, x, top, PAGE_W, h, 'w')
      if (i === 0) {
        // Letterhead: the logo and the bank's name.
        // Letterhead: a red band with the logo, the name and the slogan.
        fill(ctx, x, top, PAGE_W, 27, 'r')
        drawSprite(ctx, BANK_LOGO, x + 6, top + 5)
        drawText(ctx, 'BANCO ATLAS', x + 26, top + 3, 'w', { bold: true })
        drawText(ctx, 'Cobrando desde 1913.', x + 26, top + 13, 'w')
      }
      for (const l of c.lay.pages[i]) {
        const lx = l.center ? x + Math.floor((PAGE_W - textWidth(l.text, { bold: l.bold })) / 2) : x + 9
        drawText(ctx, l.text, lx, top + l.y, l.color, { bold: l.bold })
      }
      const n = `Página ${i + 1} de 2`
      drawText(ctx, n, x + PAGE_W - 9 - textWidth(n), top + h - 13, 'g')
    }
    // The signature box, the ink, the bank's scribble.
    const s = signRect()
    fill(ctx, s.x, s.y, s.w, s.h, '#f4f0e4')
    fill(ctx, s.x + 6, s.y + s.h - 8, s.w - 12, 1, 'g')
    drawText(ctx, 'X', s.x + 4, s.y + s.h - 18, 'g')
    for (const stroke of c.ink) for (let i = 1; i < stroke.length; i++) line(ctx, stroke[i - 1], stroke[i], s.x, s.y)
    const by = s.y + SIGN_H + 8 + LINE + 2
    for (let i = 0; i < 40; i++) fill(ctx, s.x + 8 + i, by + Math.round(Math.sin(i * 0.9) * 3 + Math.sin(i * 0.37) * 2), 1, 1, 'k')
    // Stamped: APROBADO in red over the signature.
    if (c.stamped) {
      const k = Math.min(1, c.stamped.t / 0.15)
      const label = 'APROBADO'
      const w = textWidth(label, { bold: true }) + 10
      const sx = s.x + s.w - w - 8 + Math.round((1 - k) * 6), sy = s.y + 6
      panel(ctx, sx - 1, sy - 1, w + 2, 16, 'r', 'r')
      fill(ctx, sx + 1, sy + 1, w - 2, 12, 'w')
      drawText(ctx, label, sx + 5, sy + 2, 'r', { bold: true })
    }
    ctx.restore()
    // Scroll bar.
    if (c.max > 0) {
      const bh = Math.max(16, Math.round((v.h * v.h) / (v.h + c.max)))
      fill(ctx, W() - 4, v.y + Math.round(((v.h - bh) * c.scroll) / c.max), 2, bh, 'G')
    }
    const b = buttons()
    const dx = shake?.id === 'sign' && shake.t > 0 ? Math.round(Math.sin(shake.t * 60) * 2) : 0
    button(ctx, b.cancel, 'r')
    button(ctx, b.erase, c.ink.length ? 'K' : 'g')
    button(ctx, b.sign, c.inkLen >= INK_NEEDED ? 'v' : 'g', { dx })
    drawGuide(ctx, guide(), time)
  }

  // What to touch (see guide.js): scroll down to the box, sign it, then Firmar.
  function guide() {
    if (!c || c.stamped) return { busy: true }
    if (!signVisible()) {
      const v = view()
      return { touch: [{ x: pageX(), y: v.y + v.h - 60, w: PAGE_W, h: 50 }], arrow: 'up' }
    }
    if (c.inkLen < INK_NEEDED) return { touch: [signRect()] }
    return { touch: [buttons().sign] }
  }

  // ---- The card ------------------------------------------------------------------

  function drawCard(ctx) {
    hits = []
    const w = W() - 12, x = 6
    const o = open
    const rows = o.mode === 'owing' ? 8 : o.mode === 'closed' ? 4 : 15
    const h = 30 + rows * 12 + 26
    const y = Math.max(20, Math.floor((H() - h) / 2))
    panel(ctx, x, y, w, h, 'w')
    fill(ctx, x + 1, y + 1, w - 2, 24, 'r') // the bank's red band
    drawSprite(ctx, BANK_LOGO, x + 6, y + 4)
    drawText(ctx, 'Banco Atlas', x + 26, y + 4, 'w', { bold: true })
    drawText(ctx, 'Préstamos', x + 26, y + 13, 'w')
    let ty = y + 28
    const text = (t, color = 'k', bold = false) => {
      for (const l of wrapText(t, w - 12, { bold })) {
        drawText(ctx, l, x + 6, ty, color, { bold })
        ty += 12
      }
    }
    const sk = (id) => (shake?.id === id && shake.t > 0 ? Math.round(Math.sin(shake.t * 60) * 2) : 0)
    if (o.mode === 'closed') {
      text(o.limit === 0 ? 'Vuelva en unos días: el banco pide que la tienda tenga por lo menos 3 días abierta.' : 'Hoy no le podemos prestar.', 'k')
    } else if (o.mode === 'owing') {
      const l = o.loan
      text(`Préstamo de L${l.amount}`, 'k', true)
      text(`Le falta pagar: L${l.owed}`)
      text(`Cuota diaria: L${l.daily}`)
      text('Se cobra al cerrar cada día.', 'g')
      if (l.late) text(`Atrasado: ${l.late} ${l.late === 1 ? 'día' : 'días'} (mora L${LATE_FEE} por día)`, 'r')
      const pay = buttonRect(`Pagar todo L${l.owed}`, x + 6, y + h - 40, w - 12)
      button(ctx, pay, o.money >= l.owed ? 'v' : 'g', { dx: sk('pay') })
      hits.push({ rect: pay, id: 'pay' })
    } else {
      text(`Le podemos prestar hasta L${o.limit}.`)
      ty += 2
      drawText(ctx, 'Monto', x + 6, ty, 'K', { bold: true })
      ty += 11
      const bw = Math.floor((w - 12 - 8) / 3)
      LOAN_AMOUNTS.forEach((a, i) => {
        const r = buttonRect(`L${a}`, x + 6 + i * (bw + 4), ty, bw)
        r.w = bw
        const can = a <= o.limit
        button(ctx, r, !can ? 'g' : a === o.amount ? 'B' : 'K', { dx: sk(`a${a}`) })
        hits.push({ rect: r, id: 'amount', value: a, can })
      })
      ty += 20
      drawText(ctx, 'Plazo', x + 6, ty, 'K', { bold: true })
      ty += 11
      LOAN_TERMS.forEach((d, i) => {
        const r = buttonRect(`${d} días`, x + 6 + i * (bw + 4), ty, bw)
        r.w = bw
        button(ctx, r, d === o.days ? 'B' : 'K')
        hits.push({ rect: r, id: 'days', value: d })
      })
      ty += 22
      const total = loanTotal(o.amount)
      text(`Interés ${Math.round(INTEREST * 100)}%: L${total - o.amount}`)
      text(`Total a pagar: L${total}`, 'k', true)
      text(`Cuota diaria: L${dailyFor(o.amount, o.days)} por ${o.days} días`)
      text('Se cobra sola al cerrar cada día.', 'g')
      const ask = buttonRect('Solicitar', 0, y + h - 40, 80)
      ask.x = x + w - ask.w - 6
      button(ctx, ask, 'v')
      hits.push({ rect: ask, id: 'ask' })
    }
    const close = buttonRect('Cerrar', x + 6, y + h - 20, w - 12)
    button(ctx, close, 'r')
    hits.push({ rect: close, id: 'close' })
  }

  return {
    get visible() {
      return open !== null
    },
    get hits() {
      return hits
    },
    get contract() {
      return c
    },
    // state: { loan, limit, money, vars: { tienda, dueno } }. ask(amount, days, go): confirm first,
    // go() opens the contract. onSigned(amount, days): the loan is made. onPay(): pay it all off.
    open(state, { ask, onSigned, onPay }) {
      open = { ...state, ask, onSigned, onPay, mode: state.loan ? 'owing' : state.limit ? 'offer' : 'closed', amount: Math.min(state.limit, LOAN_AMOUNTS[1]) || LOAN_AMOUNTS[0], days: LOAN_TERMS[1] }
      if (!LOAN_AMOUNTS.includes(open.amount)) open.amount = LOAN_AMOUNTS[0]
      c = null
      time = 0
    },
    close() {
      open = null
      c = null
    },
    pointer(e) {
      if (!open) return
      if (open.mode === 'contract') return contractPointer(e)
      if (e.type !== 'down') return
      const hit = hits.find((h) => contains(h.rect, e.x, e.y))
      if (!hit) return
      if (hit.id === 'close') {
        sfx('tap')
        return this.close()
      }
      if (hit.id === 'amount') {
        if (!hit.can) return nope(`a${hit.value}`)
        open.amount = hit.value
        sfx('tap')
      }
      if (hit.id === 'days') {
        open.days = hit.value
        sfx('tap')
      }
      if (hit.id === 'ask') {
        sfx('tap')
        open.ask(open.amount, open.days, startContract)
      }
      if (hit.id === 'pay') {
        if (open.money < open.loan.owed) return nope('pay')
        sfx('tap')
        open.onPay()
      }
    },
    update(dt) {
      time += dt
      if (shake) shake.t -= dt
      if (c?.stamped && (c.stamped.t += dt) >= STAMP_TIME) {
        const { amount, days, onSigned } = open
        this.close()
        onSigned(amount, days)
      }
    },
    draw(ctx) {
      if (!open) return
      if (open.mode === 'contract') return drawContract(ctx)
      drawCard(ctx)
    },
    guide,
    inspect: () => ({ mode: open?.mode, contract: c, signRect: c && signRect(), signVisible: c && signVisible(), buttons: c && buttons() }),
  }
}
