// The year's events (PLAN-historia.md). Each trimester opens with El Heráldico announcing its big
// event; on those days more students come and half the customers ask for the event's things
// (theme: request types). Semana Santa: a quiet day, Baleadas Tita closed for the holiday.
export const EVENTS = [
  { id: 'clases', from: 1, to: 3, students: 0.35, theme: ['compra'] },
  { id: 'feria', from: 21, to: 22, students: 0.3, theme: ['impresion', 'copia', 'ploteo', 'compra'] },
  { id: 'desfile', from: 41, to: 42, students: 0.4, theme: ['copia', 'impresion'] },
  { id: 'tesis', from: 61, to: 62, students: 0.1, theme: ['encuadernado', 'empastado', 'impresion'] },
  { id: 'semanaSanta', from: 18, to: 18, quiet: 1.6, titaClosed: true },
]
export const eventOn = (storyDay) => EVENTS.find((e) => storyDay >= e.from && storyDay <= e.to) ?? null
export const THEME_CHANCE = 0.5 // of customers on an event day asking for the event's things

// El Heráldico's front pages: the day they come out, the headline, two lines and a drawing
// (art/newspaper.js).
export const PAPERS = [
  { id: 'clases', day: 1, art: 'clases', headline: 'Arrancan las clases: los papás corren por las listas de útiles', body: 'Librerías y fotocopiadoras del barrio esperan días de mucho movimiento. Cuadernos, lápices y forros, lo más buscado.' },
  { id: 'feria', day: 21, art: 'feria', headline: 'Llega la Feria Juniana: el Día del Estudiante se celebra en grande', body: 'Los colegios preparan carteles y rótulos para el desfile de carrozas. Se esperan filas por impresiones a color.' },
  { id: 'desfile', day: 41, art: 'desfile', headline: 'Colegios ensayan para los desfiles del 15 de septiembre', body: 'Las bandas afinan tambores y liras; los alumnos buscan copias del himno y del programa.' },
  { id: 'tesis', day: 61, art: 'tesis', headline: 'Temporada de graduaciones y Navidad: se vienen las tesis', body: 'Los graduandos corren a empastar sus tesis, y las familias ya piensan en los nacatamales.' },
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
