// The story's regulars (PLAN-historia.md). Their names are reserved: no random customer gets one
// (randomName in data/dialogue.js skips any name with one of these words).
// look: a placeholder built from the character layers until the user's art arrives.
export const RESERVED_NAMES = ['Kevin', 'Marta', 'Rigoberto', 'Nando', 'Fernando', 'Brayan', 'Wilfredo', 'Tita', 'Estelita']
export const isReserved = (name) => RESERVED_NAMES.some((r) => name.split(/\s+/).includes(r))

export const CHARACTERS = {
  kevin: {
    name: 'Kevin',
    portrait: 'kevin', // art/portraits (kevinGrad for his graduation)
    student: true,
    look: { body: 'hombre', skin: 'triguena', hair: 'corto', hairColor: 'negro', top: 'camiseta', topColor: 'blanco', bottom: 'jeans', bottomColor: 'azulColegio', shoes: 'tenis', shoesColor: 'negro', extras: [], short: true },
  },
  nando: {
    name: 'Nando',
    portrait: 'nando', // nandoRich once he sells the invento
    // Ragged: a faded green t-shirt, grey pants, worn shoes, grey in his hair.
    look: { body: 'hombre', skin: 'morena', hair: 'corto', hairColor: 'canoso', top: 'camiseta', topColor: 'verde', bottom: 'jeans', bottomColor: 'gris', shoes: 'tenis', shoesColor: 'negro', extras: [] },
  },
  // Coming in later phases: Doña Marta, el Licenciado (Rigoberto), Brayan. Don Wilfredo is kept
  // for a future update.
}
