# Fotocopiadora (cozy game)

Cozy tap/swipe pixel-art game for mobile, in portrait, made for playing on the commute.

## Workflow (mandatory)
- Plan first: write and discuss a plan before writing any code.
- We review the plan together. Ask questions whenever something is unclear.
- Start work only after all questions are answered and the user explicitly agrees.
- Keep replies and questions short and concise.

## Game direction
- Language: all UI text and all character speech (ambient speech bubbles for the customer, the clerk, etc.) in **Honduran Spanish**.
- Vocabulary (user-confirmed): "tape" (not "tirro"), "pluma" (not "lapicero"), "grapadora" (not "engrapadora"). Also fine: fólder, sobre manila, cartulina, papel bond, cuaderno, grapas, resistol, borrador, sacapuntas, marcador, clips; copias de la identidad, imprimir, escanear, copia a color, empastar. When unsure of a regional word, ask the user.
- Setting: the interior of a small photocopy shop.
- Camera: top-down 3/4 view (classic handheld RPG style). Characters move tile by tile.
- Art: original pixel art only. The style can be inspired by handheld RPGs, but sprites, tiles and characters are never copied from or traced over existing games.

## Tech
- Vite + vanilla JS, a single `<canvas>` with a fixed logical width of 192px (12 tiles) that scales up to the viewport with `image-rendering: pixelated`.
- 16×16 tiles; character frames are 16×32 (feet on their tile, head overlaps the tiles above). The player is the clerk (male body for now; gender selection later).
- Characters share one prefab (`src/entities/character.js`). Their sprites are layers (body, hair, top, bottom, shoes, extras) stacked and recolored per "look" (`src/art/characters/looks.js`, `randomLook()` for customers). Clothes are modern-day.
- Controls: tap a tile to walk there (marker shows the target). No swipe.
- Collision: walls, all furniture and other characters block (`world.isBlocked`). Paths use `src/world/pathfinding.js` (shortest, fewest turns, re-routes when blocked; unreachable → closest spot).
- Characters can talk: `character.say(text, seconds | null)` shows a speech bubble that follows the head (`src/entities/bubble.js`). Lines live in `src/data/dialogue.js`.
- Customers (`src/entities/customer.js`) enter from `SHOP.entrance`, greet right away, walk to the front of a glass display case (never the register) and state a request (copy job or an item, even ones the shop doesn't have yet). The request bubble lasts 4 s. Tapping a waiting customer (anywhere on their body) hides their bubble and sends the clerk across the counter from them; on arrival `onHelp(clerk, customer)` fires in `game.js` (hook for serving).
- Helping (in `game.js`): `onHelp` opens the help card (`src/ui/helpCard.js`: name, request, Aceptar/Rechazar). Purchases → inventory list (wrong item shakes, right one shows Vender; taps outside the card are blocked). Copy jobs → card stays, world taps work, tap the copier → copier minigame (`src/minigames/copier.js`), then tap the customer to get paid. Minigame: original snaps to the glass's top-left corner; one-sided = all copies in one pass; two-sided = per copy: front pass, open lid, tap to flip, back pass, open lid, original returns for the next copy. Services (print/scan/bind/photos) can't be accepted yet (future copier upgrades). Then thanks, clerk thanks back, customer leaves by the door; the next customer comes 5 s later (one at a time).
- Copy originals (`ORIGINALS` in catalog.js): identidad (card), recibo (media carta), constancia/carta/partida (carta), contrato/escritura (oficio). Price per copy per side by size: media carta L1/L5, carta L2/L10, oficio L3/L15 (B/N / color); two-sided ×2 (`copyJobPrice`). IDs are usually two-sided; two-sided jobs ask for 1–3 copies. Customers say two-sided as "de los dos lados", "por ambos lados" or "a doble cara".
- Time of day (`src/world/clock.js`): shift 8:00 a. m.–8:00 p. m., 1 game hour = 1 real minute; no new customers after 7:30 p. m.; at 8 p. m. (shop empty) a "Cerrado" card (`src/ui/closedCard.js`) shows the day's earnings and opens the next day. Top bar HUD (`src/ui/hud.js`): time, day, money. Dev URL params (`src/devParams.js`): `?speed=N` (clock only, 0.1–1000) and `?hour=H` (start time, 8–20).
- Lighting (`src/world/lighting.js`): keyframes per hour (amanecer 8–9, día 9–16:30, atardecer 16:30–18, noche 18–20) blend ambient, sky, trees and sunlight. A light map (ambient + stepped pixel-art lights, clipped to the room) multiplies the world; UI (bubbles, card, HUD, marker) is drawn after lighting. Light actors live in `SHOP.lights`: daylight cones from the single front door and the two front windows beside it, back-window patch, ceiling tubes (on from 5:45 p. m.; at night they light the whole shop with one even indoor light, no glow circles; the doorway keeps the outside light). The window sky is painted behind a see-through frame; it stays bright (emissive).
- Street view (`src/street/`): the shop's block on "27 Calle" (lots on top: shop, 3 vacant lots, "Baleadas Tita"; road with túmulo and a small blue bus-stop sign where people queue; two street lamps right beside the shop and Baleadas Tita; continuous power lines across the whole block; 5 painted houses below). Drag sideways to scroll. Toggle with the bottom-left button ("Calle" / "Tienda", hidden while serving). Bottom-right: "Surtir" (re-supply; placeholder until the restock mechanic is planned), shop view only. **Street view stops time**: the clock and the shop pause; the street keeps its life (pedestrians, taxis, cars, pickups, the repainted school bus that stops at the parada; vehicles keep to the right, slow at the túmulo and keep their distance). Same day/night lighting: sodium street lamps, headlights/taillights, lit windows, comedor and the shop's open door. Art in `src/street/art.js` (vehicles in 3/4: roof from above + the side facing the camera; trees: trunk + irregular leaf clumps; the shop front has a single door and two barred windows, matching the interior). Signs never shrink the font: they get bigger boards or two lines instead. Future: expansion onto the vacant lots.
- Economy: `src/data/catalog.js` (prices in lempiras, starting stock, goods customers ask for), state in `src/state.js` (money starts at L 100), HUD in `src/ui/hud.js`. Restocking comes later.
- Requests are data (`randomRequest()` in `src/data/dialogue.js`): `{ type: 'compra' | 'copia' | 'servicio', item, qty, color, text }`, always with a quantity. Customers can be men or women, with Honduran names.
- Customer looks follow `STYLES` in `looks.js`: men get short/buzz hair, t-shirt or polo, jeans; women get long hair or ponytail, blouse/t-shirt/polo, jeans or skirt (user's requirement: keep presentation conventional for each gender).
- Rejecting: the clerk apologizes with the reason (`CLERK_SORRY`: noVende, agotado, insuficiente, servicio, otro), then the customer answers and leaves.
- Patience: counts at the counter, pauses once the job is accepted; at 20 s angry mark + impatient line, at 40 s angry line and they leave.
- Item art in `src/art/items.js`: 8×8 icons (sell list), minis drawn inside display cases (`shows` in `shop.js`) in proportion to stock (`capacity` = full display).
- `game.inspect()` exposes state for tests/dev tools.
- Objects in `shop.js` have `interactable` and `use` (sides they're used from). Tapping one walks to the nearest usable side, faces it and fires `onInteract(character, object)` in `game.js` (the hook for bubbles/actions).
- Environment art is drawn in code: sprites are grids of palette characters (`src/art/palette.js`), built with `rows()` or `paint()` from `src/engine/sprite.js`.
- Character art comes from the user's layer PNGs in `art-src/characters/` (key palette in `src/art/characters/key.js`), converted to code with `npm run sheet` (`scripts/sheet-to-code.mjs`). Never edit `src/art/characters/parts/` by hand; edit the PNG and re-run. How to draw them: `docs/drawing-guide.md`.
- Rooms are data (`src/world/shop.js`): a tile map plus objects with footprints, drawn Y-sorted.
- Shop layout: clerk area rows 3–4, counter row 5 (wooden register `caja` + 3 glass display cases `vitrina-*`), customer area rows 6–12 (kept roomy for future upgrades). Display cases have `slots` (`item: null` = empty) for goods customers will buy.
- 1rem = 10px (`html { font-size: 10px }`). Use rems in CSS.
- Font: mac's Minecraft (`public/fonts/MacsMinecraft-{Regular,Bold}.ttf`, OFL), family `MacsMinecraft`. **All text (UI, signs, speech) uses this font**, never another font or a hand-made bitmap font. Native size is 8px (use multiples of 8). It covers ñ, accents, ¿, ¡ and “ ”, but **not "/" or "…"** (write "de" / "..." instead).
- In the canvas, draw text with `textSprite()` / `drawText()` from `src/engine/text.js` (crisp, no anti-aliasing).
- Engine code lives in `src/engine/`, game code in `src/`.
