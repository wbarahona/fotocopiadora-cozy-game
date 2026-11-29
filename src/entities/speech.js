// Customers talk one at a time, so their bubbles never pile up on top of each other.
// Lines wait their turn; optional ones (greetings) are skipped if someone is already talking.
const MAX_QUEUE = 4

export function createSpeech() {
  let current = null // { who, t }
  const queue = [] // { who, text, seconds }

  return {
    // Ask `who` to say `text` for `seconds` when it's their turn.
    say(who, text, seconds = 3, { optional = false } = {}) {
      if (optional && (current || queue.length)) return
      if (queue.length >= MAX_QUEUE) queue.shift() // drop the oldest so lines don't go stale
      queue.push({ who, text, seconds })
    },
    // Someone stopped talking (tapped, left): free the turn and drop their waiting lines.
    forget(who) {
      if (current?.who === who) current = null
      for (let i = queue.length - 1; i >= 0; i--) if (queue[i].who === who) queue.splice(i, 1)
    },
    update(dt) {
      if (current && (current.t -= dt) > 0) return
      current = null
      const next = queue.shift()
      if (!next) return
      next.who.say(next.text, next.seconds)
      current = { who: next.who, t: next.seconds }
    },
  }
}
