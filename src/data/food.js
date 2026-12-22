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
