// Fixed-timestep loop: update() always gets the same dt, render() runs once per frame.
const STEP = 1 / 60

export function startLoop({ update, render }) {
  let last = performance.now()
  let acc = 0

  function frame(now) {
    acc += Math.min((now - last) / 1000, 0.25) // clamp after tab switches
    last = now
    while (acc >= STEP) {
      update(STEP)
      acc -= STEP
    }
    render()
    requestAnimationFrame(frame)
  }

  requestAnimationFrame(frame)
}
