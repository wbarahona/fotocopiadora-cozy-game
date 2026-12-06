import { createCharacter } from './character.js'
import { CLERK_LOOKS } from '../art/clerk.js'

// The clerk's gender ('m' | 'f'), picked in Nueva partida or ☰ → Ajustes (there's one clerk).
let gender = 'm'
export const setClerkGender = (g) => (gender = g === 'f' ? 'f' : 'm')
export const clerkGender = () => gender
export const clerkLook = () => CLERK_LOOKS[gender]

export const createClerk = (start, world) => createCharacter({ look: clerkLook(), ...start, world })

// Lines said to or by the clerk can depend on the clerk's gender: a line is either a string, or
// { m: '...', f: '...' }. toClerk(line) picks the one for the clerk we have. Anything else (a
// customer's { u, v } line, resolved later by forCustomer) passes through untouched.
export const toClerk = (line) => (line && typeof line === 'object' && 'm' in line && 'f' in line ? line[gender] : line)
