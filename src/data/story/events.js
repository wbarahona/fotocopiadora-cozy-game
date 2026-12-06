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
]
export const PAPER = Object.fromEntries(PAPERS.map((p) => [p.id, p]))
