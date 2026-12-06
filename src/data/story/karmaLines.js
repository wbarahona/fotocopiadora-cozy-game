// How people talk to you, by the shop's karma (world/karma.js), layered over their usual request.
// Bad karma: shy, a bit afraid ("Buenas... ahí disculpe, ocupaba..."). Good: warm.
// mood(text, tier, { student, rand }): the request as they'd say it.
const BAD = ['Buenas... ahí disculpe, ', 'Este... perdone la molestia, ', 'Buenas... no quiero molestar, pero ']
const STUDENT_BAD = ['Disculpe... ', 'Este... perdón, ']
const GOOD = ['¡Buenas! Me dijeron que aquí sí atienden bien. ', '¡Buenas! Aquí siempre lo tratan bien a uno. ', '¡Buenas! Me recomendaron este lugar. ']
const STUDENT_GOOD = ['¡Buenas! Mis compañeros dicen que aquí atienden bien. ']

const lowerFirst = (s) => (s.startsWith('¿') || s.startsWith('¡') ? s[0] + s[1].toLowerCase() + s.slice(2) : s[0].toLowerCase() + s.slice(1))
const pick = (list, rand) => list[Math.floor(rand() * list.length)]

export function mood(text, tier, { student = false, rand = Math.random } = {}) {
  if (tier === 'mala' && rand() < 0.8) return pick(student ? STUDENT_BAD : BAD, rand) + lowerFirst(text)
  if (tier === 'buena' && rand() < 0.4) return pick(student ? STUDENT_GOOD : GOOD, rand) + text
  return text
}

// Thanks: quick and shy with bad karma, warm with good.
export const SHY_THANKS = ['Gracias... con permiso.', 'Ya, gracias.', 'Gracias, disculpe.']
export const WARM_THANKS = ['¡Muchas gracias! ¡Aquí vuelvo!', '¡Gracias! Usted sí es buena gente.', '¡Gracias! Le voy a recomendar con todos.']
// Doña Marta, the neighborhood's voice: what people say about the shop (by karma tier).
export const MARTA_GOSSIP = {
  buena: { m: 'Fíjese que en el barrio dicen que usted es bien atento. ¡Así se hace!', f: 'Fíjese que en el barrio dicen que usted es bien atenta. ¡Así se hace!' },
  normal: { m: 'En el barrio todavía no lo conocen mucho... ya lo van a conocer.', f: 'En el barrio todavía no la conocen mucho... ya la van a conocer.' },
  mala: 'Fíjese que en el barrio andan diciendo que aquí lo tratan mal a uno...',
}
// Good karma, now and then: they leave the change.
export const TIP_LINES = ['Quédese con el cambio.', 'Ahí déjese el vuelto.', 'No me dé vuelto, así está bien.']
