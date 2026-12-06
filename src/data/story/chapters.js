// The story's chapters (PLAN-historia.md). Each is a visit from a regular on a story day (from that
// day on, at a quiet hour, until it happens), with a decision. Their consequences live in game.js
// (storyChoice): selling, a free or paid copy job, karma, flags for later chapters.
// choices: { id, label (the button), karma, flags?, journal (the line in ☰ → Historia) }.
export const CHAPTERS = [
  {
    id: 'kevin-fiado',
    trimester: 1,
    day: 2,
    hour: 10,
    who: 'kevin',
    title: 'La lista de útiles',
    greeting: 'Buenos días.',
    text: 'Ocupo un cuaderno espiral y dos lápices para mañana... pero solo traigo L25. ¿Me fía los L20 que faltan? El lunes le pago, se lo juro.',
    choices: [
      { id: 'fiar', label: 'Fiarle', karma: 8, flags: { kevinOwes: 20 }, journal: 'Le fió L20 a Kevin.' },
      { id: 'no', label: 'No fiarle', karma: -3, journal: 'No le fió a Kevin.' },
    ],
  },
  {
    id: 'nando-dibujos',
    trimester: 1,
    day: 4,
    hour: 14.5,
    who: 'nando',
    title: 'El Disparador',
    greeting: 'Buenas tardes.',
    text: 'Soy Nando, el de la tienda de campaña del solar. Ocupo cinco copias de mis dibujos: es mi invento, el Disparador de Colisiones en Tubo. Pero... no tengo ni un lempira.',
    choices: [
      { id: 'regalar', label: 'Regalarle las copias', karma: 10, flags: { nandoHelps: 1 }, journal: 'Le regaló las copias a Nando.' },
      { id: 'cobrar', label: 'Cobrarle las copias', karma: 0, journal: 'Le cobró las copias a Nando.' },
      { id: 'reir', label: 'Reírse del invento', karma: -10, journal: 'Se rió del invento de Nando.' },
    ],
  },
]
export const CHAPTER = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]))

// What they say after each choice. {clerk} lines are the clerk's.
export const REACTIONS = {
  'kevin-fiado': {
    fiar: { clerk: 'Va pues, Kevin. Me paga cuando pueda.', them: '¡Gracias! ¡Usted es lo máximo!' },
    no: { clerk: 'Disculpe, Kevin, aquí no fiamos.', them: 'Ah... va pues. Entonces solo los dos lápices.' },
  },
  'nando-dibujos': {
    regalar: { clerk: 'Tranquilo, Nando. Estas van por la casa.', them: 'Usted es la primera persona que me cree. No se le va a olvidar.' },
    cobrar: { clerk: 'Son L10, Nando. Las cinco copias.', them: 'Bueno... aquí tengo unas monedas. Alcanzan justo.' },
    reir: { clerk: '¿Un disparador de qué? ¡Ja, ja, ja!', them: 'Ríase... un día de estos va a ver.' },
  },
}
