// Turns an error report's minified stack (assets/game-XXXX.js:1:184233) into the real source
// files and lines (src/game.js:2841:23), with the code around the first frame.
//
//   npm run decode-report -- report.txt     a report saved in a file
//   npm run decode-report                   the report in the clipboard (macOS), or piped in
//
// The report's first line says the version and commit ("v0.1.40 (a7c03de)"). The script checks
// that commit out in a temporary git worktree and builds it with source maps (hidden: the same
// files as the deploy, the same names), so any old version can be decoded; builds are cached in
// the system's temp folder. Nothing extra is deployed.
import { execSync } from 'node:child_process'
import { existsSync, readFileSync, mkdirSync, symlinkSync, rmSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const run = (cmd, opts = {}) => execSync(cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], ...opts }).toString()

function readReport() {
  const file = process.argv[2]
  if (file) return readFileSync(file, 'utf8')
  if (!process.stdin.isTTY) return readFileSync(0, 'utf8')
  try {
    return execSync('pbpaste').toString()
  } catch {
    throw new Error('Pase el reporte: npm run decode-report -- reporte.txt')
  }
}

// ---- Source maps (only what's needed: VLQ mappings → original position) ----------------------
const B64 = Object.fromEntries([...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'].map((c, i) => [c, i]))
function vlq(str) {
  const out = []
  let value = 0
  let shift = 0
  for (const ch of str) {
    const digit = B64[ch]
    value += (digit & 31) << shift
    if (digit & 32) shift += 5
    else {
      out.push(value & 1 ? -(value >>> 1) : value >>> 1)
      value = shift = 0
    }
  }
  return out
}
function parseMap(map) {
  const lines = []
  let src = 0
  let oLine = 0
  let oCol = 0
  let name = 0
  for (const text of map.mappings.split(';')) {
    const segs = []
    let col = 0
    for (const seg of text.split(',')) {
      if (!seg) continue
      const v = vlq(seg)
      col += v[0]
      if (v.length >= 4) {
        src += v[1]
        oLine += v[2]
        oCol += v[3]
        if (v.length >= 5) name += v[4]
        segs.push({ col, src, line: oLine, ocol: oCol, name: v.length >= 5 ? name : null })
      }
    }
    lines.push(segs)
  }
  return lines
}
// line and col as browsers print them (1-based).
function lookup(map, parsed, line, col) {
  const segs = parsed[line - 1] ?? []
  let best = null
  for (const s of segs) if (s.col <= col - 1) best = s
  if (!best) return null
  const source = map.sources[best.src].replace(/^(\.\.\/)+/, '').replace(/^.*?(?=src\/)/, '')
  return { source, line: best.line + 1, col: best.ocol + 1, name: best.name !== null ? map.names[best.name] : null, content: map.sourcesContent?.[best.src] }
}

// ---- Building that commit ---------------------------------------------------------------
function buildFor(version, commit) {
  const dir = join(tmpdir(), 'fotocopias-decode', commit)
  const dist = join(dir, 'dist')
  if (existsSync(join(dist, 'version.json')) || existsSync(join(dist, 'index.html'))) return dist
  try {
    run(`git cat-file -e ${commit}^{commit}`)
  } catch {
    console.error(`Bajando ${commit} de origin...`)
    run('git fetch origin')
  }
  const tree = join(dir, 'wt')
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  console.error(`Armando ${version} (${commit}) con source maps...`)
  run(`git worktree add --detach "${tree}" ${commit}`)
  try {
    const sameLock = run(`git show ${commit}:package-lock.json`) === readFileSync(join(ROOT, 'package-lock.json'), 'utf8')
    if (sameLock && existsSync(join(ROOT, 'node_modules'))) symlinkSync(join(ROOT, 'node_modules'), join(tree, 'node_modules'))
    else run('npm ci --no-audit --no-fund', { cwd: tree })
    run(`npx vite build --sourcemap hidden --outDir "${dist}" --emptyOutDir`, {
      cwd: tree,
      env: { ...process.env, APP_VERSION: version, APP_COMMIT: commit },
    })
  } finally {
    run(`git worktree remove --force "${tree}"`)
  }
  return dist
}

// ---- Decoding --------------------------------------------------------------------------
const report = readReport()
const head = report.match(/Historia de Fotocopias (\S+) \(([0-9a-f]{7,40})\)/)
if (!head) {
  console.error('El reporte no dice su commit (la primera línea debería ser "Historia de Fotocopias v0.1.40 (a7c03de)").')
  console.error('Los reportes de antes de este cambio no se pueden decodificar.')
  process.exit(1)
}
const [, version, commit] = head
const dist = buildFor(version, commit)
const built = new Set(readdirSync(join(dist, 'assets')))
const maps = new Map()
function mapFor(file) {
  if (!maps.has(file)) {
    const path = join(dist, 'assets', file + '.map')
    const map = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null
    maps.set(file, map && { map, parsed: parseMap(map) })
  }
  return maps.get(file)
}

let first = null
const missing = new Set()
const FRAME = /(?:https?:\/\/[^\s()]*?\/)?assets\/([\w.-]+\.js):(\d+):(\d+)/g
const decoded = report.replace(FRAME, (all, file, line, col) => {
  if (!built.has(file)) {
    missing.add(file)
    return all
  }
  const m = mapFor(file)
  const pos = m && lookup(m.map, m.parsed, +line, +col)
  if (!pos) return all
  first ??= pos
  return `${pos.source}:${pos.line}:${pos.col}${pos.name ? ` [${pos.name}]` : ''}`
})

console.log(decoded.trimEnd())
if (missing.size) {
  console.log(`\n¡Ojo! Estos archivos no salieron en el build de ${commit}: ${[...missing].join(', ')}`)
  console.log('(¿el reporte es de otro commit, o cambió la versión de Vite?)')
}
if (first?.content) {
  const lines = first.content.split('\n')
  const from = Math.max(1, first.line - 4)
  const to = Math.min(lines.length, first.line + 3)
  console.log(`\n${first.source}:${first.line}`)
  for (let n = from; n <= to; n++) console.log(`${n === first.line ? '>' : ' '} ${String(n).padStart(5)}  ${lines[n - 1]}`)
}
if (!first && !missing.size) console.log('\n(No hay líneas de assets/ que decodificar en este reporte.)')
