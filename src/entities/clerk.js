import { createCharacter } from './character.js'
import { CLERK_LOOK } from '../art/clerk.js'

export const createClerk = (start) => createCharacter({ look: CLERK_LOOK, ...start })
