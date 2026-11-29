# Drawing characters for the game

Characters are built from **layers** (body, hair, top, bottom, shoes, extras) stacked on top of each other.
You draw each layer as its own PNG, using a fixed set of **key colors**. A script turns the PNGs into code,
and the game recolors them for each character (skin tone, hair color, clothes colors).

The easiest way to start: open an existing file in `art-src/characters/`, save it under a new name, and edit it.

## 1. Sheet format

Every layer PNG is **64×128 px**: 4 columns × 4 rows of **16×32 frames**.

```
            col 0    col 1    col 2    col 3
            stand    step     stand    other step
row 0       down
row 1       right
row 2       up
row 3       left
```

Inside each 16×32 frame (same as your original sheets):

- Head: about rows 6–17 (the top of the head can go higher for big hair).
- Torso: rows 18–21. Legs: rows 22–25. Feet touch row 26.
- Shadow: rows 24–27. **Row 28 sits on the bottom edge of the floor tile.**
- Step frames (cols 1 and 3) move the head and torso **1 px down** (the walking bob).
- Col 2 is normally a copy of col 0.

## 2. Key colors

Draw **only** with these colors (load `docs/key-palette.gpl` in Aseprite, LibreSprite or GIMP).
The letter is what the color becomes in code.

| Role | Color | Meaning |
|------|-------|---------|
| `k` | `#171717` | outline / eyes |
| `w` | `#f8f8f8` | white (fixed) |
| `m` | `#c55552` | mouth (fixed) |
| `y` | `#eee29c` | gold: buckle, name tag (fixed) |
| `s` | `#e8d4b2` | skin |
| `S` | `#bfa787` | skin shadow |
| `g` | `#8a6248` | hair highlight |
| `h` | `#6a4834` | hair |
| `j` | `#553a2c` | hair mid shadow |
| `H` | `#432e27` | hair shadow |
| `t` | `#c43c3c` | top |
| `T` | `#882e2e` | top shadow |
| `U` | `#681c1c` | top dark |
| `c` | `#f2e6d0` | top collar / trim |
| `b` | `#5586b9` | bottom light |
| `B` | `#65659b` | bottom |
| `n` | `#3d3d6b` | bottom shadow |
| `l` | `#946939` | belt |
| `L` | `#6b4a26` | belt shadow |
| `z` | `#e0e0e0` | shoes |
| `Z` | `#9a9a9a` | shoes shadow |

- **Shadow:** any semi-transparent pixel becomes the soft shadow (keep it in the `body` layer).
- **Fixed** colors look the same on every character. All others are swapped per character,
  so pick the role by *meaning* (e.g. a red shirt is still drawn with the "top" colors).
- No anti-aliasing, no other colors. The script stops and tells you the pixel position of any color it doesn't know.

## 3. Layers and file names

Save files in `art-src/characters/` named `<layer>-<type>.png`:

| Layer | Examples | Notes |
|-------|----------|-------|
| `body` | `body.png` | Bald head, face, neck, arms, hands, shadow. Shared by everyone. |
| `face-*` | `face-mujer.png` | Small extras on the face (mouth). |
| `shoes-*` | `shoes-tenis.png` | Hidden under skirts. |
| `bottom-*` | `bottom-jeans.png`, `bottom-falda.png` | Pants, skirts, belt. |
| `top-*` | `top-polo.png`, `top-blusa.png` | Shirts. Drawn over the bottom (untucked). |
| `extra-*` | `extra-gafete.png` | Name tags, glasses, bags. |
| `hair-*` | `hair-cola.png` | Drawn last, over everything. |

They are stacked in that order (body first, hair last). Only draw the pixels that belong to the layer.
Everything else stays transparent. A layer must line up with `body.png` (open it as a reference layer in your editor).

## 4. Convert

```sh
npm run sheet                                        # converts every PNG in art-src/characters
npm run sheet -- art-src/characters/hair-afro.png    # converts one file
```

This writes `src/art/characters/parts/<name>.js` and updates `parts/index.js`. Don't edit those by hand.

## 5. Use it in the game

- A new type (e.g. `hair-afro`) can be used right away in a look: `hair: 'afro'`.
- To let random customers use it, add it to `STYLES` in `src/art/characters/looks.js`.
- New colors (e.g. a new shirt color) also go in `looks.js`: no drawing needed.
