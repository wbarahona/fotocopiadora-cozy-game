// What happened just before an error, for the error report (src/ui/errorScreen.js): breadcrumbs
// (the last game events), the console's warnings and errors, every error seen, and the phase the
// page is in. Imported first by main.js so it catches everything; no dependencies.
const MAX_CRUMBS = 25
const MAX_CONSOLE = 15
const MAX_ERRORS = 10

const crumbs = []
const consoleLines = []
const errors = []
let phase = 'cargando'
let gameTime = () => '' // set by main.js: the game's clock as text, for each line

const since = () => `${(performance.now() / 1000).toFixed(1)} s`
const stamp = () => {
  let t = ''
  try {
    t = gameTime()
  } catch {}
  return t ? `${since()} · ${t}` : since()
}
const push = (list, max, item) => {
  list.push(item)
  if (list.length > max) list.shift()
}

// A game event worth knowing if it breaks later ("abre Copiadora", "entra Doña Rosa: copia").
export function crumb(text) {
  push(crumbs, MAX_CRUMBS, `${stamp()}  ${text}`)
}

// Logs a crumb only when a watched value changes (the view, which card is open...).
const watched = new Map()
export function watch(key, value) {
  if (watched.get(key) === value) return
  const first = !watched.has(key)
  watched.set(key, value)
  if (!first || value) crumb(`${key}: ${value || '—'}`)
}

// Where the page is: "cargando: game.js", "título", "prólogo", "juego".
export function setPhase(p) {
  if (p !== phase) crumb(`fase: ${p}`)
  phase = p
}
export const getPhase = () => phase
export function setGameTime(fn) {
  gameTime = fn
}

// Every error seen (the report shows the first one in full and lists the rest).
export function noteError(info) {
  push(errors, MAX_ERRORS, { ...info, at: stamp() })
}

export const logs = () => ({ crumbs: [...crumbs], console: [...consoleLines], errors: [...errors] })

// The console's warnings and errors go into the report too (still printed as usual).
function show(value) {
  if (value instanceof Error) return `${value.name}: ${value.message}`
  if (typeof value === 'object' && value !== null) {
    try {
      return JSON.stringify(value).slice(0, 200)
    } catch {
      return String(value)
    }
  }
  return String(value)
}
for (const level of ['warn', 'error']) {
  const original = console[level].bind(console)
  console[level] = (...args) => {
    push(consoleLines, MAX_CONSOLE, `${stamp()}  ${level}  ${args.map(show).join(' ').slice(0, 300)}`)
    original(...args)
  }
}
