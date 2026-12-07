// The story regulars' portraits (128×128, the user's art from art-src/characters/portraits/128,
// converted by npm run sprites), drawn over the shared Honduran street (fondo).
// drawPortrait: the whole thing at 128. drawFace: a small crop of the face (the journal).
import { spriteCanvas } from '../../engine/sprite.js'
import { fill } from '../../ui/draw.js'
import { fondo, FONDO_PALETTE } from './fondo.js'
import { kevin, KEVIN_PALETTE } from './kevin.js'
import { kevinGrad, KEVIN_GRAD_PALETTE } from './kevin-grad.js'
import { donaMarta, DONA_MARTA_PALETTE } from './dona-marta.js'
import { licRigo, LIC_RIGO_PALETTE } from './lic-rigo.js'
import { nando, NANDO_PALETTE } from './nando.js'
import { nandoRich, NANDO_RICH_PALETTE } from './nando-rich.js'
import { brayan, BRAYAN_PALETTE } from './brayan.js'
import { donaTita, DONA_TITA_PALETTE } from './dona-tita.js'
import { estelita, ESTELITA_PALETTE } from './estelita.js'
import { donaLidia, DONA_LIDIA_PALETTE } from './dona-lidia.js'

export const PORTRAIT_SIZE = 128
const PORTRAITS = {
  kevin: [kevin, KEVIN_PALETTE],
  kevinGrad: [kevinGrad, KEVIN_GRAD_PALETTE],
  donaMarta: [donaMarta, DONA_MARTA_PALETTE],
  licRigo: [licRigo, LIC_RIGO_PALETTE],
  nando: [nando, NANDO_PALETTE],
  nandoRich: [nandoRich, NANDO_RICH_PALETTE],
  brayan: [brayan, BRAYAN_PALETTE],
  donaTita: [donaTita, DONA_TITA_PALETTE],
  estelita: [estelita, ESTELITA_PALETTE],
  donaLidia: [donaLidia, DONA_LIDIA_PALETTE],
}
const canvasOf = (id) => PORTRAITS[id] && spriteCanvas(...PORTRAITS[id])

// The whole portrait over the street, with a dark frame, at (x, y), 128×128.
export function drawPortrait(ctx, id, x, y) {
  fill(ctx, x - 1, y - 1, PORTRAIT_SIZE + 2, PORTRAIT_SIZE + 2, 'k')
  ctx.drawImage(spriteCanvas(fondo, FONDO_PALETTE), x, y)
  const c = canvasOf(id)
  if (c) ctx.drawImage(c, x, y)
}

// The face, a 64×64 crop around it shown at `size` (32: half), over the street.
const FACE = { x: 32, y: 6, w: 64, h: 64 }
const FACES = { donaLidia: { ...FACE, y: 22 } } // her face sits lower in the picture
export function drawFace(ctx, id, x, y, size = 32) {
  const f = FACES[id] ?? FACE
  fill(ctx, x - 1, y - 1, size + 2, size + 2, 'k')
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(spriteCanvas(fondo, FONDO_PALETTE), f.x, f.y, f.w, f.h, x, y, size, size)
  const c = canvasOf(id)
  if (c) ctx.drawImage(c, f.x, f.y, f.w, f.h, x, y, size, size)
}
