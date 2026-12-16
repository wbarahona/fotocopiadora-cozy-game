import { defineConfig } from 'vite'
import { execSync } from 'node:child_process'

// GitHub Pages serves the game from https://<user>.github.io/fotocopiadora-cozy-game/,
// so the build uses that subfolder as its base. `npm run dev` stays at "/".
// APP_VERSION comes from the deploy workflow (e.g. "v0.1.12"); locally it shows "dev".
// APP_COMMIT: the commit it was built from (CI's GITHUB_SHA, else git), shown in error reports
// so `npm run decode-report` can rebuild exactly that code with source maps.
const VERSION = process.env.APP_VERSION ?? 'dev'
function commit() {
  if (process.env.APP_COMMIT) return process.env.APP_COMMIT
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7)
  try {
    return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return '?'
  }
}
const COMMIT = commit()

// version.json next to the game: error reports compare it with the page's own version, so a
// page left open from an old deploy shows up as "VERSIÓN VIEJA". The same values go into
// index.html's first safety net (%APP_VERSION%, %APP_COMMIT%).
const versionInfo = {
  name: 'version-info',
  transformIndexHtml: (html) => html.replaceAll('%APP_VERSION%', VERSION).replaceAll('%APP_COMMIT%', COMMIT),
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: VERSION, commit: COMMIT }) + '\n' })
  },
}

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/fotocopiadora-cozy-game/' : '/',
  define: {
    __APP_VERSION__: JSON.stringify(VERSION),
    __APP_COMMIT__: JSON.stringify(COMMIT),
  },
  plugins: [versionInfo],
}))
