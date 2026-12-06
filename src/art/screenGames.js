// Little original games shown on screens: the console stations' TVs and the ciber's compus (when
// someone is gaming). Each one draws into any rectangle (a tiny TV in the shop, or Control Ciber's
// close-up) and moves with time. Original pixel scenes, not copies of any real game.
import { fill } from '../ui/draw.js'

export const GAMES = ['futbol', 'carritos', 'peleas', 'disparos', 'naves']

// r: { x, y, w, h }; time: seconds.
export function drawGame(ctx, r, game, time) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(r.x, r.y, r.w, r.h)
  ctx.clip()
  const box = (x, y, w, h, c) => fill(ctx, Math.round(r.x + x), Math.round(r.y + y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), c)
  const W = r.w, H = r.h, u = Math.max(1, Math.round(Math.min(W, H) / 12)) // a "pixel" of the game
  ;(PAINTERS[game] ?? PAINTERS.naves)(box, W, H, u, time)
  ctx.restore()
}

const PAINTERS = {
  // Fútbol seen from above: the field, the goals, two players a side and the ball going back and forth.
  futbol(box, W, H, u, t) {
    box(0, 0, W, H, 'v')
    for (let i = 0; i < 6; i++) if (i % 2) box((i * W) / 6, 0, W / 6, H, 'V') // mowed stripes
    box(W / 2, 0, 1, H, 'w')
    box(0, H / 2 - H / 6, u, H / 3, 'w') // goals
    box(W - u, H / 2 - H / 6, u, H / 3, 'w')
    const bx = W / 2 + Math.sin(t * 1.3) * (W / 2 - 3 * u), by = H / 2 + Math.sin(t * 2.1) * (H / 3)
    for (const [k, c] of [[0, 'r'], [1, 'r'], [2, 'b'], [3, 'b']]) {
      const side = k < 2 ? -1 : 1
      const px = bx + side * (2 + k % 2) * u * 1.5 + Math.sin(t * 3 + k) * u
      const py = by + (k % 2 ? 1 : -1) * 2 * u + Math.cos(t * 2.5 + k) * u
      box(px, py, u + 1, u + 1, c)
    }
    box(bx, by, u, u, 'w')
  },
  // Carritos: a road scrolling down, the player's red car dodging the others.
  carritos(box, W, H, u, t) {
    box(0, 0, W, H, 'v')
    box(W * 0.15, 0, W * 0.7, H, 'a')
    const off = (t * 40) % (4 * u)
    for (let y = -4 * u; y < H; y += 4 * u) box(W / 2 - u / 2, y + off, Math.max(1, u / 2), 2 * u, 'y')
    for (const [lane, c, speed] of [[0.28, 'b', 25], [0.62, 'y', 35]]) {
      const cy = ((t * speed + lane * 100) % (H + 4 * u)) - 2 * u
      box(W * lane, cy, 2 * u, 3 * u, c)
    }
    const px = W / 2 + Math.sin(t * 1.5) * (W * 0.2) - u
    box(px, H - 4 * u, 2 * u, 3 * u, 'r')
    box(px + u / 2, H - 4 * u + u / 2, u, u, 'c') // its windshield
  },
  // Peleas: two fighters on a stage, health bars on top, punches now and then.
  peleas(box, W, H, u, t) {
    box(0, 0, W, H, 'E')
    box(0, H * 0.72, W, H * 0.28, 'O')
    const hp = (k) => 0.35 + 0.6 * Math.abs(Math.sin(t * 0.3 + k))
    box(u, u, (W / 2 - 2 * u) * hp(0), u, 'v')
    box(W / 2 + u, u, (W / 2 - 2 * u) * hp(1), u, 'v')
    const gap = Math.sin(t * 1.7) * u * 2
    for (const [k, c] of [[0, 'r'], [1, 'b']]) {
      const x = k ? W * 0.6 - gap : W * 0.3 + gap
      const jump = Math.max(0, Math.sin(t * 2.3 + k * 2)) * u * 2
      const y = H * 0.72 - 5 * u - jump
      box(x, y, 2 * u, 5 * u, c) // body
      box(x + u / 2, y - u, u, u, 's') // head
      if (Math.sin(t * 5 + k * 3) > 0.6) box(k ? x - 2 * u : x + 2 * u, y + u, 2 * u, Math.max(1, u / 2), 's') // a punch
    }
  },
  // Disparos: first person, a wall with windows where targets pop up, the sight and the gun.
  disparos(box, W, H, u, t) {
    box(0, 0, W, H, 'D')
    box(0, H * 0.7, W, H * 0.3, 'd')
    for (let i = 0; i < 3; i++) {
      const wx = W * (0.12 + i * 0.3)
      box(wx, H * 0.25, W * 0.18, H * 0.3, 'K')
      if (Math.floor(t * 1.5 + i * 1.3) % 3 === 0) box(wx + W * 0.05, H * 0.3, W * 0.08, H * 0.22, 'V') // someone pops up
    }
    const cx = W / 2 + Math.sin(t * 1.1) * W * 0.25, cy = H * 0.4 + Math.cos(t * 1.4) * H * 0.1
    box(cx - 2 * u, cy, 4 * u + 1, 1, 'r') // the sight
    box(cx, cy - 2 * u, 1, 4 * u + 1, 'r')
    box(W * 0.62, H * 0.75, W * 0.3, H * 0.25, 'K') // the gun
    box(W * 0.62, H * 0.75, W * 0.3, Math.max(1, u / 2), 'g')
    if (Math.floor(t * 6) % 7 === 0) box(W * 0.6, H * 0.68, 2 * u, 2 * u, 'y') // a shot
  },
  // Naves: a little ship dodging and shooting bugs among the stars.
  naves(box, W, H, u, t) {
    box(0, 0, W, H, 'N')
    for (let i = 0; i < 16; i++) box((i * 37) % W, (i * 23 + t * 30) % H, 1, 1, 'G')
    const px = W / 2 + Math.sin(t * 1.6) * (W / 3)
    for (let i = 0; i < 4; i++) {
      const bx = (W / 5) * (i + 0.6) + Math.sin(t * 2 + i) * u
      const by = ((t * 14 + i * 19) % (H * 0.7)) + u
      box(bx, by, 1.4 * u, u, ['r', 'v', 'y', 'i'][i])
    }
    for (let i = 0; i < 3; i++) box(px + u / 2, H - 2 * u - ((t * 60 + i * 24) % (H - 2 * u)), 1, u, 'y')
    box(px, H - 2 * u, 1.4 * u, u, 'c')
  },
}
