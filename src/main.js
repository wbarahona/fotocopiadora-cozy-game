import { crumb, setPhase, setGameTime } from './debug/log.js' // first: it catches the console from the start
import './reset.css'
import './base.css'
import { createScreen } from './engine/screen.js'
import { createInput } from './engine/input.js'
import { startLoop } from './engine/loop.js'
import { loadFont } from './engine/text.js'
import { readDevParams } from './devParams.js'
import { loadSave, clearSave } from './save.js'
import { createAudio, setAudio, getAudio } from './audio/audio.js'
import { showError } from './ui/errorScreen.js'

// Any error: stop and show it, ready to copy (instead of a frozen screen).
let scene = null
function context() {
  try {
    const s = scene?.inspect?.()
    return s ? `Día ${s.clock.day}, ${s.clock.hours.toFixed(2)} h, vista ${s.view}, historia día ${s.story?.day ?? '-'}` : ''
  } catch {
    return ''
  }
}
// origin: where it came from ({ source: 'loop' | 'window' | 'promesa' | 'carga', ... }).
const fail = (error, origin = { source: 'loop' }) => showError(error, { context: context(), origin })
window.__onGameError = fail // the page's first safety net (index.html) hands errors over from now on
// Chunks Vite preloads for a dynamic import: a failure is also reported by the import itself.
window.addEventListener('vite:preloadError', (e) => crumb(`vite:preloadError ${e.payload?.message ?? ''}`))
setGameTime(() => {
  const c = scene?.inspect?.()?.clock
  return c && c.day ? `día ${c.day} ${c.hours.toFixed(2)} h` : ''
})
// After reloading itself past the cache (errorScreen.js), tidy the address again.
if (new URLSearchParams(location.search).has('r')) {
  const url = new URL(location.href)
  url.searchParams.delete('r')
  history.replaceState(null, '', url)
}

const screen = createScreen(document.querySelector('#game'))
const input = createInput(screen)
setAudio(createAudio()) // music and sound effects (start after the first tap)
// iPhones only let sound start inside a real tap, and the game reads taps later (in its loop):
// so the sound is unlocked right here, in the touch events themselves.
for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'])
  window.addEventListener(type, () => getAudio()?.unlock(), { capture: true, passive: true })

// Art that contains text (signs) is built when imported, so load the font first.
// Each import is named, so a file that doesn't arrive says which one it was.
async function load(name, get) {
  setPhase(`cargando ${name}`)
  try {
    return await get()
  } catch (error) {
    fail(error, { source: 'carga', module: name })
    throw error // stops here; the error screen (or a reload) takes over
  }
}
await load('fuente', loadFont)
const { createGame } = await load('game.js', () => import('./game.js'))
const { createSplash } = await load('ui/splash.js', () => import('./ui/splash.js'))
const { createPrologueCard } = await load('ui/prologueCard.js', () => import('./ui/prologueCard.js'))
const { clearButtons } = await load('ui/draw.js', () => import('./ui/draw.js'))
const { setClerkGender } = await load('entities/clerk.js', () => import('./entities/clerk.js'))
const { finalName } = await load('shopName.js', () => import('./shopName.js'))

// Two scenes: the title screen and the game. Salir goes back to the title screen.
function showSplash() {
  setPhase('título')
  scene = createSplash(screen, input, {
    onContinue: () => startGame(loadSave()),
    onNew: (setup) => {
      clearSave()
      showPrologue(setup)
    },
  })
}
// A new game: first the Prólogo (why the clerk has the shop), then day one.
function showPrologue(setup) {
  setPhase('prólogo')
  setClerkGender(setup.clerkGender)
  const card = createPrologueCard(screen)
  card.show(finalName(setup.shopName), () => startGame(null, setup))
  scene = {
    update(dt) {
      getAudio()?.music('intro')
      for (const e of input.consumeEvents()) card.pointer(e)
      card.update(dt)
    },
    render() {
      clearButtons()
      card.draw(screen.ctx)
    },
    inspect: () => ({ view: 'prólogo', clock: { day: 0, hours: 0 }, prologue: card }),
  }
}
// setup: what the new game screen chose ({ shopName, clerkGender }).
function startGame(save, setup = {}) {
  setPhase(save ? 'juego (partida guardada)' : 'juego (nueva)')
  scene = createGame(screen, input, { clock: readDevParams(), save, onExit: showSplash, ...setup })
}


showSplash()
startLoop({ update: (dt) => scene.update(dt), render: () => scene.render(), onError: fail })
