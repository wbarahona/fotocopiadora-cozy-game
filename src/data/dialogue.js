// What people say, in Honduran Spanish, and how customer requests are made.
import { isReserved } from './story/characters.js';
import { GOODS, ORIGINALS } from "./catalog.js";
import { internetRequest } from "./ciber.js";
import { recargaRequest } from "./recargas.js";
import { consolaRequest } from "./consolas.js";

const pick = (list, rand) => list[Math.floor(rand() * list.length)];
const pickFrom = pick;
const between = (min, max, rand) => min + Math.floor(rand() * (max - min + 1));
const NUMBER_WORDS = { 2: "dos", 3: "tres", 4: "cuatro", 5: "cinco" }; // bigger amounts stay as digits (easy to read when setting a copier)
const count = (n) => NUMBER_WORDS[n] ?? String(n);

// Customer names, common in Honduras. Some adults are older folks ("Don" / "Doña");
// students have their own, younger-sounding names.
export const NAMES = {
  mujer: [
    "María",
    "Karla",
    "Dania",
    "Mirna",
    "Glenda",
    "Suyapa",
    "Karen",
    "Dilcia",
    "Iris",
    "Jessica",
    "Yolanda",
    "Rosa",
    "Marta",
    "Cindy",
    "Wendy",
    "Lesly",
    "Lourdes",
    "Fátima",
    "Norma",
    "Reina",
    "Daysi",
    "Maritza",
    "Lorena",
    "Gabriela",
    "Alejandra",
    "Xiomara",
  ],
  hombre: [
    "José",
    "Carlos",
    "Wilmer",
    "Marvin",
    "Edwin",
    "Melvin",
    "Juan",
    "Mario",
    "Nelson",
    "Allan",
    "Erick",
    "Josué",
    "Fernando",
    "Danilo",
    "Elvin",
    "Denis",
    "Darwin",
    "Héctor",
    "Marlon",
    "Franklin",
    "Santos",
    "Rigoberto",
    "Óscar",
    "Javier",
    "Luis",
  ],
};
export const ELDER_NAMES = {
  mujer: [
    "Doña Tere",
    "Doña Chepita",
    "Doña Mercedes",
    "Doña Tina",
    "Doña Juana",
    "Doña Cande",
  ],
  hombre: [
    "Don Chema",
    "Don Beto",
    "Don Toño",
    "Don Lencho",
    "Don Chepe",
    "Don Moncho",
  ],
};
export const STUDENT_NAMES = {
  mujer: [
    "Dayana",
    "Génesis",
    "Nicol",
    "Kimberly",
    "Ashley",
    "Nahomi",
    "Yeimi",
  ],
  hombre: [
    "Brayan",
    "Kevin",
    "Ángel",
    "Anthony",
    "Jefferson",
    "Josué",
    "Cristian",
  ],
};
const ELDER_CHANCE = 0.2;

// Adults. Some talk to the clerk with "vos", like friends do: they keep "vos" for the whole visit
// (VOS_GREETINGS sets it); everyone else uses "usted".
export const VOS_GREETINGS = [
  "¡Ajá vos! ¿Cómo estás?",
  "¡Quiubo! ¿Cómo estás?",
  "¿Qué onda vos, todo bien?",
];
export const GREETINGS = [
  "¡Buenas!",
  "¡Buenas, buenas!",
  ...VOS_GREETINGS,
  "Buenas, ¿qué tal?",
  "¡Hola, buenas!",
  "¡Qué onda!",
  "Buenas, con permiso.",
  "¡Buenas! ¿Está abierto?",
  "Hola buenas...",
];
// Students: polite with the clerk, an adult (kids don't use "vos" with grown-ups, it's rude).
export const STUDENT_GREETINGS = [
  "¡Buenas!",
  "Buenas, con permiso.",
  "Hola, buenas.",
  "¡Buenas! ¿Está abierto?",
  "Con permiso...",
];

export const CUSTOMER_THANKS = [
  "¡Gracias!",
  "¡Muchas gracias!",
  "¡Gracias, nos vemos!",
  "¡Va, gracias!",
  "¡Gracias, muy amable!",
];
// The clerk always uses "usted" with customers (even with the ones who use "vos").
export const CLERK_THANKS = [
  "¡A la orden!",
  "¡Gracias a usted!",
  "¡Vuelva pronto!",
  "¡Con mucho gusto!",
  "¡Que le vaya bien!",
  "¡Para servirle!",
  "¡Gracias, vuelva cuando guste!",
];
export const CLERK_OFFER = [
  "¿En qué le puedo ayudar?",
  "Dígame, ¿qué ocupa?",
  "A la orden, ¿qué ocupa?",
  "Buenas, ¿qué se le ofrece?",
  "¡Pase adelante! ¿Qué va a llevar?",
];
// Taking a job (copies, printing, binding...).
export const CLERK_ACCEPT = [
  "¡Con gusto! Ya se lo hago.",
  "¡Claro que sí! Ahorita se lo tengo.",
  "¡Cómo no! Deme un ratito.",
  "¡Va pues! Ya se lo hago.",
  "¡Con todo gusto! Espéreme un momentito.",
  "¡Sí, claro! Ya mismo.",
  "¡De una! Ahorita se lo entrego.",
];
export const REJECTED = [
  "Ah, bueno, otro día será.",
  "Ni modo, gracias.",
  "Ay, qué lástima.",
  "Bueno, voy a buscar a otro lado.",
];
// Clerk apologies when rejecting, by reason.
export const CLERK_SORRY = {
  noVende: [
    "Fíjese que no vendo eso, disculpe.",
    "Disculpe, eso no lo manejo.",
  ],
  agotado: [
    "Fíjese que se me terminó, disculpe.",
    "Disculpe, ahorita no me queda.",
  ],
  insuficiente: [
    "Disculpe, ahorita no tengo suficiente.",
    "Fíjese que no me alcanza, disculpe.",
  ],
  servicio: [
    "Disculpe, mi fotocopiadora no hace eso.",
    "Fíjese que todavía no hago eso, disculpe.",
  ],
  sinColor: [
    "Disculpe, mi copiadora no saca a color.",
    "Fíjese que todavía no saco copias a color.",
  ],
  sinColorImpresora: [
    "Disculpe, mi impresora no saca a color.",
    "Fíjese que solo imprimo en blanco y negro.",
  ],
  sinImpresora: [
    "Disculpe, todavía no imprimo.",
    "Fíjese que no tengo impresora, disculpe.",
  ],
  sinEscaner: [
    "Disculpe, todavía no tengo escáner.",
    "Fíjese que no escaneo, disculpe.",
  ],
  sinEncuadernadora: [
    "Disculpe, todavía no encuaderno.",
    "Fíjese que no tengo encuadernadora, disculpe.",
  ],
  sinPlotter: [
    "Disculpe, no tengo plotter.",
    "Fíjese que planos no imprimo, disculpe.",
  ],
  sinEmpastado: [
    "Disculpe, todavía no hago empastados.",
    "Fíjese que pasta dura no hago, disculpe.",
  ],
  sinCiber: [
    "Disculpe, ahorita no tengo internet.",
    "Fíjese que no tengo compus, disculpe.",
  ],
  ciberLleno: [
    "Disculpe, están todas ocupadas.",
    "Fíjese que no me queda ninguna compu libre.",
  ],
  sinPapel: [
    "Disculpe, se me acabó el papel.",
    "Fíjese que no me queda papel, disculpe.",
  ],
  sinTinta: [
    "Disculpe, se me acabó la tinta.",
    "Fíjese que no me queda tinta, disculpe.",
  ],
  sinOficio: [
    "Disculpe, mi máquina no copia tamaño oficio.",
    "Fíjese que oficio no me cabe en la copiadora.",
  ],
  sinTelefono: [
    "Disculpe, de esa compañía no hago recargas.",
    "Fíjese que solo tengo el teléfono de la otra compañía.",
  ],
  sinConsola: [
    "Disculpe, todavía no tengo esa consola.",
    "Fíjese que esa consola no la tengo, disculpe.",
  ],
  consolaOcupada: [
    "Disculpe, ahorita están todas ocupadas.",
    "Fíjese que están jugando en todas, disculpe.",
  ],
  sinSaldo: [
    "Disculpe, se me acabó el saldo.",
    "Fíjese que ahorita no tengo saldo, disculpe.",
  ],
  arruinada: [
    "Disculpe, se me arruinó la máquina.",
    "Fíjese que la máquina está arruinada, disculpe.",
  ],
  otro: ["Disculpe, ahorita no le puedo ayudar."],
};
export const IMPATIENT = [
  "¿Me van a atender?",
  "Ay, ¿qué pasó pues?",
  "¿Hay alguien?",
  "Púchica, qué tardado.",
  { u: "Como que desayunó tortuga...", v: "Como que desayunaste tortuga..." },
  { u: "Ando apurad{o}, fíjese...", v: "Ponete las pilas..." },
];
export const ANGRY_LEAVING = [
  "¡Ya me voy, pues!",
  "¡Qué mal servicio!",
  "¡Ni me atendieron!",
  "¡Qué mal, me voy!",
  "¡No vuelvo más!",
];
// The clerk, when the floor is very dirty.
export const DIRTY_LINES = [
  "¡Púchica, qué sucio está el piso por todas partes!",
  "Ya toca trapear...",
  "Este piso está hecho un chiquero.",
];

// Paying by card (at the register, with the bank's POS).
export const CARD_ASK = [
  { u: "¿Le puedo pagar con tarjeta?", v: "¿Te puedo pagar con tarjeta?" },
  { u: "¿Agarra tarjeta?", v: "¿Agarrás tarjeta?" },
  "¿Puedo pagar con tarjeta?",
];
export const CARD_OK = [
  "¡Claro, pase a la caja!",
  "¡Sí, cómo no! Pase a la caja.",
  "¡Con gusto! Venga a la caja.",
  "¡Claro que sí! Allá en la caja.",
  "¡Va pues! Pase por aquí, a la caja.",
];

// Charged too little by card: the customer leaves laughing, the clerk notices too late.
export const UNDERCHARGED = [
  "¡Jeje, gracias!",
  "¡Jajaja, gracias, adiós!",
  "¡Jiji, gracias!",
];
export const CLERK_MAJE = [
  "¡Ay, qué maje!",
  "¡Púchica, le cobré de menos!",
  { m: "¡Qué bruto soy!", f: "¡Qué bruta soy!" }, // { m, f }: by the clerk's gender (toClerk)
];

// With a jar of bobaloos on the counter, some take one on their way out (L2).
export const BOBALOO_PRICE = 2;
export const BOBALOO_LINES = [
  { u: "¡Ah, y deme un bobaloo!", v: "¡Ah, y dame un bobaloo!" },
  "Y un bobaloo, porfa.",
  { u: "¿Me vende un bobaloo?", v: "¿Me vendés un bobaloo?" },
];
export const STUDENT_BOBALOO_LINES = ["¿Me da un bobaloo, porfa?", "¿Y un bobaloo? Tengo dos lempiras."];

// Customer accepts fewer than they asked for (the shop didn't have enough).
export const PARTIAL_OK = [
  { u: "Bueno, deme esa.", v: "Bueno, dame esa." },
  { u: "Va, deme las que tenga.", v: "Va, dame las que tengás." },
  { u: "Ni modo, deme esas.", v: "Ni modo, dame esas." },
];

export const STILL_WAITING = [
  "¿Ya están mis copias?",
  "¿Cómo van mis copias?",
  "¿Ya me van a atender?",
  "¿Qué pasó con mis copias?",
  "Vaya jodincho ¿Qué pasó?",
];

// Students complain too, but politely: the clerk is a grown-up.
export const STUDENT_IMPATIENT = [
  "Disculpe... ¿me atiende?",
  "Con permiso, ¿me puede atender?",
  "Es que ya voy tarde...",
  "Disculpe, ¿ya me atiende?",
];
export const STUDENT_ANGRY_LEAVING = [
  "Mejor regreso otro día...",
  "Ya me tengo que ir, gracias...",
  "Ay, ya se me hizo tarde.",
  "Mejor voy a otro lado, gracias.",
];
export const STUDENT_STILL_WAITING = [
  "Disculpe, ¿ya están mis copias?",
  "¿Ya casi están?",
  "Disculpe, ¿cómo va lo mío?",
  "Con permiso, ¿ya está lo mío?",
];
// The complaint lines for this customer: students get the polite ones.
export const complaint = (customer, adult, student) =>
  customer?.student ? student : adult;

// Adults' requests: { u, v } for "usted" or "vos" (see VOS_GREETINGS); plain ones fit both.
const ITEM_TEMPLATES = [
  { u: "¿Tiene {item}?", v: "¿Tenés {item}?" },
  "Ocupo {item}, porfa.",
  { u: "Deme {item}, fíjese.", v: "Dame {item}, fijate." },
  { u: "¿Vende {item}?", v: "¿Vendés {item}?" },
  { u: "¿No tendrá {item}?", v: "¿No tendrás {item}?" },
];
// {copies} = "dos copias", {doc} = "la identidad", {sides} = " de los dos lados" or "".
const COPY_TEMPLATES = {
  bn: [
    { u: "¿Me saca {copies} de {doc}{sides}?", v: "¿Me sacás {copies} de {doc}{sides}?" },
    "Ocupo {copies} de {doc}{sides}, porfa.",
    { u: "Deme {copies} de {doc}{sides}, por favor.", v: "Dame {copies} de {doc}{sides}, porfa." },
  ],
  color: [
    "Ocupo {copies} a color de {doc}{sides}.",
    { u: "¿Me saca {copies} a color de {doc}{sides}?", v: "¿Me sacás {copies} a color de {doc}{sides}?" },
  ],
};
const TWO_SIDED = [" de los dos lados", " por ambos lados", " a doble cara"];
// Printing from the customer's USB (needs a PC and a printer). {pages} = "5 páginas".
const PRINT_TEMPLATES = {
  bn: [
    "Ocupo imprimir un trabajo, son {pages}.",
    { u: "¿Me imprime esto? Son {pages}.", v: "¿Me imprimís esto? Son {pages}." },
    "Traigo una memoria, ocupo imprimir {pages}.",
  ],
  color: [
    { u: "¿Me imprime unas fotos? Son {pages}.", v: "¿Me imprimís unas fotos? Son {pages}." },
    "Ocupo imprimir {pages} a color, porfa.",
  ],
};
// Scanning to the customer's USB (scanner + PC).
const SCAN_TEMPLATES = [
  { u: "¿Me escanea este documento? Son {pages}.", v: "¿Me escaneás este documento? Son {pages}." },
  "Ocupo escanear {pages} a mi memoria, porfa.",
  { u: "¿Me escanea estos papeles? Son {pages}.", v: "¿Me escaneás estos papeles? Son {pages}." },
];
// Spiral binding.
const BIND_TEMPLATES = [
  { u: "¿Me encuaderna este trabajo con espiral? Son {pages}.", v: "¿Me encuadernás este trabajo con espiral? Son {pages}." },
  "Ocupo encuadernar un trabajo con espiral, son {pages}.",
];
// Plotter: planos (blueprints) and lonas (banners).
const PLOT_TEMPLATES = {
  plano: [
    { u: "Ocupo imprimir {n}, fíjese.", v: "Ocupo imprimir {n}, fijate." },
    { u: "¿Me imprime {n}? Los traigo en la memoria.", v: "¿Me imprimís {n}? Los traigo en la memoria." },
  ],
  lona: [
    { u: "¿Me imprime una lona para un cumpleaños?", v: "¿Me imprimís una lona para un cumpleaños?" },
    "Ocupo una lona para mi negocio, porfa.",
  ],
};

// Students (school uniform): school supplies, homework printing and binding, copies for school.
// What the school asks for (not for a craft).
const NEEDS = [
  "libro-naturales",
  "libro-sociales",
  "libro-espanol",
  "mochila",
  "estuche",
  "geometrico",
  "compas",
];
const NEED_TEMPLATES = [
  "¿Tiene {item}? La profe nos pidió.",
  "¿Me vende {item}? Es para la escuela.",
  "Mi mami me mandó a comprar {item}.",
  "Ocupo {item} para el colegio.",
];
const STUDENT_ITEMS = [
  "cartulina-roja",
  "cartulina-azul",
  "cartulina-amarilla",
  "cartulina-verde",
  "cartulina-blanca",
  "papel-lustre",
  "foami",
  "crayolas",
  "pega",
  "resistol",
  "lapiz",
  "borrador",
  "sacapuntas",
  "regla",
  "tijera",
  "marcador",
  "cuaderno-espiral",
  "cuaderno-cosido",
  "folder",
  "crepe",
  "temperas",
  "pincel",
  "lapices-color",
  "plastilina",
  "silicon-barra",
  "pistola-silicon",
  "portaminas",
  "minas",
  "pluma-gel",
  "post-it",
  "folder-plastico",
  "calc-cientifica",
  ...NEEDS,
];
const STUDENT_ITEM_TEMPLATES = [
  "¿Me vende {item}? Es para la escuela.",
  "Deme {item}, es para una tarea.",
  "¿Tiene {item}? La profe nos pidió.",
];
// Craft materials can also be "for a maqueta" (a school model); pens and calculators can't.
const CRAFTS = [
  "cartulina-roja", "cartulina-azul", "cartulina-amarilla", "cartulina-verde", "cartulina-blanca",
  "papel-lustre", "foami", "crepe", "temperas", "pincel", "resistol", "pega", "tijera",
  "plastilina", "silicon-barra", "pistola-silicon", "lapices-color", "crayolas", "marcador",
];
const CRAFT_TEMPLATES = ["Ocupo {item} para una maqueta.", ...STUDENT_ITEM_TEMPLATES];
const STUDENT_PRINT_TEMPLATES = {
  bn: [
    "¿Me imprime la tarea? Son {pages}.",
    "Ocupo imprimir un trabajo del colegio, son {pages}.",
  ],
  color: [
    "¿Me imprime unas imágenes para la tarea? Son {pages}.",
    "Ocupo imprimir {pages} a color para la escuela.",
  ],
};
const STUDENT_BIND_TEMPLATES = [
  "¿Me encuaderna el trabajo del colegio con espiral? Son {pages}.",
  "Ocupo encuadernar la investigación con espiral, son {pages}.",
];
const STUDENT_COPY_TEMPLATES = [
  "Ocupo {copies} de {doc}, es para el colegio.",
  "¿Me saca {copies} de {doc}? Es para la matrícula.",
];
// Requests that only come once the shop can do them.
const ONLY_IF_CAN = ["internet", "recarga", "consola"];
const STUDENT_WEIGHTS = {
  raro: 3,
  internet: 25, // only with a ciber
  recarga: 8, // only with a recargas phone
  consola: 22, // only with a console station
  compra: 55,
  impresion: 20,
  encuadernado: 10,
  copia: 15,
};

function studentRequest(rand, canDo) {
  const entries = Object.entries(STUDENT_WEIGHTS).map(([t, w]) => [
    t,
    ONLY_IF_CAN.includes(t) && !canDo?.(t)
      ? 0
      : t !== "compra" && canDo?.(t)
        ? w * 2
        : w,
  ]);
  let roll = rand() * entries.reduce((s, [, w]) => s + w, 0);
  let type = "compra";
  for (const [t, w] of entries)
    if ((roll -= w) < 0) {
      type = t;
      break;
    }
  if (type === "raro") return oddRequest(rand, true, "usted", canDo);
  if (type === "recarga") return recargaRequest(rand, { student: true });
  if (type === "consola") return consolaRequest(rand, { student: true });
  if (type === "internet") return internetRequest(rand, true);
  if (type === "impresion") {
    const color = rand() < 0.4;
    const pages = between(1, 6, rand);
    const text = pick(
      STUDENT_PRINT_TEMPLATES[color ? "color" : "bn"],
      rand,
    ).replace("{pages}", pagesText(pages));
    return {
      type,
      color,
      pages,
      file: color ? "FOTOS" : "TRABAJO",
      text,
      student: true,
    };
  }
  if (type === "encuadernado") {
    const pages = between(10, 40, rand);
    return {
      type,
      pages,
      text: pick(STUDENT_BIND_TEMPLATES, rand).replace(
        "{pages}",
        pagesText(pages),
      ),
      student: true,
    };
  }
  if (type === "copia") {
    const doc = pick(["partida", "constancia"], rand);
    const qty = between(1, 3, rand);
    const text = pick(STUDENT_COPY_TEMPLATES, rand)
      .replace("{copies}", copiesText(qty))
      .replace("{doc}", ORIGINALS[doc].label);
    return {
      type,
      doc,
      color: false,
      twoSided: false,
      qty,
      text,
      student: true,
    };
  }
  const wanted = pick(STUDENT_ITEMS, rand);
  const good = GOODS.find((g) => g.id === wanted);
  const qty = between(1, good.max, rand);
  const item = qty === 1 ? good.one : good.many.replace("{n}", count(qty));
  return {
    type: "compra",
    item: good.id,
    qty,
    text: pick(
      NEEDS.includes(wanted) ? NEED_TEMPLATES : CRAFTS.includes(wanted) ? CRAFT_TEMPLATES : STUDENT_ITEM_TEMPLATES,
      rand,
    ).replace("{item}", item),
    student: true,
  };
}

// People who walk into a copy shop for anything. {name}: a neighbor. answers: what the clerk says.
export const ODD_REQUESTS = [
  {
    text: { u: "¿Venden baleadas? ¡Hágame dos con todo!", v: "¿Venden baleadas? ¡Haceme dos con todo!" },
    answers: [
      "¡Eso es aquí al ladito, donde Tita!",
      "No, pero ya me dio hambre...",
    ],
  },
  {
    text: { u: "¿Pollo chuco vende?", v: "¿Pollo chuco vendés?" },
    answers: ["Aquí solo fotocopias, fíjese.", "¡Ojalá! Pero no."],
  },
  {
    text: { u: "¿Sabe dónde es que vive {name}?", v: "¿Sabés dónde es que vive {name}?" },
    answers: [
      "Fíjese que no sé, disculpe.",
      "Por aquí no conozco a nadie así.",
    ],
  },
  {
    text: { u: "¿Me da chance de cargar el teléfono?", v: "¿Me das chance de cargar el teléfono?" },
    answers: [
      "Ay, no tengo dónde enchufarlo.",
      "Disculpe, están todos ocupados.",
    ],
  },
  {
    text: "¿Aquí pasa el bus para el centro?",
    answers: [
      "Ahí enfrente en la parada, vaya.",
      "Sí, pero en la parada, aquí no.",
    ],
  },
  {
    text: { u: "¿Me cambia un billete de quinientos?", v: "¿Me cambiás un billete de quinientos?" },
    answers: ["Uy no, no tengo tanto sencillo.", "¡Si ni eso hay en la caja!"],
  },
  {
    text: { u: "¿Vende recargas?", v: "¿Vendés recargas?" },
    recargas: true, // not asked once the shop has a recargas phone
    answers: ["Fíjese que recargas no.", "No, de eso no manejo."],
  },
];
// canDo: once the shop does recargas, nobody asks "¿Vende recargas?" as nonsense.
const oddRequest = (rand, student = false, register = "usted", canDo) => {
  const odd = pick(ODD_REQUESTS.filter((o) => !(o.recargas && canDo?.("recarga"))), rand);
  const name = pick(NAMES[rand() < 0.5 ? "mujer" : "hombre"], rand);
  return {
    type: "raro",
    text: voice(odd.text, register).replace("{name}", name),
    answer: pick(odd.answers, rand),
    ...(student && { student: true }),
  };
};

const copiesText = (n) => (n === 1 ? "una copia" : `${count(n)} copias`);

const pagesText = (n) => (n === 1 ? "una página" : `${count(n)} páginas`);
const planosText = (n) => (n === 1 ? "un plano" : `${count(n)} planos`);

// How often each kind of request shows up. Services the shop can do come twice as often.
// empastado (hard cover, like a thesis): needs the empastadora.
const WEIGHTS = {
  raro: 5,
  internet: 9, // only with a ciber
  recarga: 10, // only with a recargas phone
  consola: 4, // only with a console station (mostly kids ask)
  compra: 32,
  copia: 30,
  impresion: 14,
  escaneo: 8,
  encuadernado: 8,
  ploteo: 8,
  empastado: 3,
};
// {color}: the cover the customer wants (azul, negra, vino), always with gold letters.
const HARDCOVER_TEMPLATES = [
  { u: "¿Me empasta la tesis? Pasta dura {color}, porfa.", v: "¿Me empastás la tesis? Pasta dura {color}, porfa." },
  "Ocupo empastar mi tesis en pasta dura {color}, son {pages}.",
  { u: "¿Me hace un empastado {color} con letras doradas? Son {pages}.", v: "¿Me hacés un empastado {color} con letras doradas? Son {pages}." },
];
const COVER_COLORS = ["azul", "negra", "vino"];

function pickType(rand, canDo) {
  const entries = Object.entries(WEIGHTS).map(([t, w]) => [
    t,
    ONLY_IF_CAN.includes(t) && !canDo?.(t) ? 0 : canDo?.(t) ? w * 2 : w,
  ]);
  let roll = rand() * entries.reduce((s, [, w]) => s + w, 0);
  for (const [t, w] of entries) if ((roll -= w) < 0) return t;
  return "compra";
}

// A request: { type, text, ... }
//   compra:    { item: inventory id or null, qty }
//   copia:     { doc, color, twoSided, qty }
//   impresion: { color, pages, file }
//   escaneo:   { pages }
//   encuadernado: { pages } (spiral)
//   empastado: { pages, cover } (hard cover in 'azul' | 'negra' | 'vino'; needs the empastadora)
//   raro:      { answer } (nonsense a copy shop doesn't do: it can only be turned down)
//   internet:  { minutes, price } (data/ciber.js)
//   ploteo:    { kind: 'plano' | 'lona', qty, file }
// canDo(type): whether the shop has the machines for it (those come more often).
// student: a student's request (school things) instead of an adult's.
// register: "usted" | "vos", how this adult talks to the clerk (students always "usted").
export function randomRequest(
  rand = Math.random,
  canDo,
  { student = false, register = "usted" } = {},
) {
  if (student) return studentRequest(rand, canDo);
  const pick = (list, r) => voice(pickFrom(list, r), register); // this customer's way of talking
  const type = pickType(rand, canDo);
  if (type === "raro") return oddRequest(rand, false, register, canDo);
  if (type === "recarga") return recargaRequest(rand, { register });
  if (type === "consola") return consolaRequest(rand, { register });
  if (type === "internet") return internetRequest(rand, false, register);
  if (type === "escaneo") {
    const pages = between(1, 5, rand);
    return {
      type,
      pages,
      text: pick(SCAN_TEMPLATES, rand).replace("{pages}", pagesText(pages)),
    };
  }
  if (type === "empastado") {
    const pages = between(60, 150, rand);
    const color = pick(COVER_COLORS, rand);
    return {
      type,
      pages,
      cover: color,
      text: pick(HARDCOVER_TEMPLATES, rand)
        .replace("{pages}", pagesText(pages))
        .replace("{color}", color),
    };
  }
  if (type === "encuadernado") {
    const pages = between(10, 80, rand);
    return {
      type,
      pages,
      text: pick(BIND_TEMPLATES, rand).replace("{pages}", pagesText(pages)),
    };
  }
  if (type === "ploteo") {
    const kind = rand() < 0.6 ? "plano" : "lona";
    const qty = kind === "plano" ? between(1, 3, rand) : 1;
    const text = pick(PLOT_TEMPLATES[kind], rand).replace(
      "{n}",
      planosText(qty),
    );
    return {
      type,
      kind,
      qty,
      file: kind === "plano" ? "PLANOS" : "LONA",
      text,
    };
  }
  if (type === "compra") {
    let good = pick(
      GOODS.filter((g) => !g.kids),
      rand,
    );
    // Toner and plotter cartridges: only now and then (few have a copier or a plotter at home).
    if (good.rare && rand() > 0.3) good = pick(GOODS.filter((g) => !g.kids && !g.rare), rand);
    const qty = between(1, good.max, rand);
    const item = qty === 1 ? good.one : good.many.replace("{n}", count(qty));
    return {
      type: "compra",
      item: good.id,
      qty,
      text: pick(ITEM_TEMPLATES, rand).replace("{item}", item),
    };
  }
  if (type === "copia") {
    // IDs are copied front and back most of the time; other papers sometimes.
    const others = Object.keys(ORIGINALS).filter((d) => d !== "identidad");
    const doc = rand() < 0.3 ? "identidad" : pick(others, rand);
    const twoSided = rand() < (doc === "identidad" ? 0.8 : 0.2);
    const color = rand() < 0.3;
    const qty = twoSided ? between(1, 3, rand) : between(1, 15, rand);
    const text = pick(COPY_TEMPLATES[color ? "color" : "bn"], rand)
      .replace("{copies}", copiesText(qty))
      .replace("{doc}", ORIGINALS[doc].label)
      .replace("{sides}", twoSided ? pick(TWO_SIDED, rand) : "");
    return { type: "copia", doc, color, twoSided, qty, text };
  }
  const color = rand() < 0.35;
  const pages = between(1, 20, rand);
  const text = pick(PRINT_TEMPLATES[color ? "color" : "bn"], rand).replace(
    "{pages}",
    pagesText(pages),
  );
  return {
    type: "impresion",
    color,
    pages,
    file: color ? "FOTOS" : "TRABAJO",
    text,
  };
}

export const randomLine = (list, rand = Math.random) => pick(list, rand);

// A line as said by one customer: { u, v } picks "usted" or "vos" (whoever greets with "vos"
// keeps it, see VOS_GREETINGS), and {o} is the customer's own o or a ("apurado", "apurada").
// Lines that depend on the clerk's gender ({ m, f }) are picked after this (toClerk).
export const voice = (line, register = "usted") =>
  line && typeof line === "object" && "u" in line ? line[register === "vos" ? "v" : "u"] : line;
export function forCustomer(line, customer) {
  const l = voice(line, customer?.register);
  return typeof l === "string" ? l.replaceAll("{o}", customer?.body === "mujer" ? "a" : "o") : l;
}
export const registerOf = (greeting) => (VOS_GREETINGS.includes(greeting) ? "vos" : "usted");
export const randomGreeting = (rand = Math.random, { student = false } = {}) =>
  pick(student ? STUDENT_GREETINGS : GREETINGS, rand);
// Students get student names; some adults are "Don" / "Doña".
export const randomName = (
  body,
  rand = Math.random,
  { student = false } = {},
) => {
  // The story's regulars' names are reserved (data/story/characters.js).
  const free = (list) => list.filter((n) => !isReserved(n));
  if (student) return pick(free(STUDENT_NAMES[body]), rand);
  return rand() < ELDER_CHANCE
    ? pick(free(ELDER_NAMES[body]), rand)
    : pick(free(NAMES[body]), rand);
};
