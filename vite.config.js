import { defineConfig } from 'vite'

// GitHub Pages serves the game from https://<user>.github.io/fotocopiadora-cozy-game/,
// so the build uses that subfolder as its base. `npm run dev` stays at "/".
// APP_VERSION comes from the deploy workflow (e.g. "v0.1.12"); locally it shows "dev".
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/fotocopiadora-cozy-game/' : '/',
  define: {
    __APP_VERSION__: JSON.stringify(process.env.APP_VERSION ?? 'dev'),
  },
}))
