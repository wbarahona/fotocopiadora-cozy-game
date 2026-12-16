// Character Lab (dev only, /lab.html): dress a character by dragging parts onto it, play the
// walk at any speed, step through frames and inspect each pixel (which layer drew it, what it
// covers). It builds frames from the same parts and layer order as the game (layerNames).
import './lab.css'
import { PARTS } from '../../art/characters/parts/index.js'
import { layerNames, shorten, DIRS, FRAME_W, FRAME_H, FEET_Y } from '../../art/characters/index.js'
import { lookPalette, randomLook, studentLook, SKIN, HAIR_COLOR, TOP_COLOR, BOTTOM_COLOR, SHOES_COLOR } from '../../art/characters/looks.js'
import { KEY } from '../../art/characters/key.js'
import { CLERK_LOOKS } from '../../art/clerk.js'

const STEP_TIME = 0.25 // the game's stepTime: one tile per 0.25 s, two frames per tile
const SLOTS = [
  { id: 'hair', title: 'Pelo' },
  { id: 'top', title: 'Arriba' },
  { id: 'bottom', title: 'Abajo' },
  { id: 'shoes', title: 'Zapatos' },
  { id: 'extra', title: 'Extras' },
]
const COLORS = [
  { id: 'skin', title: 'Piel', sets: SKIN },
  { id: 'hairColor', title: 'Pelo', sets: HAIR_COLOR },
  { id: 'topColor', title: 'Arriba', sets: TOP_COLOR },
  { id: 'bottomColor', title: 'Abajo', sets: BOTTOM_COLOR },
  { id: 'shoesColor', title: 'Zapatos', sets: SHOES_COLOR },
]
const DIR_NAMES = { down: 'abajo', right: 'derecha', up: 'arriba', left: 'izquierda' }
const ROLE = Object.fromEntries(Object.entries(KEY).map(([k, v]) => [k, v.name]))
ROLE.x = 'shadow'

const state = {
  look: structuredClone(CLERK_LOOKS.f),
  dir: 'down',
  frame: 0,
  playing: false,
  speed: 1,
  spin: false,
  scale: 14,
  grid: true,
  onion: false,
  diff: false,
  hidden: new Set(),
  solo: null,
  hoverLayer: null, // a layer name hovered in the list: its pixels get outlined
  pixel: null, // the stage pixel under the mouse { x, y }
}

// ---------- building frames ----------

const slotOf = (name) => (name === 'body' || name === 'face-mujer' ? 'body' : name.split('-')[0])
const valueOf = (name) => name.slice(name.indexOf('-') + 1)

// Each layer's grid for a direction and frame: [{ name, grid }], bottom to top.
function layersAt(look, dir, f) {
  return layerNames(look).map((name) => {
    let grid = PARTS[name][dir][f]
    if (look.short) grid = shorten(grid)
    return { name, grid }
  })
}

const visible = (name) => (state.solo ? state.solo === name : !state.hidden.has(name))

// The finished frame: key per pixel plus every layer that drew there (top first).
function composite(look, dir, f) {
  const layers = layersAt(look, dir, f)
  const keys = [], stacks = []
  for (let y = 0; y < FRAME_H; y++) {
    keys.push(Array(FRAME_W).fill('.'))
    stacks.push(Array.from({ length: FRAME_W }, () => []))
  }
  for (const { name, grid } of layers) {
    if (!visible(name)) continue
    for (let y = 0; y < FRAME_H; y++)
      for (let x = 0; x < FRAME_W; x++) {
        const k = grid[y]?.[x]
        if (k === undefined || k === '.') continue
        keys[y][x] = k
        stacks[y][x].unshift({ name, key: k })
      }
  }
  return { keys, stacks, layers }
}

// ---------- drawing ----------

function paintFrame(ctx, keys, palette, s, alpha = 1) {
  ctx.globalAlpha = alpha
  for (let y = 0; y < FRAME_H; y++)
    for (let x = 0; x < FRAME_W; x++) {
      const k = keys[y][x]
      if (k === '.') continue
      ctx.fillStyle = palette[k] ?? '#ff00ff' // unknown key: magenta
      ctx.fillRect(x * s, y * s, s, s)
    }
  ctx.globalAlpha = 1
}

function checker(ctx, w, h, s) {
  for (let y = 0; y < FRAME_H; y++)
    for (let x = 0; x < FRAME_W; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#5a5266' : '#625a6e'
      ctx.fillRect(x * s, y * s, s, s)
    }
}

const stage = document.createElement('canvas')
const sctx = stage.getContext('2d')

function drawStage() {
  const s = state.scale
  stage.width = FRAME_W * s
  stage.height = FRAME_H * s
  const palette = lookPalette(state.look)
  const { keys } = composite(state.look, state.dir, state.frame)
  checker(sctx, stage.width, stage.height, s)
  // The tile the feet stand on.
  sctx.fillStyle = '#7a6a4a55'
  sctx.fillRect(0, (FEET_Y - 16) * s, FRAME_W * s, 16 * s)
  paintFrame(sctx, keys, palette, s)

  if (state.onion) {
    const prev = composite(state.look, state.dir, (state.frame + 3) % 4).keys
    paintFrame(sctx, prev, palette, s, 0.35)
  }
  if (state.diff && state.frame !== 0) {
    const stand = composite(state.look, state.dir, 0).keys
    sctx.strokeStyle = '#f4c752'
    sctx.lineWidth = 2
    for (let y = 0; y < FRAME_H; y++)
      for (let x = 0; x < FRAME_W; x++) if (stand[y][x] !== keys[y][x]) sctx.strokeRect(x * s + 1, y * s + 1, s - 2, s - 2)
  }
  if (state.hoverLayer) {
    const layer = layersAt(state.look, state.dir, state.frame).find((l) => l.name === state.hoverLayer)
    sctx.strokeStyle = '#3fe0ff'
    sctx.lineWidth = 2
    if (layer)
      for (let y = 0; y < FRAME_H; y++)
        for (let x = 0; x < FRAME_W; x++) {
          const k = layer.grid[y]?.[x]
          if (k && k !== '.') sctx.strokeRect(x * s + 1, y * s + 1, s - 2, s - 2)
        }
  }
  if (state.grid) {
    sctx.fillStyle = '#00000030'
    for (let x = 1; x < FRAME_W; x++) sctx.fillRect(x * s, 0, 1, stage.height)
    for (let y = 1; y < FRAME_H; y++) sctx.fillRect(0, y * s, stage.width, 1)
  }
  // Where the feet meet the tile's bottom edge (FEET_Y).
  sctx.fillStyle = '#ff5a4a'
  sctx.fillRect(0, FEET_Y * s - 1, stage.width, 2)
  if (state.pixel) {
    sctx.strokeStyle = '#ffffff'
    sctx.lineWidth = 2
    sctx.strokeRect(state.pixel.x * s, state.pixel.y * s, s, s)
  }
}

// ---------- DOM helpers ----------

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v)
    else if (k in node) node[k] = v
    else node.setAttribute(k, v)
  }
  for (const c of children.flat()) if (c != null) node.append(c)
  return node
}

// Fills a node with children (arrays flattened, nulls skipped).
function put(node, ...children) {
  node.replaceChildren(...children.flat(Infinity).filter((c) => c != null))
}

// A small picture of one part (or the body) in the current colors, cropped to its drawing.
function partPreview(names, scale = 3) {
  const palette = lookPalette(state.look)
  const grids = names.map((n) => PARTS[n].down[0])
  let x0 = FRAME_W, y0 = FRAME_H, x1 = -1, y1 = -1
  for (const grid of grids)
    for (let y = 0; y < FRAME_H; y++)
      for (let x = 0; x < FRAME_W; x++)
        if (grid[y]?.[x] && grid[y][x] !== '.') {
          x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y)
        }
  if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 0 }
  const c = el('canvas', { width: (x1 - x0 + 3) * scale, height: (y1 - y0 + 3) * scale })
  const ctx = c.getContext('2d')
  for (const grid of grids)
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const k = grid[y]?.[x]
        if (!k || k === '.') continue
        ctx.fillStyle = palette[k] ?? '#ff00ff'
        ctx.fillRect((x - x0 + 1) * scale, (y - y0 + 1) * scale, scale, scale)
      }
  return c
}

// ---------- wearing parts ----------

function wear(token) {
  const look = state.look
  if (token.startsWith('body:')) {
    look.body = token.slice(5)
  } else {
    const slot = slotOf(token), value = valueOf(token)
    if (slot === 'extra') {
      if (!look.extras.includes(value)) look.extras = [...look.extras, value]
    } else look[slot] = value
  }
  refresh()
}

function takeOff(name) {
  const slot = slotOf(name)
  if (slot === 'body') return say('El cuerpo no se quita (cambie entre hombre y mujer).')
  if (slot === 'extra') state.look.extras = state.look.extras.filter((e) => e !== valueOf(name))
  else state.look[slot] = null
  state.hidden.delete(name)
  if (state.solo === name) state.solo = null
  refresh()
}

function isWorn(name) {
  return layerNames(state.look).includes(name)
}

// ---------- layout ----------

const wardrobe = el('div', { class: 'panel' })
const colors = el('div', { class: 'panel' })
const presets = el('div', { class: 'panel' })
const stageBox = el('div', { class: 'stage' }, stage)
const wornBox = el('div', { class: 'chips' })
const controls = el('div', { class: 'panel col' })
const sheet = el('div', { class: 'sheet' })
const info = el('div', { class: 'panel info' })
const layersBox = el('div', { class: 'panel layers' })
const checks = el('div', { class: 'panel' })
const message = el('div', { class: 'hint' })

function say(text) {
  message.textContent = text
}

document.body.append(
  el('div', { class: 'lab' },
    el('div', { class: 'col' }, presets, wardrobe, colors),
    el('div', { class: 'stage-wrap' },
      el('h2', {}, 'Character Lab'),
      el('div', { class: 'hint' }, 'Arrastre una prenda al personaje para ponérsela; arrastre algo del personaje afuera para quitárselo.'),
      stageBox,
      message,
      el('div', { class: 'panel' }, el('div', { class: 'slot-title' }, 'Puesto (arrastre afuera para quitar)'), wornBox),
      controls,
      el('div', { class: 'panel' }, el('h2', {}, 'Cuadros'), sheet),
    ),
    el('div', { class: 'col' }, info, layersBox, checks),
  ),
)

function renderPresets() {
  const set = (look) => () => {
    state.look = structuredClone(look)
    state.hidden.clear()
    state.solo = null
    refresh()
  }
  put(presets, 
    el('h2', {}, 'Personajes'),
    el('div', { class: 'row' },
      el('button', { onclick: () => set(randomLook(Math.random, 'mujer'))() }, 'Mujer'),
      el('button', { onclick: () => set(randomLook(Math.random, 'hombre'))() }, 'Hombre'),
      el('button', { onclick: () => set(studentLook(Math.random, 'mujer'))() }, 'Alumna'),
      el('button', { onclick: () => set(studentLook(Math.random, 'hombre'))() }, 'Alumno'),
      el('button', { onclick: set(CLERK_LOOKS.f) }, 'Dependienta'),
      el('button', { onclick: set(CLERK_LOOKS.m) }, 'Dependiente'),
      el('button', { class: state.look.short ? 'on' : '', onclick: () => { state.look.short = !state.look.short; refresh() } }, 'Bajito'),
      el('button', {
        onclick: () => {
          navigator.clipboard?.writeText(JSON.stringify(state.look))
          say('Look copiado: ' + JSON.stringify(state.look))
        },
      }, 'Copiar look'),
    ),
  )
}

function chip(token, names, label) {
  const worn = names.every(isWorn) && (!token.startsWith('body:') || state.look.body === token.slice(5))
  return el('div', {
    class: 'chip' + (worn ? ' worn' : ''),
    draggable: true,
    title: label,
    ondragstart: (e) => e.dataTransfer.setData('text/plain', 'wear:' + token),
  }, partPreview(names), label)
}

function renderWardrobe() {
  const names = Object.keys(PARTS)
  put(wardrobe, 
    el('h2', {}, 'Ropero'),
    el('div', { class: 'slot' },
      el('div', { class: 'slot-title' }, 'Cuerpo'),
      el('div', { class: 'chips' }, chip('body:hombre', ['body'], 'hombre'), chip('body:mujer', ['body', 'face-mujer'], 'mujer')),
    ),
    SLOTS.map(({ id, title }) =>
      el('div', { class: 'slot' },
        el('div', { class: 'slot-title' }, title),
        el('div', { class: 'chips' }, names.filter((n) => slotOf(n) === id).map((n) => chip(n, [n], valueOf(n)))),
      ),
    ),
  )
}

function renderColors() {
  put(colors, 
    el('h2', {}, 'Colores'),
    COLORS.map(({ id, title, sets }) =>
      el('div', { class: 'slot' },
        el('div', { class: 'slot-title' }, `${title}: ${state.look[id]}`),
        el('div', { class: 'swatches' },
          Object.entries(sets).map(([name, hexes]) =>
            el('button', {
              class: 'swatch' + (state.look[id] === name ? ' on' : ''),
              title: name,
              style: `background:${hexes[0]}`,
              onclick: () => { state.look[id] = name; refresh() },
            }),
          ),
        ),
      ),
    ),
  )
}

function renderWorn() {
  put(wornBox, 
    ...layerNames(state.look)
      .filter((n) => slotOf(n) !== 'body')
      .map((n) =>
        el('div', {
          class: 'chip worn',
          draggable: true,
          ondragstart: (e) => e.dataTransfer.setData('text/plain', 'off:' + n),
        }, partPreview([n]), valueOf(n)),
      ),
  )
}

function renderControls() {
  const dirButtons = DIRS.map((d) =>
    el('button', { class: state.dir === d && !state.spin ? 'on' : '', onclick: () => { state.dir = d; state.spin = false; refresh() } }, DIR_NAMES[d]),
  )
  const speed = el('input', { type: 'range', min: 0.1, max: 4, step: 0.1, value: state.speed })
  const speedLabel = el('span', {}, `${state.speed.toFixed(1)}x`)
  speed.addEventListener('input', () => {
    state.speed = Number(speed.value)
    speedLabel.textContent = `${state.speed.toFixed(1)}x`
  })
  const zoom = el('select', { onchange: (e) => { state.scale = Number(e.target.value); drawStage() } },
    [8, 10, 14, 18].map((z) => el('option', { value: z, selected: z === state.scale }, `x${z}`)))
  const toggle = (key, label) => el('button', { class: state[key] ? 'on' : '', onclick: () => { state[key] = !state[key]; refresh() } }, label)
  put(controls, 
    el('div', { class: 'row' }, dirButtons, toggle('spin', 'girar')),
    el('div', { class: 'row' },
      el('button', { onclick: () => step(-1) }, '<'),
      el('button', { class: state.playing ? 'on' : '', onclick: () => { state.playing = !state.playing; renderControls() } }, state.playing ? 'Pausa' : 'Play'),
      el('button', { onclick: () => step(1) }, '>'),
      el('span', {}, `Cuadro ${state.frame} (${state.frame % 2 ? 'paso' : 'parado'}) · ${DIR_NAMES[state.dir]}`),
    ),
    el('div', { class: 'row' }, 'Velocidad', speed, speedLabel, 'Zoom', zoom),
    el('div', { class: 'row' }, toggle('grid', 'cuadrícula'), toggle('onion', 'cuadro anterior'), toggle('diff', 'cambios vs parado')),
  )
}

function renderSheet() {
  const palette = lookPalette(state.look)
  const s = 3
  put(sheet, 
    el('span', {}),
    ...[0, 1, 2, 3].map((f) => el('span', { class: 'hint' }, String(f))),
    ...DIRS.flatMap((d) => [
      el('span', { class: 'hint' }, DIR_NAMES[d]),
      ...[0, 1, 2, 3].map((f) => {
        const c = el('canvas', {
          width: FRAME_W * s,
          height: FRAME_H * s,
          class: d === state.dir && f === state.frame ? 'on' : '',
          onclick: () => { state.dir = d; state.frame = f; state.playing = false; state.spin = false; refresh() },
        })
        paintFrame(c.getContext('2d'), composite(state.look, d, f).keys, palette, s)
        return c
      }),
    ]),
  )
}

function renderLayers() {
  const names = layerNames(state.look)
  put(layersBox, 
    el('h2', {}, 'Capas (abajo a arriba)'),
    ...names.map((n) => {
      const box = el('input', { type: 'checkbox', checked: !state.hidden.has(n) })
      box.addEventListener('change', () => {
        if (box.checked) state.hidden.delete(n)
        else state.hidden.add(n)
        refresh()
      })
      return el('label', {
        onmouseenter: () => { state.hoverLayer = n; drawStage() },
        onmouseleave: () => { state.hoverLayer = null; drawStage() },
      }, box, n,
      el('button', { class: 'solo' + (state.solo === n ? ' on' : ''), onclick: (e) => { e.preventDefault(); state.solo = state.solo === n ? null : n; refresh() } }, 'solo'))
    }),
  )
}

// What the hovered pixel is made of.
function renderInfo() {
  const p = state.pixel
  if (!p) {
    put(info, el('h2', {}, 'Píxel'), 'Pase el mouse sobre el personaje.')
    return
  }
  const { keys, stacks } = composite(state.look, state.dir, state.frame)
  const palette = lookPalette(state.look)
  const k = keys[p.y][p.x]
  const stack = stacks[p.y][p.x]
  const lines = [`x ${p.x}, y ${p.y}${p.y === FEET_Y ? ' (pies)' : ''}`]
  if (k === '.') lines.push('vacío')
  else {
    lines.push(`clave "${k}" (${ROLE[k] ?? 'DESCONOCIDA'})`, `color ${palette[k] ?? 'ninguno'}`, '', `arriba: ${stack[0].name}`)
    if (stack.length > 1) lines.push('tapa a:', ...stack.slice(1).map((l) => `  ${l.name} "${l.key}"`))
  }
  put(info, el('h2', {}, 'Píxel'), lines.join('\n'))
}

// Checks over all 16 frames of the current look: things that often show up as glitches.
function renderChecks() {
  const notes = []
  const errors = []
  const palette = lookPalette(state.look)
  for (const name of layerNames(state.look)) {
    const part = PARTS[name]
    for (const d of DIRS) {
      for (let f = 0; f < 4; f++) {
        const grid = part[d]?.[f]
        if (!grid) { errors.push(`${name} ${DIR_NAMES[d]} ${f}: falta el cuadro`); continue }
        if (grid.length !== FRAME_H || grid.some((r) => r.length !== FRAME_W)) errors.push(`${name} ${DIR_NAMES[d]} ${f}: tamaño raro`)
        const bad = new Set(grid.join('').replace(/\./g, '').split('').filter((k) => !(k in palette)))
        if (bad.size) errors.push(`${name} ${DIR_NAMES[d]} ${f}: claves sin color ${[...bad].join(' ')}`)
      }
      // Frames 0 and 2 both stand: if they differ, the layer twitches while walking.
      const a = part[d]?.[0], b = part[d]?.[2]
      if (a && b) {
        let n = 0
        for (let y = 0; y < FRAME_H; y++) for (let x = 0; x < FRAME_W; x++) if (a[y]?.[x] !== b[y]?.[x]) n++
        if (n) notes.push(`${name} ${DIR_NAMES[d]}: parado 0 y 2 difieren en ${n} px`)
      }
    }
    // Left should mirror right; differences may be on purpose (a ponytail) or a slip.
    let n = 0
    for (let f = 0; f < 4; f++) {
      const r = part.right?.[f], l = part.left?.[f]
      if (!r || !l) continue
      for (let y = 0; y < FRAME_H; y++) for (let x = 0; x < FRAME_W; x++) {
        const rk = r[y]?.[x] ?? '.', lk = l[y]?.[FRAME_W - 1 - x] ?? '.'
        if ((rk === '.') !== (lk === '.')) n++
      }
    }
    if (n) notes.push(`${name}: izquierda no es espejo de derecha (${n} px de forma)`)
  }
  put(checks, 
    el('h2', {}, 'Revisión'),
    errors.length ? el('div', { class: 'warn' }, errors.join('\n')) : el('div', { class: 'ok' }, 'Sin errores de datos.'),
    notes.length ? el('div', { class: 'hint', style: 'text-align:left;white-space:pre-wrap;margin-top:0.8rem' }, notes.join('\n')) : null,
  )
}

function refresh() {
  renderPresets()
  renderWardrobe()
  renderColors()
  renderWorn()
  renderControls()
  renderSheet()
  renderLayers()
  renderInfo()
  renderChecks()
  drawStage()
}

// ---------- playback ----------

function step(by) {
  state.playing = false
  state.frame = (state.frame + by + 4) % 4
  refresh()
}

let last = performance.now()
let acc = 0
function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  if (state.playing) {
    acc += dt * state.speed
    const frameTime = STEP_TIME / 2
    let changed = false
    while (acc >= frameTime) {
      acc -= frameTime
      state.frame = (state.frame + 1) % 4
      if (state.spin && state.frame === 0) state.dir = DIRS[(DIRS.indexOf(state.dir) + 1) % 4]
      changed = true
    }
    if (changed) {
      drawStage()
      renderInfo()
      markSheet()
      renderControlsLabel()
    }
  }
  requestAnimationFrame(tick)
}

function markSheet() {
  const canvases = sheet.querySelectorAll('canvas')
  canvases.forEach((c, i) => c.classList.toggle('on', DIRS[Math.floor(i / 4)] === state.dir && i % 4 === state.frame))
}

function renderControlsLabel() {
  const label = controls.querySelector('.row:nth-child(2) span')
  if (label) label.textContent = `Cuadro ${state.frame} (${state.frame % 2 ? 'paso' : 'parado'}) · ${DIR_NAMES[state.dir]}`
}

// ---------- stage: hover, drag on, drag off ----------

function pixelAt(e) {
  const r = stage.getBoundingClientRect()
  const x = Math.floor(((e.clientX - r.left) / r.width) * FRAME_W)
  const y = Math.floor(((e.clientY - r.top) / r.height) * FRAME_H)
  return x >= 0 && y >= 0 && x < FRAME_W && y < FRAME_H ? { x, y } : null
}

stage.draggable = true
let pressed = null // the pixel the mouse went down on (dragstart fires a few px later)
stage.addEventListener('mousedown', (e) => (pressed = pixelAt(e)))
stage.addEventListener('mousemove', (e) => {
  state.pixel = pixelAt(e)
  renderInfo()
  drawStage()
})
stage.addEventListener('mouseleave', () => {
  state.pixel = null
  renderInfo()
  drawStage()
})
// Dragging from the character takes the part on top at that pixel.
stage.addEventListener('dragstart', (e) => {
  const p = pressed ?? pixelAt(e)
  const top = p && composite(state.look, state.dir, state.frame).stacks[p.y][p.x][0]
  if (!top || slotOf(top.name) === 'body') {
    e.preventDefault()
    say(top ? 'Ahí está el cuerpo: no se quita.' : 'Ahí no hay nada.')
    return
  }
  e.dataTransfer.setData('text/plain', 'off:' + top.name)
  say(`Quitando ${top.name}: suéltelo fuera del personaje.`)
})

stageBox.addEventListener('dragover', (e) => {
  e.preventDefault()
  stageBox.classList.add('over')
})
stageBox.addEventListener('dragleave', () => stageBox.classList.remove('over'))
document.addEventListener('dragover', (e) => e.preventDefault())
document.addEventListener('drop', (e) => {
  e.preventDefault()
  stageBox.classList.remove('over')
  const data = e.dataTransfer.getData('text/plain')
  const onStage = stageBox.contains(e.target)
  if (data.startsWith('wear:') && onStage) {
    wear(data.slice(5))
    say(`Puesto: ${data.slice(5).replace('body:', '')}`)
  } else if (data.startsWith('off:') && !onStage) {
    takeOff(data.slice(4))
    say(`Quitado: ${data.slice(4)}`)
  } else say('')
})

refresh()
requestAnimationFrame(tick)
