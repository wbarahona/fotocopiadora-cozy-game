// The story's chapters (PLAN-historia.md). Each is a visit from a regular on a story day (from that
// day on, at a quiet hour, until it happens), with a decision. Their consequences live in game.js
// (storyChoice): selling, a free or paid copy job, karma, flags for later chapters.
// choices: { id, label (the button), karma, flags?, journal (the line in ☰ → Historia), cost? (the
// shop pays it; only offered if it can) }. text and choices may be functions of the story's
// ctx ({ flags, tier, done }); when(ctx): false skips the chapter (what you decided before).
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
  // ---- Trimester 2 -------------------------------------------------------------
  {
    id: 'kevin-feria',
    trimester: 2,
    day: 24,
    hour: 14.5,
    who: 'kevin',
    title: 'La feria científica',
    greeting: '¡Buenas tardes!',
    text: 'Ocupo mi cartel para la feria científica: es sobre el ciclo del agua. ¿Me lo hace bien bonito? Si gano, le cuento.',
    choices: [
      { id: 'descuento', label: 'Descuento de estudiante', karma: 5, flags: { kevinFair: 1 }, journal: 'Le hizo el cartel de la feria a Kevin, con descuento.' },
      { id: 'normal', label: 'Precio normal', karma: 0, journal: 'Le hizo el cartel de la feria a Kevin.' },
    ],
  },
  {
    id: 'nando-empaste',
    trimester: 2,
    day: 27,
    hour: 10.5,
    who: 'nando',
    title: 'El Proyecto Colisionador Catracho',
    greeting: 'Buenos días.',
    text: 'Ocupo encuadernar mi proyecto: el Proyecto Colisionador Catracho, cuarenta hojas. (Un cliente en la fila se ríe: “¿Colisionador? ¡Este señor está loco!”)',
    choices: [
      { id: 'defender', label: 'Defenderlo, y gratis', karma: 12, flags: { nandoHelps: 1 }, journal: 'Defendió a Nando y le encuadernó gratis su proyecto.' },
      { id: 'cobrar', label: 'Cobrarle el empaste', karma: 0, journal: 'Le cobró el empaste a Nando.' },
      { id: 'reir', label: 'Reírse con el cliente', karma: -10, journal: 'Se rió de Nando junto con un cliente.' },
    ],
  },
  {
    id: 'marta-cobro',
    trimester: 2,
    day: 30,
    hour: 9.5,
    who: 'donaMarta',
    title: 'Lo de los cuadernos',
    greeting: '¡Buenos días, mi amor!',
    when: (c) => (c.flags.martaOwes ?? 0) > 0,
    text: (c) => (c.tier === 'mala' ? 'Ay, mi amor... fíjese que este mes no le tengo lo de los cuadernos. Las ventas están malas.' : '¡Aquí le traigo lo de los cuadernos! Cumplida como siempre, ¿verdad?'),
    choices: (c) =>
      c.tier === 'mala'
        ? [
            { id: 'perdonar', label: 'Perdonarle la deuda', karma: 8, journal: 'Le perdonó la deuda a doña Marta.' },
            { id: 'cobrar', label: 'Cobrarle sin falta', karma: -2, journal: 'Le cobró sin falta a doña Marta.' },
          ]
        : [{ id: 'gracias', label: 'Gracias, doña Marta', karma: 2, journal: 'Doña Marta le pagó los cuadernos.' }],
  },
  {
    id: 'lic-partida',
    trimester: 2,
    day: 33,
    hour: 11,
    who: 'licRigo',
    title: 'Una fecha cambiada',
    greeting: 'Buenos días.',
    text: (c) =>
      (c.flags.licHelped ? 'La otra vez sí me ayudó, ¿verdad? ' : '') + 'Ocupo que me cambie la fecha de esta partida de nacimiento. Le pago L300 y nadie se va a dar cuenta.',
    choices: [
      { id: 'hacer', label: 'Cambiarla (L300)', karma: -15, flags: { licHelped: 1 }, journal: 'Le cambió la fecha a una partida para el Licenciado.' },
      { id: 'negar', label: 'Eso no se hace', karma: 8, journal: 'No le cambió la partida al Licenciado.' },
    ],
  },
  {
    id: 'estelita-matricula',
    trimester: 2,
    day: 37,
    hour: 10,
    who: 'estelita',
    title: 'La universidad',
    greeting: '¡Buenos días!',
    text: 'Mi mamá le manda saludos. Ocupo tres copias de mi constancia para matricularme en la universidad. ¡Voy a estudiar Ingeniería!',
    choices: [
      { id: 'regalar', label: 'Regalárselas', karma: 8, journal: 'Le regaló las copias de la matrícula a Estelita.' },
      { id: 'cobrar', label: 'Cobrarle', karma: 0, journal: 'Le sacó las copias de la matrícula a Estelita.' },
    ],
  },
  // ---- Trimester 3 -------------------------------------------------------------
  {
    id: 'nando-suiza',
    trimester: 3,
    day: 44,
    hour: 10.5,
    who: 'nando',
    title: 'Una carta de Suiza',
    greeting: '¡Buenos días!',
    text: '¡Me contestaron de Suiza! Quieren ver los planos del Disparador. Ocupo escanearlos y mandárselos... o por lo menos sacarles copia para mandarlos por correo.',
    choices: [
      { id: 'ayudar', label: 'Ayudarle gratis', karma: 10, flags: { nandoHelps: 1 }, journal: 'Le ayudó gratis a Nando a mandar sus planos a Suiza.' },
      { id: 'cobrar', label: 'Cobrarle', karma: 0, journal: 'Le cobró a Nando por mandar sus planos a Suiza.' },
      { id: 'sonar', label: 'Que deje de soñar', karma: -8, journal: 'Le dijo a Nando que dejara de soñar.' },
    ],
  },
  {
    id: 'brayan-mama',
    trimester: 3,
    day: 48,
    hour: 15,
    who: 'lupe',
    title: 'La mamá de Brayan',
    greeting: 'Buenas tardes.',
    when: (c) => Boolean(c.done['brayan-barrer']) && c.done['brayan-barrer'] !== 'skip',
    text: (c) =>
      c.done['brayan-barrer'] === 'si'
        ? 'Soy la mamá de Brayan. Usted le dio chance de ganarse algo honradamente... le traje unas rosquillas, de las que hago yo.'
        : 'Soy la mamá de Brayan. El cipote quería ganarse algo honradamente y usted no le dio chance...',
    choices: (c) =>
      c.done['brayan-barrer'] === 'si'
        ? [{ id: 'gracias', label: '¡Gracias, doña Lupe!', karma: 3, journal: 'La mamá de Brayan le trajo rosquillas.' }]
        : [
            { id: 'disculpa', label: 'Pedirle disculpas', karma: 3, journal: 'Le pidió disculpas a la mamá de Brayan.' },
            { id: 'reglas', label: 'Así son las reglas', karma: -3, journal: 'No se disculpó con la mamá de Brayan.' },
          ],
  },
  {
    id: 'marta-barrio',
    trimester: 3,
    day: 52,
    hour: 9.5,
    who: 'donaMarta',
    title: 'Lo que dice el barrio',
    greeting: '¡Buenos días, mi amor!',
    text: (c) =>
      ({
        buena: { m: 'Fíjese que en todo el barrio hablan bien de usted: que es honrado, que ayuda a la gente. ¡Así da gusto!', f: 'Fíjese que en todo el barrio hablan bien de usted: que es honrada, que ayuda a la gente. ¡Así da gusto!' },
        normal: 'En el barrio dicen que aquí atienden bien, nada más. Ni fu ni fa, mi amor.',
        mala: 'Le voy a ser sincera: en el barrio dicen que aquí lo tratan mal a uno. La gente viene con miedo.',
      })[c.tier],
    choices: (c) => [
      { id: 'ok', label: 'Gracias por decirme', karma: 0, journal: { buena: 'Doña Marta le dijo que el barrio lo quiere.', normal: 'Doña Marta le dijo que el barrio ni fu ni fa.', mala: 'Doña Marta le dijo que el barrio le tiene miedo.' }[c.tier] },
    ],
  },
  {
    id: 'inspector',
    trimester: 3,
    day: 56,
    hour: 11,
    who: 'inspector',
    title: 'El inspector de la alcaldía',
    greeting: 'Buenos días.',
    when: (c) => (c.flags.licHelped ?? 0) > 0,
    text: (c) =>
      c.flags.licHelped >= 2
        ? 'Inspector de la alcaldía. Tenemos una denuncia: aquí se copiaron y alteraron documentos para un tal licenciado Rigoberto. La multa es de L1000.'
        : 'Inspector de la alcaldía. Tenemos una denuncia: aquí se copió una identidad sin su dueño. Por esta vez es una advertencia.',
    choices: (c) =>
      c.flags.licHelped >= 2
        ? [{ id: 'multa', label: 'Pagar la multa (L1000)', karma: 0, journal: 'La alcaldía le cobró L1000 de multa.' }]
        : [{ id: 'advertencia', label: 'No volverá a pasar', karma: 3, journal: 'La alcaldía le dio una advertencia.' }],
  },
  // ---- Trimester 4 -------------------------------------------------------------
  {
    id: 'kevin-tesis',
    trimester: 4,
    day: 66,
    hour: 14.5,
    who: 'kevin',
    title: 'La tesis',
    greeting: '¡Buenas tardes!',
    text: (c) =>
      'Ya terminé mi tesis: ochenta hojas. ¿Me la empasta? ' + (c.flags.kevinOwes ? 'Y aquí le traigo los L20 que le debía... ¡y L30 más, de mi mamá, por fiarme!' : c.flags.kevinFair ? '¡Por cierto, gané la feria con su cartel!' : ''),
    choices: [
      { id: 'descuento', label: 'Descuento de graduando', karma: 5, journal: 'Le empastó la tesis a Kevin, con descuento.' },
      { id: 'normal', label: 'Precio normal', karma: 0, journal: 'Le empastó la tesis a Kevin.' },
    ],
  },
  {
    id: 'kevin-grado',
    trimester: 4,
    day: 70,
    hour: 11,
    who: 'kevinGrad',
    title: '¡Graduado!',
    greeting: '¡Buenos días!',
    text: '¡Me gradué! Vengo con la toga puesta a darle las gracias: sin sus copias no lo logro. ¡El otro año entro a la universidad!',
    choices: [{ id: 'felicidades', label: '¡Felicidades, Kevin!', karma: 3, journal: 'Kevin vino a darle las gracias con su toga.' }],
  },
  {
    id: 'nando-pasaje',
    trimester: 4,
    day: 72,
    hour: 10,
    who: 'nando',
    title: 'El pasaje a Suiza',
    greeting: 'Buenos días...',
    text: 'Me invitaron a Suiza a presentar el Disparador de Colisiones en Tubo... pero me falta para el pasaje. ¿Me puede echar la mano con algo? Se lo voy a pagar, se lo juro.',
    choices: [
      { id: 'quinientos', label: 'Darle L500', cost: 500, karma: 12, flags: { nandoHelps: 1, nandoGift: 500 }, journal: 'Le dio L500 a Nando para el pasaje.' },
      { id: 'doscientos', label: 'Darle L200', cost: 200, karma: 6, flags: { nandoHelps: 1, nandoGift: 200 }, journal: 'Le dio L200 a Nando para el pasaje.' },
      { id: 'nada', label: 'No tengo cómo', karma: 0, journal: 'No le ayudó a Nando con el pasaje.' },
    ],
  },
  {
    id: 'navidad',
    trimester: 4,
    day: 78, // 23 December
    hour: 10,
    who: 'donaTita',
    title: 'Nacatamales',
    greeting: '¡Feliz Navidad!',
    when: (c) => c.tier === 'buena',
    text: 'Doña Marta y yo le trajimos nacatamales, por ser tan buena gente con todo el barrio. ¡Que pase feliz Navidad!',
    choices: [{ id: 'gracias', label: '¡Gracias, doña Tita!', karma: 2, journal: 'Doña Tita y doña Marta le trajeron nacatamales en Navidad.' }],
  },
  {
    id: 'nando-final',
    trimester: 4,
    day: 80,
    hour: 10.5,
    who: 'nandoRich',
    title: 'El que nadie creyó',
    greeting: '¡Buenos días!',
    text: (c) =>
      (c.flags.nandoHelps ?? 0) >= 3
        ? '¿Me reconoce? ¡Soy Nando! Vendí el Disparador en Suiza. Usted fue el único que me creyó... esto es para su negocio. Le dono L6000.'
        : (c.flags.nandoHelps ?? 0) >= 1
          ? '¿Me reconoce? ¡Soy Nando! Vendí el Disparador en Suiza. Usted me echó la mano cuando nadie lo hacía... tenga, L2000 para su negocio.'
          : '¿Me reconoce? Soy Nando, el de la tienda de campaña. Vendí el Disparador en Suiza. Usted no me creyó... pero igual, gracias por las copias.',
    choices: (c) => [
      { id: 'felicidades', label: '¡Felicidades, Nando!', karma: 5, journal: (c.flags.nandoHelps ?? 0) >= 3 ? 'Nando volvió rico y le donó L6000.' : (c.flags.nandoHelps ?? 0) >= 1 ? 'Nando volvió rico y le donó L2000.' : 'Nando volvió rico, y solo vino a saludar.' },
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
  'kevin-feria': {
    descuento: { clerk: 'Para usted, Kevin, precio de estudiante.', them: '¡Gracias! Ahora sí gano esa feria.' },
    normal: { clerk: 'Claro, Kevin. Le va a quedar bonito.', them: '¡Va pues! Gracias.' },
  },
  'nando-empaste': {
    defender: { clerk: 'Oiga, respete. El señor sabe más matemática que todos aquí. Y esto va por la casa, Nando.', them: 'Gracias... nadie me había defendido nunca.' },
    cobrar: { clerk: 'Son L40 por el empaste, Nando.', them: 'Ahí está... lo junté vendiendo chatarra.' },
    reir: { clerk: '¿Colisionador? ¡Ja, ja! Ahí sí tiene razón el cliente.', them: 'Ríanse... ya verán.' },
  },
  'marta-cobro': {
    gracias: { clerk: '¡Gracias, doña Marta! Así da gusto.', them: '¡Para eso estamos, mi amor!' },
    perdonar: { clerk: 'No se preocupe, doña Marta. Olvídese de eso.', them: '¡Ay, qué buena gente es usted! Le voy a mandar clientes.' },
    cobrar: { clerk: 'Disculpe, doña Marta, pero cuentas claras.', them: 'Ay... bueno, aquí está. Qué delicadeza.' },
  },
  'lic-partida': {
    hacer: { clerk: 'Bueno, licenciado... deme la partida.', them: 'Usted sí entiende cómo funcionan las cosas.' },
    negar: { clerk: 'Eso no se hace, licenciado. Búsquese a otro.', them: 'Allá usted. Se está perdiendo buenos negocios.' },
  },
  'estelita-matricula': {
    regalar: { clerk: 'Van por la casa, Estelita. ¡Que le vaya bonito en la U!', them: '¡Gracias! Mi mamá le va a guardar una baleada con todo.' },
    cobrar: { clerk: 'Con gusto, Estelita. Ahorita se las saco.', them: '¡Gracias! Ya mero soy ingeniera.' },
  },
  'nando-suiza': {
    ayudar: { clerk: '¡Eso, Nando! Esto va por la casa. Que vean lo que hace un catracho.', them: 'Si esto sale bien, no me voy a olvidar de usted.' },
    cobrar: { clerk: 'Con gusto, Nando. Es lo de siempre.', them: 'Bueno... vale la pena.' },
    sonar: { clerk: 'Nando, ya deje de soñar. Nadie le va a comprar eso.', them: 'Eso mismo me dijeron todos...' },
  },
  'brayan-mama': {
    gracias: { clerk: '¡Gracias, doña Lupe! Brayan es buen cipote.', them: 'Gracias a usted por darle chance.' },
    disculpa: { clerk: 'Tiene razón, doña Lupe. Disculpe. Dígale que venga cuando quiera.', them: 'Gracias. Así se arreglan las cosas.' },
    reglas: { clerk: 'Disculpe, pero aquí así son las reglas.', them: 'Ajá... ya veo cómo es usted.' },
  },
  'marta-barrio': {
    ok: { clerk: 'Gracias por decirme, doña Marta.', them: 'Para eso estamos, mi amor. Usted sabe que yo de todo me entero.' },
  },
  inspector: {
    multa: { clerk: 'Está bien, inspector... aquí está.', them: 'Que no se repita. Buenos días.' },
    advertencia: { clerk: 'No volverá a pasar, inspector.', them: 'Eso espero. Buenos días.' },
  },
  'kevin-tesis': {
    descuento: { clerk: 'Para el graduando, con descuento. ¡Felicidades, Kevin!', them: '¡Gracias! Usted me acompañó todo el año.' },
    normal: { clerk: '¡Claro, Kevin! Ahorita se la empasto.', them: '¡Gracias!' },
  },
  'kevin-grado': {
    felicidades: { clerk: '¡Felicidades, Kevin! Se ve bien con esa toga.', them: '¡Gracias por todo! Aquí voy a seguir viniendo.' },
  },
  'nando-pasaje': {
    quinientos: { clerk: 'Tome, Nando. L500. Vaya y demuéstreles.', them: '¡No sabe lo que esto significa! Se lo voy a pagar.' },
    doscientos: { clerk: 'Es lo que puedo, Nando: L200. ¡Suerte!', them: '¡Gracias! Cada lempira cuenta.' },
    nada: { clerk: 'Disculpe, Nando... ahorita no tengo cómo.', them: 'Entiendo... igual voy a llegar, ya verá.' },
  },
  navidad: {
    gracias: { clerk: '¡Gracias, doña Tita! ¡Feliz Navidad a usted también!', them: '¡Que se los coma calientitos!' },
  },
  'nando-final': {
    felicidades: { clerk: '¡Nando! ¡Felicidades! Siempre supe que lo iba a lograr.', them: 'La matemática no miente. ¡Hasta pronto!' },
  },
  'nando-dibujos': {
    regalar: { clerk: 'Tranquilo, Nando. Estas van por la casa.', them: 'Usted es la primera persona que me cree. No se le va a olvidar.' },
    cobrar: { clerk: 'Son L10, Nando. Las cinco copias.', them: 'Bueno... aquí tengo unas monedas. Alcanzan justo.' },
    reir: { clerk: '¿Un disparador de qué? ¡Ja, ja, ja!', them: 'Ríase... un día de estos va a ver.' },
  },
}
