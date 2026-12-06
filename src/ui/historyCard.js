// ☰ → Historia: the year and the shop's numbers ("El año") and the chapters lived ("Capítulos").
// Time stops while it's open. The karma is never shown (except in test mode, to try things).
import { panel, fill, button, buttonRect, contains, drawText, textWidth } from './draw.js'
import { wrapText } from '../engine/text.js'
import { sfx } from '../audio/audio.js'
import { CHAPTERS } from '../data/story/chapters.js'
import { CHARACTERS } from '../data/story/characters.js'
import { drawFace } from '../art/portraits/index.js'
import { STORY_DAYS, dateOf, trimesterOf, trimesterName, yearDone } from '../data/story/calendar.js'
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
      line(`Año ${dateOf(STORY_DAYS).year} completado`, 'B', true)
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

  function drawChapters(ctx, x, y, w, d) {
    let lastT = 0
    for (const ch of CHAPTERS) {
      if (ch.trimester !== lastT) {
        lastT = ch.trimester
        drawText(ctx, trimesterName(ch.trimester), x + 6, y, 'K', { bold: true })
        y += 12
      }
      const choice = d.story.done[ch.id]
      const lived = Boolean(choice)
      const top = y
      if (lived) drawFace(ctx, CHARACTERS[ch.who].portrait, x + 7, y + 1) // their face, 32×32
      const tx = lived ? x + 44 : x + 6
      const head = lived ? wrapText(`${CHARACTERS[ch.who].name}: ${ch.title}`, w - 50, { bold: true }) : ['???']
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
        const text = `${ch.choices.find((c) => c.id === choice).journal.replace('{premio}', d.story.flags.brayanPremio ?? 'algo')} (${date.day} de ${date.month})`
        for (const l of wrapText(text, w - 50)) {
          drawText(ctx, l, tx, y, 'k')
          y += 10
        }
        y = Math.max(y, top + 35)
      }
      y += 4
    }
    drawText(ctx, 'Más capítulos próximamente...', x + 6, y, 'g')
    y += 14
    // El Heráldico's front pages seen so far: read them again.
    const seen = PAPERS.filter((p) => (d.story.flags.papers ?? []).includes(p.id))
    if (seen.length) {
      drawText(ctx, 'Portadas de El Heráldico', x + 6, y, 'K', { bold: true })
      y += 12
      for (const p of seen) {
        const date = dateOf(p.day)
        drawText(ctx, `${date.day} de ${date.month}`, x + 6, y + 2, 'k')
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
    return y
  }

  return {
    get visible() {
      return open !== null
    },
    get hits() {
      return hits
    },
    open(data, { onForce = () => {}, onKarma = () => {}, onPaper = () => {} } = {}) {
      open = { tab: 'year', data, onForce, onKarma, onPaper }
    },
    close() {
      open = null
    },
    pointer(e) {
      if (!open || e.type !== 'down') return
      const hit = hits.find((h) => contains(h.rect, e.x, e.y))
      if (!hit) return
      sfx('tap')
      if (hit.id === 'close') return (open = null)
      if (hit.id === 'tab') open.tab = hit.tab
      if (hit.id === 'force') open.onForce(hit.chapter)
      if (hit.id === 'karma') open.onKarma(hit.delta)
      if (hit.id === 'paper') open.onPaper(hit.paper)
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
      const tabs = [['year', 'El año'], ['chapters', 'Capítulos']]
      const tw = Math.floor((w - 12 - 4) / 2)
      tabs.forEach(([id, label], i) => {
        const r = { ...buttonRect(label, x + 6 + i * (tw + 4), y + 18), w: tw }
        button(ctx, r, open.tab === id ? 'B' : 'g')
        hits.push({ rect: r, id: 'tab', tab: id })
      })
      const top = y + 38
      if (open.tab === 'year') drawYear(ctx, x, top, w, d)
      else drawChapters(ctx, x, top, w, d)
      const close = buttonRect('Cerrar', x + 6, y + h - 20, w - 12)
      button(ctx, close, 'r')
      hits.push({ rect: close, id: 'close' })
    },
  }
}
