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
  {
    id: 'marta-fiado',
    trimester: 1,
    day: 7,
    hour: 9.5,
    who: 'donaMarta',
    title: 'La pulpería',
    greeting: '¡Buenos días, mi amor!',
    text: 'Ocupo tres cuadernos cosidos para vender en la pulpería. ¿Me los fía y se los pago el viernes? Usted sabe que yo soy de confianza.',
    choices: [
      { id: 'fiar', label: 'Fiarle', karma: 6, journal: 'Le fió los cuadernos a doña Marta.' },
      { id: 'no', label: 'No fiarle', karma: -4, journal: 'No le fió a doña Marta.' },
    ],
  },
  {
    id: 'lic-identidad',
    trimester: 1,
    day: 10,
    hour: 11,
    who: 'licRigo',
    title: 'Una identidad ajena',
    greeting: 'Buenos días.',
    text: 'Sáqueme dos copias de esta identidad, de los dos lados. El dueño no pudo venir, pero es cliente mío. Le pago el doble, no se preocupe.',
    choices: [
      { id: 'sacar', label: 'Sacarle las copias', karma: -10, flags: { licHelped: 1 }, journal: 'Le copió al Licenciado una identidad ajena.' },
      { id: 'negar', label: 'Sin el dueño, no', karma: 8, journal: 'No le copió la identidad ajena al Licenciado.' },
    ],
  },
  {
    id: 'brayan-barrer',
    trimester: 1,
    day: 14,
    hour: 14.8,
    who: 'brayan',
    title: 'El cipote del trapeador',
    greeting: 'Buenas tardes...',
    // {premio}: what he asks for, by what the shop has (game.js).
    text: 'Este... ¿le puedo barrer y trapear la tienda? Y a cambio me deja {premio}. Es que no tengo pisto.',
    choices: [
      { id: 'si', label: 'Que barra', karma: 8, journal: 'Dejó que Brayan barriera a cambio de {premio}.' },
      { id: 'no', label: 'Hoy no', karma: -3, journal: 'No dejó que Brayan barriera.' },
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
  'marta-fiado': {
    fiar: { clerk: 'Claro, doña Marta. Ahí me paga el viernes.', them: '¡Ay, qué amable! Ya le voy a hablar bien de usted a todo el barrio.' },
    no: { clerk: 'Disculpe, doña Marta, no estoy fiando.', them: { m: 'Ay, qué delicado... bueno, ahí vemos.', f: 'Ay, qué delicada... bueno, ahí vemos.' } },
  },
  'lic-identidad': {
    sacar: { clerk: 'Bueno, licenciado... por esta vez.', them: 'Así me gusta. Usted y yo vamos a hacer buenos negocios.' },
    negar: { clerk: 'Sin el dueño no puedo, licenciado. Disculpe.', them: { m: 'Mire qué correcto nos salió... allá usted.', f: 'Mire qué correcta nos salió... allá usted.' } },
  },
  'brayan-barrer': {
    si: { clerk: 'Va pues, Brayan. Ahí está el trapeador.', them: '¡Gracias! Le va a quedar rechinando.' },
    no: { clerk: 'Hoy no, Brayan. Otro día.', them: 'Ah... va pues.' },
  },
  'nando-dibujos': {
    regalar: { clerk: 'Tranquilo, Nando. Estas van por la casa.', them: 'Usted es la primera persona que me cree. No se le va a olvidar.' },
    cobrar: { clerk: 'Son L10, Nando. Las cinco copias.', them: 'Bueno... aquí tengo unas monedas. Alcanzan justo.' },
    reir: { clerk: '¿Un disparador de qué? ¡Ja, ja, ja!', them: 'Ríase... un día de estos va a ver.' },
  },
}
