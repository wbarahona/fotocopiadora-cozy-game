// ☰ → Historia: the year and the shop's numbers ("El año"), the chapters lived ("Capítulos") and
// tía Lidia's letters ("Cartas").
// Time stops while it's open. The karma is never shown (except in test mode, to try things).
import { LETTERS } from '../data/story/letters.js'
import { panel, fill, button, buttonRect, contains, drawText, textWidth } from './draw.js'
import { wrapText } from '../engine/text.js'
import { sfx } from '../audio/audio.js'
import { CHAPTERS } from '../data/story/chapters.js'
import { CHARACTERS } from '../data/story/characters.js'
import { drawFace } from '../art/portraits/index.js'
import { STORY_DAYS, YEAR, dateOf, trimesterOf, trimesterName, yearDone } from '../data/story/calendar.js'
import { PAPERS } from '../data/story/events.js'

const JOB_NAMES = { compra: 'Ventas', copia: 'Copias', impresion: 'Impresiones', escaneo: 'Escaneos', encuadernado: 'Encuadernados', empastado: 'Empastados', ploteo: 'Ploteos', internet: 'Ciber', consola: 'Consolas', recarga: 'Recargas' }

export function createHistoryCard(screen) {
  let open = null // { tab, data: () => ({ story, stats, today, testing, karma }), onForce, onKarma }
  let hits = []

  const W = () => screen.width

  function drawYear(ctx, x, y, w, d) {
    const line = (text, color = 'k', bold = false, dy = 12) => {
      for (const l of wrapText(text, w - 12, { bold })) {
        drawText(ctx, l, x + 6, y, color, { bold })
        y += dy
      }
    }
    const day = d.story.day
    if (yearDone(day)) {
      line(`Año ${YEAR} completado`, 'B', true)
      line(`Día ${day - STORY_DAYS} después del año`, 'K')
    } else {
      const date = dateOf(day)
      line(`Día ${day} de ${STORY_DAYS}`, 'B', true)
      line(`${trimesterName(trimesterOf(day))} · ${date.month} de ${date.year}`, 'K')
    }
    // The year's bar.
    const bw = w - 12, k = Math.min(1, (day - 1) / STORY_DAYS)
    fill(ctx, x + 6, y + 1, bw, 6, 'G')
    fill(ctx, x + 6, y + 1, Math.round(bw * k), 6, 'v')
    for (let t = 1; t < 4; t++) fill(ctx, x + 6 + Math.round((bw * t) / 4), y, 1, 8, 'K') // the trimesters
    y += 14
    line('Hoy', 'K', true)
    line(`Clientes atendidos: ${d.today.customers}`)
    line(`Ganancia hasta ahora: L${d.today.earned}`)
    y += 2
    line('Desde que abrió', 'K', true)
    line(`Clientes atendidos: ${d.stats.customers}`)
    line(`Ganancia total: L${d.stats.earned}`)
    if (d.stats.best) line(`Mejor día: el ${d.stats.best.day}, con L${d.stats.best.amount}`)
    const jobs = Object.entries(d.stats.jobs ?? {}).filter(([k]) => JOB_NAMES[k]).sort((a, b) => b[1] - a[1])
    for (const [k, n] of jobs.slice(0, 5)) line(`${JOB_NAMES[k]}: ${n}`, 'g')
    return y
  }

  // One trimester per page (open.page), with arrows; lived chapters with their face and the line
  // they left; the ones to come as "???"; chapters skipped by your decisions don't show. Then
  // that trimester's front pages.
  function drawChapters(ctx, x, y, w, d) {
    const page = open.page
    const prev = buttonRect('<', x + 6, y - 2, 18)
    const next = buttonRect('>', 0, y - 2, 18)
    next.x = x + w - next.w - 6
    if (page > 1) button(ctx, prev, 'K'), hits.push({ rect: prev, id: 'page', delta: -1 })
    if (page < 4) button(ctx, next, 'K'), hits.push({ rect: next, id: 'page', delta: 1 })
    const title = trimesterName(page)
    drawText(ctx, title, x + Math.floor((w - textWidth(title, { bold: true })) / 2), y, 'K', { bold: true })
    y += 16
    // The list scrolls (drag it) inside its area, above Cerrar.
    const area = { x, y: y - 2, w, h: screen.height - 6 - 22 - (y - 2) }
    open.area = area
    ctx.save()
    ctx.beginPath()
    ctx.rect(area.x, area.y, area.w, area.h)
    ctx.clip()
    const startHits = hits.length
    const y0 = y
    y -= open.scroll
    // The first page starts with the Prólogo: how the clerk got the shop (watch it again).
    if (page === 1) {
      drawText(ctx, 'Prólogo', x + 6, y + 2, 'B', { bold: true })
      const b = buttonRect('Ver', 0, y, 0, 4, false)
      b.x = x + w - b.w - 6
      button(ctx, b, 'K')
      hits.push({ rect: b, id: 'prologue' })
      drawText(ctx, 'La carta de tía Lidia (enero)', x + 6, y + 13, 'k')
      y += 28
    }
    for (const ch of CHAPTERS.filter((c) => c.trimester === page && d.story.done[c.id] !== 'skip')) {
      const choice = d.story.done[ch.id]
      const lived = Boolean(choice)
      const top = y
      const who = CHARACTERS[ch.who]
      if (lived && who.portrait) drawFace(ctx, who.portrait, x + 7, y + 1) // their face, 32×32
      const tx = lived ? x + 44 : x + 6
      const head = lived ? wrapText(`${who.name}: ${ch.title}`, w - 50, { bold: true }) : ['???']
      head.forEach((l, i) => drawText(ctx, l, tx, y + i * 10, lived ? 'B' : 'g', { bold: lived }))
      y += (head.length - 1) * 10
      if (d.testing) {
        // Test mode: bring this chapter's regular next.
        const b = buttonRect('Traer', 0, y - 2, 0, 3, false)
        b.x = x + w - b.w - 6
        button(ctx, b, 'K')
        hits.push({ rect: b, id: 'force', chapter: ch.id })
      }
      y += 11
      if (lived) {
        const date = dateOf(ch.day)
        const line = d.story.journal[ch.id] ?? ch.choices?.find?.((c) => c.id === choice)?.journal ?? ''
        const text = `${line.replace('{premio}', d.story.flags.brayanPremio ?? 'algo')} (${date.day} de ${date.month})`
        for (const l of wrapText(text, w - 50)) {
          drawText(ctx, l, tx, y, 'k')
          y += 10
        }
        y = Math.max(y, top + 35)
      }
      y += 4
    }
    // This trimester's front pages (and the year's last one, on the fourth page).
    const seen = d.story.flags.papers ?? []
    const papers = [...PAPERS.filter((p) => Math.ceil(p.day / 20) === page && seen.includes(p.id)), ...(page === 4 && seen.includes('final') ? [{ id: 'final', day: STORY_DAYS + 1 }] : [])]
    if (papers.length) {
      y += 2
      drawText(ctx, 'El Heráldico', x + 6, y, 'K', { bold: true })
      y += 12
      for (const p of papers) {
        const date = dateOf(Math.min(p.day, STORY_DAYS))
        drawText(ctx, p.id === 'final' ? 'Fin de año' : `${date.day} de ${date.month}`, x + 6, y + 2, 'k')
        const b = buttonRect('Leer', 0, y, 0, 4, false)
        b.x = x + w - b.w - 6
        button(ctx, b, 'K')
        hits.push({ rect: b, id: 'paper', paper: p.id })
        y += 16
      }
    }
    if (d.testing) {
      drawText(ctx, `Prueba: karma ${d.karma}`, x + 6, y + 2, 'r', { bold: true })
      const minus = buttonRect('-25', 0, y, 26)
      const plus = buttonRect('+25', 0, y, 26)
      plus.x = x + w - plus.w - 6
      minus.x = plus.x - minus.w - 4
      button(ctx, minus, 'r')
      button(ctx, plus, 'v')
      hits.push({ rect: minus, id: 'karma', delta: -25 }, { rect: plus, id: 'karma', delta: 25 })
      y += 18
    }
    ctx.restore()
    // How far it can scroll; buttons scrolled out of the area can't be tapped.
    open.maxScroll = Math.max(0, y + open.scroll - y0 - area.h + 4)
    for (const h of hits.slice(startHits)) h.inArea = true
    if (open.maxScroll) {
      const bh = Math.max(12, Math.round((area.h * area.h) / (area.h + open.maxScroll)))
      fill(ctx, x + w - 3, area.y + Math.round(((area.h - bh) * open.scroll) / open.maxScroll), 2, bh, 'G')
    }
    return y
  }

  // Tía Lidia's letters, all four: the ones received with her face, the date and Leer; the rest
  // as "???" with when one is expected. Test mode: Traer brings the cartero with any of them.
  function drawLetters(ctx, x, y, w, d) {
    const got = d.story.flags.letters ?? {}
    for (const l of LETTERS) {
      const has = l.id in got
      const date = l.day > STORY_DAYS ? 'Al terminar el año' : `${dateOf(l.day).day} de ${dateOf(l.day).month}`
      if (has) drawFace(ctx, 'donaLidia', x + 7, y + 1)
      const tx = has ? x + 44 : x + 6
      drawText(ctx, has ? l.title : '???', tx, y + 2, has ? 'B' : 'g', { bold: has })
      drawText(ctx, has ? date : `Llega: ${date.toLowerCase()}`, tx, y + 14, has ? 'k' : 'g')
      const b = buttonRect(has ? 'Leer' : 'Traer', 0, y + 23, 0, 4, false) // below the date
      b.x = x + w - b.w - 6
      if (has) button(ctx, b, 'K'), hits.push({ rect: b, id: 'letter', letter: l.id })
      if (d.testing) {
        const t = has ? { ...buttonRect('Traer', 0, y + 23, 0, 4, false) } : b
        if (has) t.x = b.x - t.w - 3
        button(ctx, t, 'r')
        hits.push({ rect: t, id: 'forceLetter', letter: l.id })
      }
      y += 40
    }
    return y
  }

  return {
    get visible() {
      return open !== null
    },
    get hits() {
      return hits
    },
    open(data, { onForce = () => {}, onKarma = () => {}, onPaper = () => {}, onPrologue = () => {}, onLetter = () => {}, onForceLetter = () => {} } = {}) {
      const day = data().story.day
      open = { tab: 'year', page: Math.min(4, Math.max(1, Math.ceil(Math.min(day, STORY_DAYS) / 20))), scroll: 0, maxScroll: 0, drag: null, data, onForce, onKarma, onPaper, onPrologue, onLetter, onForceLetter }
    },
    close() {
      open = null
    },
    pointer(e) {
      if (!open) return
      // Dragging the chapters' list scrolls it; a tap (no drag) presses what's under it.
      const inArea = open.tab === 'chapters' && open.area && contains(open.area, e.x, e.y)
      if (e.type === 'down' && inArea) return (open.drag = { y: e.y, scroll: open.scroll, moved: false, x: e.x })
      if (e.type === 'move' && open.drag) {
        if (Math.abs(e.y - open.drag.y) > 3) open.drag.moved = true
        open.scroll = Math.max(0, Math.min(open.maxScroll, open.drag.scroll - (e.y - open.drag.y)))
        return
      }
      if (e.type === 'up' && open.drag) {
        const { moved, x, y } = open.drag
        open.drag = null
        if (moved) return
        e = { type: 'down', x, y }
      }
      if (e.type !== 'down') return
      const hit = hits.find((h) => contains(h.rect, e.x, e.y) && (!h.inArea || inArea || contains(open.area, e.x, e.y)))
      if (!hit) return
      sfx('tap')
      if (hit.id === 'close') return (open = null)
      if (hit.id === 'tab') (open.tab = hit.tab), (open.scroll = 0)
      if (hit.id === 'force') open.onForce(hit.chapter)
      if (hit.id === 'karma') open.onKarma(hit.delta)
      if (hit.id === 'paper') open.onPaper(hit.paper)
      if (hit.id === 'prologue') open.onPrologue()
      if (hit.id === 'letter') open.onLetter(hit.letter)
      if (hit.id === 'forceLetter') open.onForceLetter(hit.letter)
      if (hit.id === 'page') (open.page = Math.min(4, Math.max(1, open.page + hit.delta))), (open.scroll = 0)
    },
    draw(ctx) {
      if (!open) return
      hits = []
      const d = open.data()
      const x = 6, w = W() - 12, y = 20
      const h = screen.height - y - 6
      panel(ctx, x, y, w, h, 'w')
      drawText(ctx, 'Historia', x + 6, y + 5, 'B', { bold: true })
      // Tabs.
      const tabs = [['year', 'El año'], ['chapters', 'Capítulos'], ['letters', 'Cartas']]
      const tw = Math.floor((w - 12 - 4 * (tabs.length - 1)) / tabs.length)
      tabs.forEach(([id, label], i) => {
        const r = { ...buttonRect(label, x + 6 + i * (tw + 4), y + 18, 0, 6, false), w: tw } // regular weight: three fit
        button(ctx, r, open.tab === id ? 'B' : 'g')
        hits.push({ rect: r, id: 'tab', tab: id })
      })
      const top = y + 38
      if (open.tab === 'year') drawYear(ctx, x, top, w, d)
      else if (open.tab === 'letters') drawLetters(ctx, x, top, w, d)
      else drawChapters(ctx, x, top, w, d)
      const close = buttonRect('Cerrar', x + 6, y + h - 20, w - 12)
      button(ctx, close, 'r')
      hits.push({ rect: close, id: 'close' })
    },
  }
}
