// Fixed-timestep loop: update() always gets the same dt (60 a second: walking, timers and
// patience don't change); render() at most 30 times a second, whatever the display's refresh rate
// (60, 90 or 120 Hz). The chunky pixel art looks the same and the phone's battery lasts much longer.
const STEP = 1 / 60
const FRAME = 1 / 30
const TOLERANCE = 0.002 // so a 60 Hz display draws every 2nd frame (not every 3rd)

export function startLoop({ update, render }) {
  let last = performance.now()
  let acc = 0
  let sinceDraw = FRAME // draw the first frame right away

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.25) // clamp after tab switches
    last = now
    acc += dt
    while (acc >= STEP) {
      update(STEP)
      acc -= STEP
    }
    if ((sinceDraw += dt) >= FRAME - TOLERANCE) {
      render()
      sinceDraw = 0
    }
    requestAnimationFrame(frame)
  }

  requestAnimationFrame(frame)
}
