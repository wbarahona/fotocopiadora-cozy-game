import { createCharacter } from './character.js'
import { CLERK_LOOK } from '../art/clerk.js'

export const createClerk = (start, world, look = CLERK_LOOK) => createCharacter({ look, ...start, world })

// Lines said *to* the clerk can depend on the clerk's gender (ready for choosing one later):
// a line is either a string, or { m: '...', f: '...' }. toClerk(line, look) picks the right one.
export const clerkGender = (look = CLERK_LOOK) => (look.body === 'mujer' ? 'f' : 'm')
export const toClerk = (line, look = CLERK_LOOK) => (typeof line === 'string' ? line : line[clerkGender(look)])
