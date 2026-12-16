// Colors and options for character looks. Each color set fills the roles of the
// key palette (see key.js): skin s/S, hair g/h/j/H, top t/T/U/c, bottom b/B/n, shoes z/Z.

export const SKIN = {
  clara: ['#f1d3b3', '#c9a283'],
  triguena: ['#dcaa7d', '#b07e57'],
  morena: ['#b97a4c', '#8e5733'],
  oscura: ['#80502f', '#5b3520'],
}

export const HAIR_COLOR = {
  negro: ['#4a4040', '#2e2626', '#241d1d', '#1b1616'],
  castanoOscuro: ['#6e4a36', '#4f3426', '#3f2a1f', '#2e1e16'],
  castano: ['#8a6248', '#6a4834', '#553a2c', '#432e27'],
  rojo: ['#df5c54', '#d2302d', '#b02b30', '#6e1d24'],
  rubio: ['#f0d080', '#d9b35a', '#b8923e', '#8a6a2a'],
  canoso: ['#dcdcdc', '#b8b8b8', '#9c9c9c', '#707070'],
}

export const TOP_COLOR = {
  azul: ['#2f6fd1', '#1f4c96', '#163a73', '#f2f2f2'],
  rojo: ['#c43c3c', '#882e2e', '#681c1c', '#f2e6d0'],
  blanco: ['#eeeeee', '#c4c4cc', '#9a9aa6', '#d4d4dc'],
  amarillo: ['#f2c14e', '#c99530', '#9a6f1e', '#fff4d0'],
  verde: ['#5aa04f', '#3e7a37', '#2b5a27', '#e8f2e0'],
  rosado: ['#e98aa6', '#c0607e', '#94435d', '#fde8ee'],
  negro: ['#3a3a44', '#26262e', '#18181e', '#8a8a96'],
  celeste: ['#7cc4e8', '#4f99c2', '#357496', '#f0faff'],
  morado: ['#8a62c4', '#634397', '#47306d', '#efe6fa'],
}

export const BOTTOM_COLOR = {
  jeans: ['#5586b9', '#3f6696', '#2c4a70'],
  jeansOscuro: ['#3f4f78', '#2d3a5a', '#1f2840'],
  negro: ['#4a4a52', '#34343a', '#232328'],
  caqui: ['#c8b48a', '#a8946a', '#7d6c4b'],
  vino: ['#8e3a4a', '#6c2a38', '#4a1c26'],
  gris: ['#9a9aa4', '#787882', '#55555e'],
  azulColegio: ['#34457e', '#25325e', '#1a2343'], // school uniform navy (students only)
}

export const SHOES_COLOR = {
  blanco: ['#f0f0f0', '#a8a8b0'],
  negro: ['#3a3a40', '#202024'],
  rojo: ['#d04a4a', '#8e2e2e'],
  azul: ['#4a74c4', '#2e4c8a'],
}

// Fixed colors, the same for everyone.
const FIXED = { k: '#171717', x: '#282b3566', w: '#f8f8f8', m: '#c55552', y: '#eee29c', l: '#946939', L: '#6b4a26' }

export function lookPalette(look) {
  const [s, S] = SKIN[look.skin]
  const [g, h, j, H] = HAIR_COLOR[look.hairColor]
  const [t, T, U, c] = TOP_COLOR[look.topColor]
  const [b, B, n] = BOTTOM_COLOR[look.bottomColor]
  const [z, Z] = SHOES_COLOR[look.shoesColor]
  return { ...FIXED, s, S, g, h, j, H, t, T, U, c, b, B, n, z, Z }
}

// Which part types fit each body (customers are picked from these).
// Men: short hair, t-shirt or polo, jeans. Women: long hair, ponytail or half-up (semirecogido), blouse/t-shirt/polo, jeans or skirt.
export const STYLES = {
  hombre: { hair: ['corto', 'corto', 'rapado'], top: ['camiseta', 'polo'], bottom: ['jeans'] },
  mujer: { hair: ['cola', 'largo', 'semirecogido'], top: ['blusa', 'blusa', 'camiseta', 'polo'], bottom: ['jeans', 'falda'] },
}

const pick = (list, rand) => list[Math.floor(rand() * list.length)]
const pickKey = (obj, rand) => pick(Object.keys(obj), rand)
const ADULT_BOTTOMS = Object.keys(BOTTOM_COLOR).filter((c) => c !== 'azulColegio')

// Students wear the school uniform: white shirt, navy pants (boys) or navy skirt (girls),
// black shoes. They're drawn a bit shorter (`short`, see buildCharacter).
export const STUDENT_STYLES = {
  hombre: { hair: ['corto', 'rapado'], top: ['camiseta', 'polo'], bottom: ['jeans'] },
  mujer: { hair: ['cola', 'cola', 'largo', 'semirecogido'], top: ['blusa', 'polo'], bottom: ['falda'] },
}

export function studentLook(rand = Math.random, body = rand() < 0.5 ? 'hombre' : 'mujer') {
  const style = STUDENT_STYLES[body]
  return {
    body,
    skin: pickKey(SKIN, rand),
    hair: pick(style.hair, rand),
    hairColor: rand() < 0.75 ? 'negro' : pick(['castanoOscuro', 'castano'], rand),
    top: pick(style.top, rand),
    topColor: 'blanco',
    bottom: pick(style.bottom, rand),
    bottomColor: 'azulColegio',
    shoes: 'tenis',
    shoesColor: 'negro',
    extras: [],
    short: true,
  }
}

// body: 'hombre' | 'mujer' to force one, or leave it random.
export function randomLook(rand = Math.random, body = rand() < 0.5 ? 'hombre' : 'mujer') {
  const style = STYLES[body]
  return {
    body,
    skin: pickKey(SKIN, rand),
    hair: pick(style.hair, rand),
    hairColor: rand() < 0.6 ? 'negro' : pickKey(HAIR_COLOR, rand),
    top: pick(style.top, rand),
    topColor: pickKey(TOP_COLOR, rand),
    bottom: pick(style.bottom, rand),
    bottomColor: pick(ADULT_BOTTOMS, rand),
    shoes: 'tenis',
    shoesColor: pickKey(SHOES_COLOR, rand),
    extras: [],
  }
}
