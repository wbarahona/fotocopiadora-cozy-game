// The Prólogo (PLAN-prologo.md): why the clerk has the shop. Tía Lidia leaves San Pedro Sula to
// live with her daughter in the United States and hands it over: "Un año. Si en un año esto
// camina, es suyo de verdad." Each slide: the user's picture (src/art/prologue, 176×132) and its
// lines. A line is a string, a { m, f } for the clerk (toClerk), or a function of the shop's name.
// “ ” quote someone.
export const PROLOGUE = [
  {
    art: 1,
    lines: ['San Pedro Sula, enero de 2005.', 'Otro mes sin chamba...'],
  },
  {
    art: 2,
    lines: ['Una carta de mi tía Lidia.', { m: '“Mijo, me voy para donde mi hija pa\'l norte. Necesito encomendarle la tienda...”', f: '“Mija, me voy para donde mi hija pa\'l norte. Necesito encomendarle la tienda...”' }],
  },
  {
    art: 3,
    lines: ['La fui a dejar al Villalta Moreno.', '“Un año. Si en un año esto camina, es suyo de verdad.”', { m: '“Le voy a escribir, mijo.”', f: '“Le voy a escribir, mija.”' }],
  },
  {
    art: 4,
    lines: ['27 Calle. La llave de la tienda.', (name) => `“${name}”... ahora es mía.`],
  },
  {
    art: 5,
    lines: [
      { m: 'Doña Tita: “¡Así que usted es el sobrino de Lidia! Aquí lo cuidamos, cipote.”', f: 'Doña Tita: “¡Así que usted es la sobrina de Lidia! Aquí la cuidamos, cipota.”' },
      { m: 'Nando: “¡Bienvenido, colega!”', f: 'Nando: “¡Bienvenida, colega!”' },
    ],
  },
  {
    art: 6,
    lines: ['Una copiadora china, una compu que tarda en prender...', '...y cien lempiras en la caja. ¡A trabajar!'],
  },
]
