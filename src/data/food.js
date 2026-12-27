// Baleadas Tita's menu and the lines around lunch (prices in lempiras; change them here).
// drink: drunk in sips instead of bites. Art in src/art/food.js (FOOD_ICONS, same ids).
export const MENU = [
  { id: 'baleadaSencilla', name: 'Baleada sencilla', price: 15 },
  { id: 'baleadaConTodo', name: 'Baleada con todo', price: 25 },
  { id: 'pastelitos', name: 'Pastelitos de perro', price: 15 },
  { id: 'tamal', name: 'Tamal', price: 20 },
  { id: 'tajadas', name: 'Tajadas con carne', price: 45 },
  { id: 'polloChuco', name: 'Pollo chuco', price: 50 },
  { id: 'horchata', name: 'Horchata', price: 10, drink: true },
  { id: 'cafe', name: 'Café', price: 8, drink: true },
  { id: 'coquita', name: 'Coquita', price: 12, drink: true },
  { id: 'bananaTropikal', name: 'Banana Tropikal', price: 12, drink: true },
  { id: 'aguaBolsa', name: 'Agua en bolsa', price: 3, drink: true },
]
export const MAX_EACH = 3 // of one dish in one order
export const MAX_ORDER = 4 // things in one order

// The clerk, hungry (now and then, with his stomach growling).
export const HUNGRY_LINES = ['¡Qué hambre!', 'Me suenan las tripas...', 'Ya me dio hambre.', '¿Y si voy por unas baleadas?', 'Tengo un hambre...']
// Doña Tita at the serving window. Lines to the clerk can be { m, f } (see toClerk in
// src/entities/clerk.js) for when the clerk can be a man or a woman.
export const TITA_HELLO = ['¿Qué le doy, mi amor?', { m: '¡Hola, cipote! ¿Qué va a querer?', f: '¡Hola, cipota! ¿Qué va a querer?' }, 'Pase adelante, ¿qué le sirvo?']
export const TITA_THANKS = ['¡Que le aproveche!', '¡Buen provecho, mi amor!', '¡Gracias, vuelva pronto!']
export const TITA_BYE = ['Bueno, ahí me avisa.', 'Cuando guste, mi amor.']
export const CLERK_ORDER = ['¡Gracias, doña Tita!', '¡Muchas gracias!']
export const CLERK_HAPPY = '¡Ah, qué rico!'
// Semana Santa: Baleadas Tita is closed, so the clerk brought lunch from home (tamal and café)
// in a lunch box on the display case by the register.
export const HOME_LUNCH = ['tamal', 'cafe']
export const HOME_HUNGRY_LINES = ['¡Qué hambre!', 'Me suenan las tripas...', 'Ya me dio hambre.', 'Ya merito me como el almuerzo que traje.', 'Tengo un hambre...']

// ---- Street vendors (src/street/vendors.js): they push their carts along the shop's sidewalk in
// the daytime; tap one and the clerk walks out to buy. Same menu card as doña Tita's.
// sweet: a cold treat: the clerk walks SWEET_SPEED faster for SWEET_HOURS game hours after eating
// it, and he can buy them only MAX_SWEET_TURNS times a day (an order is one turn).
export const HOTDOG_MENU = [
  { id: 'hotdogSencillo', name: 'Hot dog sencillo', price: 10 },
  { id: 'hotdogConTodo', name: 'Hot dog con todo', price: 25 },
  { id: 'coquita', name: 'Coquita', price: 12, drink: true },
]
export const HELADOS_MENU = [
  { id: 'conoVainilla', name: 'Cono de vainilla', price: 5, sweet: true },
  { id: 'conoFresa', name: 'Cono de fresa', price: 5, sweet: true },
  { id: 'conoUva', name: 'Cono de uva', price: 5, sweet: true },
  { id: 'paletaNaranja', name: 'Paleta de naranja', price: 6, sweet: true },
  { id: 'paletaSandia', name: 'Paleta de sandía', price: 6, sweet: true },
  { id: 'paletaLimon', name: 'Paleta de limón', price: 6, sweet: true },
  { id: 'pilonTamarindo', name: 'Pilón de tamarindo', price: 8, sweet: true },
  { id: 'pilonMango', name: 'Pilón de mango', price: 8, sweet: true },
  { id: 'pilonMora', name: 'Pilón de mora', price: 8, sweet: true },
  { id: 'nieveSencilla', name: 'Nieve sencilla', price: 8, sweet: true },
  { id: 'nieveConTodo', name: 'Nieve con todo', price: 15, sweet: true },
]
export const SWEET_SPEED = 1.15
export const SWEET_HOURS = 2
export const MAX_SWEET_TURNS = 2
// Each card: its title board (two words, the second in bold yellow), board color, menu and limits.
export const TITA_CARD = { title: ['Baleadas', 'Tita'], board: ['r', 'R'], menu: MENU, maxEach: MAX_EACH, maxOrder: MAX_ORDER }
export const VENDORS = {
  hotdog: {
    card: { title: ['Hot Dogs', 'Ricky'], board: ['r', 'R'], menu: HOTDOG_MENU, maxEach: MAX_EACH, maxOrder: MAX_ORDER },
    calls: ['¡Hot dogs, hot dogs!', '¡Hay hot dogs calientitos!', '¡Lleve su hot dog!'],
    hello: [{ m: '¿Qué le doy, jefe?', f: '¿Qué le doy, jefa?' }, '¡Calientitos! ¿Cuántos le doy?'],
    thanks: ['¡Que le aproveche!', 'Gracias, ahí andamos.'],
    bye: ['Bueno, será otro día.', 'Ahí cuando guste.'],
  },
  helados: {
    card: { title: ['Helados', 'Holanda'], board: ['b', 'B'], menu: HELADOS_MENU, maxEach: 2, maxOrder: 2 },
    calls: ['¡Paletas, conos, nieves!', '¡Helados, helados!', '¡Bien heladitas!'],
    hello: ['¿Qué sabor le doy?', 'Bien heladitas, ¿qué va a querer?'],
    thanks: ['¡Gracias! Que lo disfrute.', '¡Ahí está, bien heladito!'],
    bye: ['Bueno, ahí será.', 'Cuando guste.'],
  },
}
// A third cold treat in one day: the clerk has had enough.
export const SWEET_ENOUGH = [{ m: 'Estoy empalagado...', f: 'Estoy empalagada...' }, 'No, ya no quiero más dulce.', 'No, ya no más.']
// Everything the clerk can eat, by id (the drinks and dishes of every menu).
export const FOODS = Object.fromEntries([...MENU, ...HOTDOG_MENU, ...HELADOS_MENU].map((m) => [m.id, m]))
