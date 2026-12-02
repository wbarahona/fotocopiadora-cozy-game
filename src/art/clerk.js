// The clerk: blue work polo with a name tag, jeans, white sneakers. The player picks a man or a
// woman (Nueva partida or ☰ → Ajustes); she has her hair in a ponytail.
const UNIFORM = {
  skin: 'triguena',
  hairColor: 'negro',
  top: 'polo',
  topColor: 'azul',
  bottom: 'jeans',
  bottomColor: 'jeans',
  shoes: 'tenis',
  shoesColor: 'blanco',
  extras: ['gafete'],
}
export const CLERK_LOOKS = {
  m: { ...UNIFORM, body: 'hombre', hair: 'corto' },
  f: { ...UNIFORM, body: 'mujer', hair: 'cola' },
}
