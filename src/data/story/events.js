// The year's events (PLAN-historia.md), on their real dates (calendar.js): El Heráldico opens each
// trimester and announces the big events; on those days more students come and half the customers
// ask for the event's things (theme: request types). Semana Santa (Jueves Santo, 24 March 2005): a
// quiet day, Baleadas Tita closed for the holiday.
export const EVENTS = [
  { id: 'clases', from: 1, to: 3, students: 0.35, theme: ['compra'] },
  { id: 'feria', from: 31, to: 32, students: 0.3, theme: ['impresion', 'copia', 'ploteo', 'compra'] },
  { id: 'desfile', from: 53, to: 54, students: 0.4, theme: ['copia', 'impresion'] },
  { id: 'tesis', from: 61, to: 62, students: 0.1, theme: ['encuadernado', 'empastado', 'impresion'] },
  { id: 'semanaSanta', from: 13, to: 13, quiet: 1.6, titaClosed: true },
]
// flags: the story's; flags.livedEvents: events a save lived on their old days, not again.
export const eventOn = (storyDay, flags = {}) => EVENTS.find((e) => storyDay >= e.from && storyDay <= e.to && !flags.livedEvents?.includes(e.id)) ?? null
// Saves from before the calendar matched the real dates (the Feria was on days 21–22, the parades on
// 41–42): an event whose front page they already saw, and whose new days aren't over, was lived.
export function migrateCalendar(flags, storyDay) {
  if (flags.calendar) return
  flags.calendar = 2
  const lived = EVENTS.filter((e) => ['feria', 'desfile'].includes(e.id) && flags.papers?.includes(e.id) && storyDay <= e.to).map((e) => e.id)
  if (lived.length) flags.livedEvents = lived
}
export const THEME_CHANCE = 0.5 // of customers on an event day asking for the event's things

// El Heráldico's front pages: the day they come out, the headline, two lines and a drawing
// (art/newspaper.js). One opens each trimester (days 1, 21, 41, 61); the Feria's and the parades'
// come out when they start. Missed ones (an old save already past their day) go straight to
// Historia → Portadas, unseen.
export const PAPERS = [
  { id: 'clases', day: 1, art: 'clases', headline: 'Arrancan las clases: los papás corren por las listas de útiles', body: 'Librerías y fotocopiadoras del barrio esperan días de mucho movimiento. Cuadernos, lápices y forros, lo más buscado.' },
  { id: 'calor', day: 21, art: 'calor', headline: 'Calor de abril: San Pedro Sula pasa de los 38 grados', body: 'Los ventiladores se agotan y las pulperías no dan abasto con el agua helada. Piden tomar agua y no salir al mediodía.' },
  { id: 'feria', day: 31, art: 'feria', headline: 'Llega la Feria Juniana: el Día del Estudiante se celebra en grande', body: 'Los colegios preparan carteles y rótulos para el desfile de carrozas. Se esperan filas por impresiones a color.' },
  { id: 'lempira', day: 41, art: 'lempira', headline: 'Día de Lempira: las escuelas celebran al cacique con actos cívicos', body: 'Los alumnos buscan su biografía y dibujos para el periódico mural; los más chiquitos van vestidos de Lempira.' },
  { id: 'desfile', day: 53, art: 'desfile', headline: 'Colegios ensayan para los desfiles del 15 de septiembre', body: 'Las bandas afinan tambores y liras; los alumnos buscan copias del himno y del programa.' },
  { id: 'tesis', day: 61, art: 'tesis', headline: 'Temporada de graduaciones: se vienen las tesis', body: 'Los graduandos corren a imprimir y empastar sus tesis antes de las defensas. Fotocopiadoras con filas hasta la puerta.' },
  { id: 'nando', day: 80, art: 'nando', headline: 'Hondureño egresado de la UNH vende a Suiza su Disparador de Colisiones en Tubo', body: 'El invento de Fernando “Nando”, que vivía en una tienda de campaña en un solar del barrio, será parte de un supercolisionador de partículas.' },
]
export const PAPER = Object.fromEntries(PAPERS.map((p) => [p.id, p]))

// The year's last front page (story day 81, the morning after the year): its headline by the
// shop's fame, and a summary of what the year was (flags and decisions).
export function endingPaper(shopName, tier, story) {
  const { flags, done } = story
  const helps = flags.nandoHelps ?? 0
  const lines = [
    helps >= 3 ? 'Nando, el inventor, dice que usted fue el único que le creyó.' : helps ? 'Nando no olvida que le echó la mano.' : 'Nando triunfó, aunque usted no le creyó.',
    flags.licHelped ? 'El Licenciado buscó quien le hiciera los mandados; la alcaldía tomó nota.' : 'Dicen que aquí no se prestan para chanchullos.',
    done['kevin-grado'] ? 'Kevin se graduó y no se olvida de quién le sacó las copias.' : '',
    done['brayan-barrer'] === 'si' ? 'Brayan sigue barriendo la cuadra para ganarse sus juegos.' : '',
  ].filter(Boolean)
  const headline = {
    buena: `“${shopName}”, la fotocopiadora que todo el barrio quiere`,
    normal: `Un año más para “${shopName}”: ni fu ni fa, pero ahí sigue`,
    mala: `“${shopName}”: la fotocopiadora que el barrio evita... pero que no pierde un lempira`,
  }[tier]
  return { id: 'final', day: 80, art: { buena: 'finBuena', normal: 'finNormal', mala: 'finMala' }[tier], headline, body: lines.join(' ') }
}
