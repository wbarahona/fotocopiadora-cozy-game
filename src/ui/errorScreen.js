// When the game hits an error it stops (the loop can't go on), so instead of freezing it shows
// this: what happened, with everything needed to find the cause. "Enviar reporte" sends it to the
// author's Google Form (no account or email needed; no personal data: version, game day and time,
// browser, the error, what happened before it); Copiar is the fallback. Plain HTML over the
// canvas, in the game's font. Shown once; Recargar starts over (the save is kept).
//
// The report's stack points into the minified build (assets/game-XXXX.js:1:184233): paste it into
// `npm run decode-report` to turn it into src/ files and lines (it rebuilds that commit with
// source maps).
//
// A file that didn't load (usually a new version replaced the old one while the page was open)
// first reloads the page by itself, once; only if that fails too is the report shown.
import { logs, noteError, getPhase } from '../debug/log.js'
import { hasSave } from '../save.js'

let shown = false
let reloading = false
const seen = new WeakSet() // the same error can arrive twice (caught, then as unhandled)

// The author's form ("Errores del juego"): its one field, "Reporte", gets the whole report.
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSeRd-OhcmouD7rUrTkqdrgUmxr0mX1FNLFLIxfWkVd9GUY-ZA/formResponse'
const FIELD = 'entry.440088849'

const VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '?'
const COMMIT = typeof __APP_COMMIT__ !== 'undefined' ? __APP_COMMIT__ : '?'
const BASE = import.meta.env.BASE_URL
const ROOT = location.origin + BASE
const RELOAD_KEY = 'fotocopias-reload' // sessionStorage: when and why the page reloaded itself
const RELOAD_AGAIN = 120 // seconds: never reload twice in a row inside this time

// Sends the report. Google doesn't let the page read its answer (no-cors), so this only tells
// whether it went out; returns true unless the network failed.
export async function sendReport(report) {
  try {
    await fetch(FORM, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ [FIELD]: report }) })
    return true
  } catch {
    return false
  }
}

// ---- Load failures -------------------------------------------------------------------------

// What browsers say when a JS file (a chunk) doesn't arrive: Safari, Chrome, Firefox, Vite.
const LOAD_FAILED = /Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module|Unable to preload|Load failed|Failed to load module script|ChunkLoadError/i
export const isLoadFailure = (error, origin = {}) =>
  Boolean(origin.module || origin.resource || LOAD_FAILED.test(String(error?.message ?? error)))

function lastReload() {
  try {
    return JSON.parse(sessionStorage.getItem(RELOAD_KEY) ?? 'null')
  } catch {
    return null
  }
}

// Reloads once, past the browser's cache (a new address), so a stale page picks up the new
// version. main.js removes the extra "r" from the address afterwards. False if it just did.
function reloadOnce(error) {
  const last = lastReload()
  if (last && Date.now() - last.at < RELOAD_AGAIN * 1000) return false
  try {
    sessionStorage.setItem(RELOAD_KEY, JSON.stringify({ at: Date.now(), why: String(error?.message ?? error).slice(0, 200) }))
  } catch {
    return false // no sessionStorage: it could loop, so show the report instead
  }
  const url = new URL(location.href)
  url.searchParams.set('r', Date.now().toString(36))
  location.replace(url)
  return true
}

// ---- The report ----------------------------------------------------------------------------

const short = (text) => String(text).split(ROOT).join('').split(location.origin + '/').join('')

function describe(error, depth = 0) {
  if (error === undefined || error === null) return [`${error}`]
  if (typeof error !== 'object') return [`${typeof error}: ${String(error)}`]
  const lines = [`${error.name ?? error.constructor?.name ?? 'Error'}: ${error.message ?? ''}`]
  const stack = String(error.stack ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith(`${error.name}: `) && l !== `${error.name}: ${error.message}`)
  lines.push(...(stack.length ? stack.map((l) => '  ' + short(l)) : ['  (el navegador no dio stack)']))
  if (error.cause !== undefined && depth < 3) lines.push('  causa:', ...describe(error.cause, depth + 1).map((l) => '  ' + l))
  return lines
}

function originLines(origin) {
  const lines = [`  origen: ${origin.source ?? '?'}`]
  if (origin.module) lines.push(`  módulo: import('${origin.module}')`)
  if (origin.resource) lines.push(`  archivo: ${short(origin.resource)}`)
  if (origin.file) lines.push(`  en: ${short(origin.file)}:${origin.line}:${origin.col}`)
  return lines
}

const withTimeout = (promise, ms = 4000) =>
  Promise.race([promise, new Promise((resolve) => setTimeout(() => resolve('sin respuesta (tiempo)'), ms))])

async function probe(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', cache: 'no-store' })
    return `${res.status}${res.ok ? '' : ' ' + res.statusText}`
  } catch {
    return 'sin respuesta (red)'
  }
}

async function serverVersion() {
  try {
    const res = await fetch(`${BASE}version.json?t=${Date.now()}`, { cache: 'no-store' })
    if (!res.ok) return `no se pudo leer (${res.status})`
    const v = await res.json()
    return `${v.version} (${v.commit})`
  } catch {
    return 'no se pudo leer (red)'
  }
}

// JS files the page asked for, as the browser recorded them (status where the browser tells).
function scripts() {
  const list = performance.getEntriesByType?.('resource') ?? []
  return list
    .filter((e) => /\.js(\?|$)/.test(e.name))
    .map((e) => {
      const status = e.responseStatus || (e.transferSize === 0 && e.decodedBodySize > 0 ? 'caché' : '---')
      const size = e.decodedBodySize ? `${Math.round(e.decodedBodySize / 1024)} KB` : '0 KB'
      return `    ${String(status).padEnd(5)} ${short(e.name).padEnd(34)} ${size.padStart(7)} ${Math.round(e.duration)} ms`
    })
}

// The failing file's address, if the browser said it or recorded it.
function failedUrl(error, origin) {
  if (origin.resource) return origin.resource
  const said = String(error?.message ?? '').match(/https?:\/\/\S+?\.js/)
  if (said) return said[0]
  if (!origin.module) return null
  const base = origin.module.replace(/^.*\//, '').replace(/\.js$/, '')
  const seen = (performance.getEntriesByType?.('resource') ?? []).find((e) => new RegExp(`/${base}-[\\w-]+\\.js`).test(e.name))
  return seen?.name ?? null
}

async function loadLines(error, origin) {
  const lines = []
  const url = failedUrl(error, origin)
  if (url) lines.push(`  reintento de ${short(url)}: ${await withTimeout(probe(url))}`)
  // The page's own entry file: gone from the server means this page is an old version.
  lines.push(`  este build en el servidor: ${await withTimeout(probe(import.meta.url))}`)
  const list = scripts()
  lines.push('  scripts cargados:', ...(list.length ? list : ['    (el navegador no los lista)']))
  return lines
}

function environment() {
  const standalone = matchMedia?.('(display-mode: standalone)').matches || navigator.standalone
  const conn = navigator.connection
  let save = '?'
  try {
    save = hasSave() ? 'sí' : 'no'
  } catch {}
  return [
    `  ${navigator.userAgent}`,
    `  pantalla ${screen.width}×${screen.height} @${devicePixelRatio}x · ventana ${innerWidth}×${innerHeight} · ${standalone ? 'instalado' : 'navegador'}`,
    `  en línea: ${navigator.onLine ? 'sí' : 'no'}${conn?.effectiveType ? ` (${conn.effectiveType})` : ''} · memoria: ${navigator.deviceMemory ?? '?'} GB · partida guardada: ${save}`,
    `  dirección: ${location.pathname}${location.search}`,
  ]
}

async function buildReport(error, { context, origin }, snapshot) {
  const page = `${VERSION} (${COMMIT})`
  const server = await withTimeout(serverVersion())
  const stale = !server.startsWith(VERSION + ' ') && !server.startsWith('no') && !server.startsWith('sin')
  const load = isLoadFailure(error, origin)
  const reloaded = lastReload()
  const lines = [
    `Historia de Fotocopias ${page}`,
    `${new Date().toISOString()} · ${(performance.now() / 1000).toFixed(1)} s desde que cargó`,
    `Fase: ${getPhase()}${context ? ' · ' + context : ''}`,
    '',
    `ERROR ${describe(error)[0]}`,
    ...originLines(origin),
    ...describe(error).slice(1),
    '',
    'VERSIÓN',
    `  página ${page} · servidor ${server}${stale ? '  → VERSIÓN VIEJA' : ''}`,
  ]
  if (reloaded) lines.push(`  ya se recargó sola hace ${Math.round((Date.now() - reloaded.at) / 1000)} s por: ${reloaded.why}`)
  if (load) lines.push('', 'CARGA', ...(await loadLines(error, origin)))
  lines.push('', 'ENTORNO', ...environment())
  const others = snapshot.errors.slice(0, -1)
  if (others.length) {
    lines.push('', `OTROS ERRORES (${others.length})`)
    for (const e of others) lines.push(`  ${e.at}  ${e.source}  ${e.text}`)
  }
  lines.push('', `CONSOLA (${snapshot.console.length})`, ...snapshot.console.map((l) => '  ' + short(l)))
  lines.push('', `EVENTOS (${snapshot.crumbs.length})`, ...snapshot.crumbs.map((l) => '  ' + l))
  return lines.join('\n')
}

// ---- The screen ----------------------------------------------------------------------------

// error: anything thrown. info: { context: the game's day and time, origin: { source: 'loop' |
// 'window' | 'promesa' | 'carga', module, resource, file, line, col } }.
export function showError(error, info = {}) {
  const origin = info.origin ?? {}
  if (reloading) return
  if (error && typeof error === 'object') {
    if (seen.has(error)) return
    seen.add(error)
  }
  noteError({ source: origin.source ?? '?', text: short(describe(error)[0]) })
  const snapshot = logs()
  console.error(error)
  if (shown) return
  if (isLoadFailure(error, origin) && reloadOnce(error)) return void (reloading = true)
  shown = true
  let report = 'Armando el reporte...'

  const box = document.createElement('div')
  box.style.cssText =
    'position:fixed;inset:0;width:100vw;max-width:100vw;overflow:hidden;z-index:99;background:rgba(43,33,51,0.94);color:#fffaf0;font-family:MacsMinecraft,monospace;display:flex;flex-direction:column;gap:1.2rem;padding:2rem 1.6rem;box-sizing:border-box'
  const title = document.createElement('div')
  title.textContent = isLoadFailure(error, origin) ? '¡Ups! El juego no pudo cargar.' : '¡Ups! El juego tuvo un error.'
  title.style.cssText = 'font-size:2.4rem;color:#f4c752;min-width:0;overflow-wrap:anywhere'
  const help = document.createElement('div')
  help.textContent = isLoadFailure(error, origin)
    ? 'Revise su conexión y recargue. Si sigue, envíe este reporte (no lleva datos personales):'
    : 'Envíe este reporte para poder arreglarlo (no lleva datos personales):'
  help.style.cssText = 'font-size:1.6rem;min-width:0;overflow-wrap:anywhere'
  const text = document.createElement('textarea')
  text.readOnly = true
  text.value = report
  text.style.cssText = 'flex:1;min-height:0;min-width:0;width:100%;white-space:pre;overflow:auto;box-sizing:border-box;font-family:MacsMinecraft,monospace;font-size:1.2rem;line-height:1.4;background:#1a1420;color:#fffaf0;border:2px solid #4a3d55;padding:0.8rem;resize:none'
  const row = document.createElement('div')
  row.style.cssText = 'display:flex;gap:1rem;min-width:0'
  const btn = (label, color, onClick) => {
    const b = document.createElement('button')
    b.textContent = label
    b.style.cssText = `flex:1;min-width:0;font-family:MacsMinecraft,monospace;font-size:1.6rem;padding:1rem;color:#fffaf0;background:${color};border:2px solid #2b2133;border-radius:4px`
    b.addEventListener('click', onClick)
    return b
  }
  const copy = btn('Copiar', '#4a3d55', async () => {
    try {
      await navigator.clipboard.writeText(report)
    } catch {
      text.select() // older browsers: select it and copy the old way
      document.execCommand?.('copy')
    }
    copy.textContent = '¡Copiado!'
  })
  const send = btn('Enviar reporte', '#6aa84f', async () => {
    if (send.disabled) return
    send.disabled = true
    send.textContent = 'Enviando...'
    const ok = await sendReport(report)
    send.textContent = ok ? '¡Enviado! Gracias.' : 'Sin conexión: use Copiar'
    if (!ok) send.disabled = false
  })
  send.disabled = true // until the report is ready
  const sendRow = document.createElement('div')
  sendRow.style.cssText = 'display:flex;min-width:0'
  sendRow.append(send)
  row.append(copy, btn('Recargar', '#1f4c96', () => location.reload()))
  box.append(title, help, text, sendRow, row)
  document.body.append(box)

  buildReport(error, { context: info.context, origin }, snapshot)
    .catch((e) => [`Historia de Fotocopias ${VERSION} (${COMMIT})`, ...describe(error), '', '(el reporte falló:', ...describe(e), ')'].join('\n'))
    .then((r) => {
      report = r
      text.value = r
      send.disabled = false
    })
}
