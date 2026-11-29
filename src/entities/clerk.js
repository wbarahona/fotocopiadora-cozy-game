import { createCharacter } from './character.js'
import { CLERK } from '../art/clerk.js'

export const createClerk = (start) => createCharacter({ sprites: CLERK, ...start })
