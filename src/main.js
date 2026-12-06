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

const screen = createScreen(document.querySelector('#game'))
const input = createInput(screen)
setAudio(createAudio()) // music and sound effects (start after the first tap)
// iPhones only let sound start inside a real tap, and the game reads taps later (in its loop):
// so the sound is unlocked right here, in the touch events themselves.
for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'])
  window.addEventListener(type, () => getAudio()?.unlock(), { capture: true, passive: true })

// Art that contains text (signs) is built when imported, so load the font first.
await loadFont()
const { createGame } = await import('./game.js')
const { createSplash } = await import('./ui/splash.js')

// Two scenes: the title screen and the game. Salir goes back to the title screen.
let scene = null
function showSplash() {
  scene = createSplash(screen, input, {
    onContinue: () => startGame(loadSave()),
    onNew: (setup) => {
      clearSave()
      startGame(null, setup)
    },
  })
}
// setup: what the new game screen chose ({ shopName }).
function startGame(save, setup = {}) {
  scene = createGame(screen, input, { clock: readDevParams(), save, onExit: showSplash, ...setup })
}

// Any error: stop and show it, ready to copy (instead of a frozen screen).
function context() {
  try {
    const s = scene?.inspect?.()
    return s ? `Día ${s.clock.day}, ${s.clock.hours.toFixed(2)} h, vista ${s.view}, historia día ${s.story?.day ?? '-'}` : 'Pantalla de título'
  } catch {
    return ''
  }
}
const fail = (error) => showError(error, context())
window.addEventListener('error', (e) => fail(e.error ?? e.message))
window.addEventListener('unhandledrejection', (e) => fail(e.reason))

showSplash()
startLoop({ update: (dt) => scene.update(dt), render: () => scene.render(), onError: fail })
