// The copy shop's name (the player picks it in Nueva partida or ☰ → Ajustes). It's painted on
// the street sign (one line, or two split at a space) and on the wall sign behind the counter
// (one line, wider if needed); the font never shrinks, so the name must fit both.
import { textWidth } from './engine/text.js'

export const DEFAULT_SHOP_NAME = 'Fotocopias'
export const NAME_MAX = 24 // characters
export const STREET_LINE = 54 // px of text per line on the street sign
export const WALL_TEXT = 98 // px of text on the wall sign (it can widen up to the window)

// Letters (with accents and ñ), digits, spaces and some punctuation the font has (no "/" or "…").
const ALLOWED = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .,'&!¡?¿#-]/

// What the player typed, keeping only what the font can draw, without double spaces, cut to NAME_MAX.
export function cleanName(text) {
  return [...text]
    .filter((ch) => ALLOWED.test(ch))
    .join('')
    .replace(/ {2,}/g, ' ')
    .replace(/^ /, '')
    .slice(0, NAME_MAX)
}

// The street sign's lines: one if it fits, else two split at the space that balances them best;
// null if it can't be split to fit.
export function streetLines(name) {
  if (textWidth(name) <= STREET_LINE) return [name]
  let best = null
  for (let i = 0; i < name.length; i++) {
    if (name[i] !== ' ') continue
    const a = name.slice(0, i).trim(), b = name.slice(i + 1).trim()
    const wa = textWidth(a), wb = textWidth(b)
    if (!a || !b || wa > STREET_LINE || wb > STREET_LINE) continue
    if (!best || Math.max(wa, wb) < best.w) best = { lines: [a, b], w: Math.max(wa, wb) }
  }
  return best?.lines ?? null
}

// Why a name can't be used ('' when it's fine).
export function nameProblem(text) {
  const name = text.trim()
  if (!name) return 'Escriba un nombre.'
  if (name.length > NAME_MAX) return `Máximo ${NAME_MAX} letras.`
  if (textWidth(name) > WALL_TEXT) return 'No cabe en el rótulo de adentro.'
  if (!streetLines(name)) return 'No cabe en el rótulo de la calle.'
  return ''
}

// A name as it's kept: trimmed, or the default if it's unusable.
export const finalName = (text) => (nameProblem(text ?? '') ? DEFAULT_SHOP_NAME : text.trim())
