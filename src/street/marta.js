// Doña Marta (the story's neighborhood gossip) lives in the last house on the right. Mornings
// (8–10) and late afternoons (4–6) she comes out from under her roof into the yard, waters the
// bush by the front wall with the same watering can the clerk uses on the shop's plant, and goes
// back in under the roof (drawn again over her, no fading: the 3/4 view hides her). Tap her: a
// bit of gossip about the copy shop, by its fame (karma tier). Not there while she's visiting the shop.
import { createCharacter } from "../entities/character.js";
import { drawSprite } from "../engine/sprite.js";
import { PALETTE } from "../art/palette.js";
import { WATERING_CAN, SPARKLE } from "../art/chores.js";
import { CHARACTERS } from "../data/story/characters.js";
import { sfx } from "../audio/audio.js";

const T = 16;
const HOUSE = { x: 17 * T, y: 11 * T }; // her house's top-left (the fifth house, under Baleadas Tita)
const COL = 18; // she walks straight up and down this column
const INSIDE = { x: COL, y: 14, face: "up" }; // under the roof, out of sight
const BY_BUSH = { x: COL, y: 11, face: "left" }; // in the yard, beside the bush
const BUSH = { x: HOUSE.x + 3, y: HOUSE.y + 8, w: 16 }; // HOUSE_PLANTS[4] in street/art.js
const WINDOWS = [
  [8, 10],
  [16, 18],
]; // game hours she waters in
const WATER_TIME = 3.2; // two of the clerk's waterings
const LINES = {
  buena: [
    "Dicen que en las copias atienden bien.",
    "Mi comadre dice que en las copias la trataron re bien.",
    "Esa fotocopiadora va para arriba, ¡qué bueno!",
  ],
  normal: [
    "Dicen que en las copias ni fu ni fa...",
    "¿Ya supo? La vecina se compró tele nueva.",
    "Ay, este calor... hasta las matas sudan.",
  ],
  mala: [
    "Fíjese que dicen que en esas copias cobran caro...",
    "Yo no digo nada, pero la gente habla de esas copias.",
    "Uy, mejor ni le cuento lo que dicen de las copias.",
  ],
};
const ANY = [
  "¡Ay, mis maticas!",
  "Hay que regar temprano, si no el sol se las come.",
];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// clock: the game's clock (hours, day). state(): { home, tier }: home false while she's in the shop.
// rainy(): raining or the ground still wet: the rain watered her plant, she stays in.
export function createMarta({ clock, state, rainy = () => false }) {
  const world = {
    isBlocked: (x, y) => !(x === COL && y >= BY_BUSH.y && y <= INSIDE.y),
  };
  const marta = createCharacter({
    look: CHARACTERS.donaMarta.look,
    ...INSIDE,
    facing: "up",
    world,
    stepTime: 0.55,
  });
  let stage = "in"; // 'in' | 'out' (walking to the bush) | 'water' | 'back' (walking in)
  let wait = 4 + Math.random() * 10; // after a window opens, before she comes out
  let done = ""; // the day and window she already watered in
  let t = 0;
  let time = 0;
  const sparkles = []; // { t }

  const windowNow = () =>
    WINDOWS.findIndex(([a, b]) => clock.hours >= a && clock.hours < b);

  function update(dt) {
    time += dt;
    marta.update(dt);
    for (const s of [...sparkles])
      if ((s.t -= dt) <= 0) sparkles.splice(sparkles.indexOf(s), 1);
    if (stage === "in") {
      const w = windowNow();
      const key = `${clock.day}-${w}`;
      if (w < 0 || done === key || !state().home || rainy() || (wait -= dt) > 0) return;
      done = key;
      stage = "out";
      marta.goTo([BY_BUSH], () => {
        marta.face("left");
        stage = "water";
        t = WATER_TIME;
        sfx("water");
      });
    } else if (stage === "water") {
      const half = t > WATER_TIME / 2;
      t -= dt;
      if (half && t <= WATER_TIME / 2) sfx("water");
      if (t > 0) return;
      sparkles.push({ t: 0.9 });
      sfx("sparkle");
      if (Math.random() < 0.5) marta.say(pick(ANY), 2.2);
      stage = "back";
      t = 1.4; // a look at her plant before going in
    } else if (stage === "back" && !marta.busy) {
      if ((t -= dt) > 0) return;
      marta.goTo([INSIDE], () => {
        stage = "in";
        wait = 4 + Math.random() * 10;
      });
      t = Infinity;
    }
  }

  // A tap on her (while she's out): gossip about the shop.
  function tap(wx, wy) {
    if (stage === "in") return false;
    const { px, py } = marta.pixel();
    if (wx < px || wx >= px + T || wy < py - T || wy >= py + T) return false;
    marta.say(pick(LINES[state().tier] ?? LINES.normal), 2.8);
    return true;
  }

  // The clerk's can in her hands, tipped over the bush beside her, pouring into its middle.
  function drawWatering(ctx, cam) {
    const { px, py } = marta.pixel();
    const cx = cam.x + BUSH.x + BUSH.w / 2;
    const soil = cam.y + BUSH.y + 8;
    const can = {
      x: cam.x + px - 9,
      y: cam.y + py + 1 + (Math.floor(time * 4) % 2),
    };
    const tip = can.y + 10;
    for (let i = 0; i < 5; i++) {
      const k = (time * 2.2 + i / 5) % 1;
      ctx.fillStyle = i % 2 ? PALETTE.c : PALETTE.w;
      ctx.fillRect(
        Math.round(can.x - 3 * Math.sqrt(k)),
        Math.round(tip + k * (soil - tip - 1)),
        2,
        2,
      );
    }
    ctx.fillStyle = PALETTE.c;
    ctx.fillRect(cx - 2 + (Math.floor(time * 8) % 2) * 3, soil, 1, 1); // splash on the leaves
    drawSprite(ctx, WATERING_CAN, can.x, can.y);
  }

  return {
    update,
    tap,
    get y() {
      return marta.pixel().py + T;
    },
    // roof: her house's roof-only sprite, drawn again over her so she walks in under it.
    draw(ctx, cam, roof) {
      if (stage === "in" && !marta.busy) return;
      marta.draw(ctx, cam);
      drawSprite(ctx, roof, cam.x + HOUSE.x, cam.y + HOUSE.y);
      if (stage === "water") drawWatering(ctx, cam);
      for (const s of sparkles)
        drawSprite(
          ctx,
          SPARKLE[Math.floor(s.t * 8) % 2],
          cam.x + BUSH.x + 5,
          cam.y + BUSH.y + 2 - Math.round((0.9 - s.t) * 6),
        );
    },
    drawBubble: (ctx, cam, width) =>
      stage !== "in" && marta.drawBubble(ctx, cam, width),
    inspect: () => ({ stage, tile: marta.tile, done }),
  };
}
