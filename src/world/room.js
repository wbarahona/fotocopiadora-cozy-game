import { drawSprite } from '../engine/sprite.js'
import * as T from '../art/tiles.js'

export const TILE = 16

// Tile legend: '.' floor, T/W back wall (upper/lower), L/R side walls,
// B bottom wall, D doorway (1 tile), V front window (2 tiles). Everything except floor is solid.
function tileSprite(rows, x, y) {
  switch (rows[y][x]) {
    case '.': return (x + y) % 2 ? T.FLOOR_B : T.FLOOR_A
    case 'T': return T.WALL_TOP
    case 'W': return T.WALL_LOW
    case 'L': return T.WALL_SIDE_L
    case 'R': return T.WALL_SIDE_R
    case 'B': return T.WALL_BOTTOM
    case 'D': return T.DOOR
    case 'V': return rows[y][x - 1] === 'V' ? T.FRONT_WINDOW_R : T.FRONT_WINDOW_L
  }
  throw new Error(`room: unknown tile "${rows[y][x]}" at ${x},${y}`)
}

export function createRoom(def) {
  const { tiles } = def
  const cols = tiles[0].length
  const rowsCount = tiles.length
  const solid = tiles.map((r) => [...r].map((ch) => ch !== '.'))
  const objectAtTile = new Map() // tile -> objects on it (last one wins: e.g. a PC on a counter)

  // Keeps getters (like a machine's rattling dy), which spreading would freeze.
  const withDefaults = (o) => Object.defineProperties({ w: 1, h: 1, solid: true, interactable: false, use: [], decor: [] }, Object.getOwnPropertyDescriptors(o))
  const place = (o, on) => {
    for (let j = 0; j < o.h; j++)
      for (let i = 0; i < o.w; i++) {
        const key = `${o.x + i},${o.y + j}`
        if (o.solid) solid[o.y + j][o.x + i] = on
        const list = objectAtTile.get(key) ?? []
        objectAtTile.set(key, on ? [...list, o] : list.filter((other) => other !== o))
      }
  }
  const objects = def.objects.map(withDefaults)
  for (const o of objects) place(o, true)

  const inBounds = (x, y) => x >= 0 && y >= 0 && x < cols && y < rowsCount

  return {
    cols,
    rows: rowsCount,
    pixelWidth: cols * TILE,
    pixelHeight: rowsCount * TILE,
    objects,
    inBounds,
    // Objects added while playing (e.g. delivery boxes).
    addObject(o) {
      const obj = withDefaults(o)
      objects.push(obj)
      place(obj, true)
      return obj
    },
    removeObject(obj) {
      objects.splice(objects.indexOf(obj), 1)
      place(obj, false)
    },
    isSolid: (x, y) => !inBounds(x, y) || solid[y][x],
    isDoor: (x, y) => inBounds(x, y) && tiles[y][x] === 'D',
    objectAt: (x, y) => objectAtTile.get(`${x},${y}`)?.at(-1) ?? null,

    // Free tiles next to an object on the sides it can be used from,
    // each with the direction to face it: [{ x, y, face }].
    accessTiles(o) {
      const tiles = []
      for (const side of o.use) {
        if (side === 'down') for (let i = 0; i < o.w; i++) tiles.push({ x: o.x + i, y: o.y + o.h, face: 'up' })
        if (side === 'up') for (let i = 0; i < o.w; i++) tiles.push({ x: o.x + i, y: o.y - 1, face: 'down' })
        if (side === 'left') for (let j = 0; j < o.h; j++) tiles.push({ x: o.x - 1, y: o.y + j, face: 'right' })
        if (side === 'right') for (let j = 0; j < o.h; j++) tiles.push({ x: o.x + o.w, y: o.y + j, face: 'left' })
      }
      return tiles.filter((t) => inBounds(t.x, t.y) && !solid[t.y][t.x])
    },

    // Floor, walls and flat decorations (signs, mats) — drawn under everything.
    // underDecals(ctx, cam): drawn after tiles, before decals (e.g. the sky behind the window).
    drawBase(ctx, cam, underDecals) {
      for (let y = 0; y < rowsCount; y++)
        for (let x = 0; x < cols; x++) drawSprite(ctx, tileSprite(tiles, x, y), cam.x + x * TILE, cam.y + y * TILE)
      underDecals?.(ctx, cam)
      for (const d of def.decals) drawSprite(ctx, d.sprite, cam.x + d.x, cam.y + d.y)
    },

    // Objects are bottom-aligned to their footprint, so tall ones overlap the row above.
    sortY: (o) => (o.y + o.h) * TILE,
    // Top-left screen pixel of an object's sprite.
    // sprite: fixed, or o.getSprite() for objects that change (a printer printing). dy lifts things onto a counter.
    spriteOf: (o) => o.getSprite?.() ?? o.sprite,
    objectPixel(o, cam) {
      return { x: cam.x + o.x * TILE, y: cam.y + (o.y + o.h) * TILE - this.spriteOf(o).length + (o.dy ?? 0) }
    },
    // drawContents(ctx, o, x, y): optional extra drawing on top (e.g. goods in a display case).
    drawObject(ctx, o, cam, drawContents) {
      const { x, y } = this.objectPixel(o, cam)
      drawSprite(ctx, this.spriteOf(o), x, y)
      for (const d of o.decor) drawSprite(ctx, d.sprite, x + d.dx, y + d.dy)
      drawContents?.(ctx, o, x, y)
    },

    // Things above the characters (ceiling fan).
    drawCeiling(ctx, cam, time) {
      for (const c of def.ceiling) {
        const frame = c.frames[Math.floor(time / c.frameTime) % c.frames.length]
        ctx.globalAlpha = c.alpha
        drawSprite(ctx, frame, cam.x + c.x - frame[0].length / 2, cam.y + c.y - frame.length / 2)
        ctx.globalAlpha = 1
      }
    },
  }
}
