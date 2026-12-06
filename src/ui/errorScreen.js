// When the game hits an error it stops (the loop can't go on), so instead of freezing it shows
// this: what happened, with everything needed to fix it. "Enviar reporte" sends it to the
// author's Google Form (no account or email needed; no personal data: version, game day and time,
// browser, the error); Copiar is the fallback. Plain HTML over the canvas, in the game's font.
// Shown once; Recargar starts over (the save is kept).
let shown = false

// The author's form ("Errores del juego"): its one field, "Reporte", gets the whole report.
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSeRd-OhcmouD7rUrTkqdrgUmxr0mX1FNLFLIxfWkVd9GUY-ZA/formResponse'
const FIELD = 'entry.440088849'

// Sends the report. Google doesn't let the page read its answer (no-cors), so this only tells
// whether it went out; returns true unless the network failed.
export async function sendReport(report) {
  try {
    await fetch(FORM, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ [FIELD]: report }) })
    return true
  } catch {
    return false
  }
}

export function showError(error, context = '') {
  console.error(error)
  if (shown) return
  shown = true
  const report = [
    `Historia de Fotocopias ${typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : ''}`,
    new Date().toISOString(),
    context,
    navigator.userAgent,
    '',
    String(error?.stack ?? error?.message ?? error),
  ]
    .filter((l) => l !== undefined)
    .join('\n')

  const box = document.createElement('div')
  box.style.cssText =
    'position:fixed;inset:0;width:100vw;max-width:100vw;overflow:hidden;z-index:99;background:rgba(43,33,51,0.94);color:#fffaf0;font-family:MacsMinecraft,monospace;display:flex;flex-direction:column;gap:1.2rem;padding:2rem 1.6rem;box-sizing:border-box'
  const title = document.createElement('div')
  title.textContent = '¡Ups! El juego tuvo un error.'
  title.style.cssText = 'font-size:2.4rem;color:#f4c752;min-width:0;overflow-wrap:anywhere'
  const help = document.createElement('div')
  help.textContent = 'Envíe este reporte para poder arreglarlo (no lleva datos personales):'
  help.style.cssText = 'font-size:1.6rem;min-width:0;overflow-wrap:anywhere'
  const text = document.createElement('textarea')
  text.readOnly = true
  text.value = report
  text.style.cssText = 'flex:1;min-height:0;min-width:0;width:100%;white-space:pre-wrap;overflow-wrap:anywhere;box-sizing:border-box;font-family:MacsMinecraft,monospace;font-size:1.2rem;line-height:1.4;background:#1a1420;color:#fffaf0;border:2px solid #4a3d55;padding:0.8rem;resize:none'
  const row = document.createElement('div')
  row.style.cssText = 'display:flex;gap:1rem;min-width:0'
  const btn = (label, color, onClick) => {
    const b = document.createElement('button')
    b.textContent = label
    b.style.cssText = `flex:1;min-width:0;font-family:MacsMinecraft,monospace;font-size:1.6rem;padding:1rem;color:#fffaf0;background:${color};border:2px solid #2b2133;border-radius:4px`
    b.addEventListener('click', onClick)
    return b
  }
  const copy = btn('Copiar', '#6aa84f', async () => {
    try {
      await navigator.clipboard.writeText(report)
    } catch {
      text.select() // older browsers: select it and copy the old way
      document.execCommand?.('copy')
    }
    copy.textContent = '¡Copiado!'
  })
  const send = btn('Enviar reporte', '#6aa84f', async () => {
    if (send.disabled) return
    send.disabled = true
    send.textContent = 'Enviando...'
    const ok = await sendReport(report)
    send.textContent = ok ? '¡Enviado! Gracias.' : 'Sin conexión: use Copiar'
    if (!ok) send.disabled = false
  })
  copy.style.background = '#4a3d55'
  const sendRow = document.createElement('div')
  sendRow.style.cssText = 'display:flex;min-width:0'
  sendRow.append(send)
  row.append(copy, btn('Recargar', '#1f4c96', () => location.reload()))
  box.append(title, help, text, sendRow, row)
  document.body.append(box)
}
