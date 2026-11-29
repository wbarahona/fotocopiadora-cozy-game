import './reset.css'
import './base.css'
import { createScreen } from './engine/screen.js'
import { createInput } from './engine/input.js'
import { startLoop } from './engine/loop.js'
import { loadFont } from './engine/text.js'
import { readDevParams } from './devParams.js'

const screen = createScreen(document.querySelector('#game'))
const input = createInput(screen)

// Art that contains text (signs) is built when imported, so load the font first.
await loadFont()
const { createGame } = await import('./game.js')
startLoop(createGame(screen, input, { clock: readDevParams() }))
