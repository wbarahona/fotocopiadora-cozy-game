# Fotocopiadora (cozy game)

Cozy tap/swipe pixel-art game for mobile, in portrait, made for playing on the commute.

## Workflow (mandatory)
- Plan first: write and discuss a plan before writing any code.
- We review the plan together. Ask questions whenever something is unclear.
- Start work only after all questions are answered and the user explicitly agrees.
- Keep replies and questions short and concise.

## Game direction
- Language: all UI text and all character speech (ambient speech bubbles for the customer, the clerk, etc.) in **Honduran Spanish**.
- Setting: the interior of a small photocopy shop.
- Camera: top-down 3/4 view (classic handheld RPG style). Characters move tile by tile.
- Art: original pixel art only. The style can be inspired by handheld RPGs, but sprites, tiles and characters are never copied from or traced over existing games.

## Tech
- Vite + vanilla JS, a single `<canvas>` with a fixed logical width of 192px (12 tiles) that scales up to the viewport with `image-rendering: pixelated`.
- 16×16 tiles; character frames are 16×32 (feet on their tile, head overlaps the tiles above). The player is the clerk (male body for now; gender selection later).
- Characters share one prefab (`src/entities/character.js`). Their sprites are layers (body, hair, top, bottom, shoes, extras) stacked and recolored per "look" (`src/art/characters/looks.js`, `randomLook()` for customers). Clothes are modern-day.
- Controls: tap a tile to walk there (marker shows the target). No swipe.
- Collision: walls, all furniture and other characters block (`world.isBlocked`). Paths use `src/world/pathfinding.js` (shortest, fewest turns, re-routes when blocked; unreachable → closest spot).
- Objects in `shop.js` have `interactable` and `use` (sides they're used from). Tapping one walks to the nearest usable side, faces it and fires `onInteract(character, object)` in `game.js` (the hook for bubbles/actions).
- Environment art is drawn in code: sprites are grids of palette characters (`src/art/palette.js`), built with `rows()` or `paint()` from `src/engine/sprite.js`.
- Character art comes from the user's layer PNGs in `art-src/characters/` (key palette in `src/art/characters/key.js`), converted to code with `npm run sheet` (`scripts/sheet-to-code.mjs`). Never edit `src/art/characters/parts/` by hand; edit the PNG and re-run. How to draw them: `docs/drawing-guide.md`.
- Rooms are data (`src/world/shop.js`): a tile map plus objects with footprints, drawn Y-sorted.
- Shop layout: clerk area rows 3–4, counter row 5 (wooden register `caja` + 3 glass display cases `vitrina-*`), customer area rows 6–12 (kept roomy for future upgrades). Display cases have `slots` (`item: null` = empty) for goods customers will buy.
- 1rem = 10px (`html { font-size: 10px }`). Use rems in CSS.
- Font: mac's Minecraft (`public/fonts/MacsMinecraft-{Regular,Bold}.ttf`, OFL), family `MacsMinecraft`. **All text (UI, signs, speech) uses this font**, never another font or a hand-made bitmap font. Native size is 8px (use multiples of 8). It covers ñ, accents, ¿ and ¡.
- In the canvas, draw text with `textSprite()` / `drawText()` from `src/engine/text.js` (crisp, no anti-aliasing).
- Engine code lives in `src/engine/`, game code in `src/`.
