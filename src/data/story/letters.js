// Tía Lidia's letters from Houston (PLAN-prologo.md): the cartero brings one at the start of the
// second and third trimesters, one in December and the last one the morning after the year. Each letter: an
// opening, a paragraph by the shop's fame (karma tier at the moment it arrives), lines about what
// was lived (story ctx: flags and the choices made) and a closing. `gift`: lempiras that come with
// it (not the day's earnings). Never religious, never about anyone's parents.
//
// text(c, { shop, o, mijo }): c = story ctx ({ flags, tier, done }) with the tier it arrived with;
// o = the clerk's o or a, mijo = "mijo" or "mija". Returns paragraphs.

const lived = (c, id, choice) =>
  choice ? c.done[id] === choice : Boolean(c.done[id]) && c.done[id] !== "skip";

export const LETTERS = [
  {
    id: "llegue",
    day: 21,
    title: "Ya llegué",
    text: (c, { shop, o, mijo }) => [
      `Querid${o} ${mijo}:`,
      "Le escribo desde Houston. Aquí hace un frío que ni le cuento, y la comida no sabe a nada: ni una baleada decente. Mi hija por ahora me tiene cuidando a los nietos y a dos niños de una vecina, así que no me aburro.",
      {
        buena: `Fíjese que me habló Marta por teléfono (usted sabe cómo es) y me dijo que en ${shop} lo atienden a uno bien bonito. Se me salieron las lágrimas, ${mijo}.`,
        normal:
          "Me habló Marta por teléfono. Dice que la tienda sigue abierta y que usted le pone ganas. Así se empieza.",
        mala: "Me habló Marta por teléfono... y me dijo unas cosas que no me gustaron. Yo sé que cuesta, pero la gente del barrio es la que nos da de comer. Trátemela bien.",
      }[c.tier],
      lived(c, "kevin-fiado", "fiar") &&
        "¿Así que le fió al cipote de los útiles? Yo hacía lo mismo. Casi siempre pagan.",
      lived(c, "nando-dibujos", "regalar") &&
        "Y qué bueno que le ayuda a Nando. Ese muchacho es más inteligente que todos nosotros juntos, nomás que la vida lo trató feo.",
      lived(c, "lic-identidad", "sacar") &&
        "Ah, y cuidado con el Licenciado. A mí también me quiso enredar en sus cosas.",
      "Saludos a Tita. Ahí nos vamos escribiendo.",
      `Su tía que l${o} quiere, Lidia.`,
    ],
  },
  {
    id: "remesa",
    day: 41,
    title: "Pa' que compre papel",
    gift: 1000,
    text: (c, { mijo, o }) => [
      `Querid${o} ${mijo}:`,
      "Ya me acostumbré un poquito a esta ciudad inmensa, pero todavía no me hallo en los buses de aquí. Me da miedo perderme. Yo le ayudo a mi hija en su trabajo de limpieza, y mejor ella me lleva en el carro.",
      "Mire, conseguí ahorrar un poquito y " +
        {
          buena:
            "le mando mil lempiras. No es préstamo ni nada: es porque me tiene orgullosa. Cómprese algo bueno pa' la tienda.",
          normal:
            "le mando mil lempiras pa' que compre papel o lo que ocupe. Úselos bien.",
          mala: `le mando mil lempiras. Ojalá esté atendiendo bien a la gente, ${mijo}, porque eso no se compra con pisto.`,
        }[c.tier],
      lived(c, "nando-empaste", "defender") &&
        "Me contó Tita que usted defendió a Nando cuando se le rieron. Así se hace.",
      lived(c, "estelita-matricula") &&
        "¡Y la Estelita ya va pa' la universidad! Cómo pasa el tiempo.",
      lived(c, "marta-cobro", "perdonar") &&
        "Lo de Marta... usted tiene buen corazón. Ella no lo va a olvidar.",
      "Cuídese mucho. Coma bien.",
      "Su tía, Lidia.",
    ],
  },
  {
    id: "navidad",
    day: 74, // 6 December
    title: "Navidad lejos",
    text: (c, { mijo, o }) => [
      `Querid${o} ${mijo}:`,
      "Ya viene diciembre y no voy a poder ir. Aquí no hay tamales, ni torrejas, ni pólvora, ni nada. Bueno, pólvora sí hay, pero no es lo mismo.",
      {
        buena: `Pero me dicen que la tienda ya es otra cosa, que hasta de otras colonias llegan. Aquí ya le conté a todo mundo que mi sobrin${o} tiene su propio negocio. Siga así.`,
        normal:
          "Me dicen que la tienda va despacito, pero va. Ya casi se cumple el año.",
        mala: `Me dijeron que hay gente que ya no entra a la tienda. Todavía tiene tiempo de componerla. Un año, ${mijo}, no se le olvide.`,
      }[c.tier],
      lived(c, "inspector", "multa") &&
        "¿Y eso de la alcaldía? Ya me contaron. Aléjese de ese Licenciado, por favor.",
      lived(c, "nando-suiza", "ayudar") &&
        "¿Es cierto que Nando mandó ese su aparato raro pa' Suiza? ¡Ojalá le resulte!",
      lived(c, "kevin-fiado") &&
        "Dígale al cipote Kevin que le deseo suerte en su graduación.",
      "Cómase un rico tamal de pollo por mí. Abrácemela a Tita.",
      "Su tía, Lidia.",
    ],
  },
  {
    id: "unAno",
    day: 81, // the morning after the year, after its last front page
    title: "Un año",
    text: (c, { shop, mijo, o }) => [
      `Querid${o} ${mijo}:`,
      "Ya se cumplió el año. ¿Se acuerda lo que le dije en el aeropuerto?",
      {
        buena: `Esto es suyo de verdad. Y no lo digo yo: lo dice todo el barrio. Usted hizo de ${shop} algo mejor de lo que yo la tuve. Estoy orgullosa.`,
        normal: `Camina, ${mijo}. Despacio, con sus tropiezos, pero camina. La tienda es suya.`,
        mala: "La tienda es suya, porque se lo prometí. Pero acuérdese de algo: el negocio no son las máquinas, es la gente. Todavía está a tiempo.",
      }[c.tier],
      (c.flags.nandoHelps ?? 0) >= 1 &&
        "Y lo de Nando salió hasta en el periódico de aquí. Usted fue de los pocos que le creyó.",
      "Un día de estos voy de visita. Guárdeme una baleada.",
      `Su tía que l${o} quiere, Lidia.`,
    ],
  },
];
export const LETTER = Object.fromEntries(LETTERS.map((l) => [l.id, l]));

// The paragraphs of a letter for this clerk and shop. tier: the fame it arrived with.
export function letterText(letter, c, { shop, gender, tier = c.tier }) {
  const o = gender === "f" ? "a" : "o";
  return letter
    .text({ ...c, tier }, { shop, o, mijo: `mij${o}` })
    .filter(Boolean);
}
