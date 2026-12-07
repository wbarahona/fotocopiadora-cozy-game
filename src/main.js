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
function context() {
  try {
    const s = typeof scene === 'undefined' ? null : scene?.inspect?.()
    return s ? `Día ${s.clock.day}, ${s.clock.hours.toFixed(2)} h, vista ${s.view}, historia día ${s.story?.day ?? '-'}` : 'Pantalla de título'
  } catch {
    return ''
  }
}
const fail = (error) => showError(error, context())
window.__onGameError = fail // the page's first safety net (index.html) hands errors over from now on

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
const { createPrologueCard } = await import('./ui/prologueCard.js')
const { clearButtons } = await import('./ui/draw.js')
const { setClerkGender } = await import('./entities/clerk.js')
const { finalName } = await import('./shopName.js')

// Two scenes: the title screen and the game. Salir goes back to the title screen.
let scene = null
function showSplash() {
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
  scene = createGame(screen, input, { clock: readDevParams(), save, onExit: showSplash, ...setup })
}


showSplash()
startLoop({ update: (dt) => scene.update(dt), render: () => scene.render(), onError: fail })
