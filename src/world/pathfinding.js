// Grid pathfinding (4 directions). Shortest route first; among equal routes,
// the one with fewer turns, so characters walk in natural straight lines.
const DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]]
const STEP = 100
const TURN = 1

// goals: [{ x, y, ... }]. Returns { steps: [{x,y}], goal } to the cheapest goal, or null.
export function findPath(from, goals, isBlocked) {
  const goalAt = new Map(goals.filter((g) => !isBlocked(g.x, g.y) || (g.x === from.x && g.y === from.y)).map((g) => [`${g.x},${g.y}`, g]))
  if (!goalAt.size) return null
  const here = goalAt.get(`${from.x},${from.y}`)
  if (here) return { steps: [], goal: here }

  // Dijkstra over (tile, direction) so turning can cost a little extra.
  const key = (x, y, d) => `${x},${y},${d}`
  const cost = new Map([[key(from.x, from.y, -1), 0]])
  const prev = new Map()
  const open = [{ x: from.x, y: from.y, d: -1, c: 0 }]
  while (open.length) {
    let best = 0
    for (let i = 1; i < open.length; i++) if (open[i].c < open[best].c) best = i
    const cur = open.splice(best, 1)[0]
    if (cur.c > cost.get(key(cur.x, cur.y, cur.d))) continue
    const goal = goalAt.get(`${cur.x},${cur.y}`)
    if (goal) {
      const steps = []
      for (let k = key(cur.x, cur.y, cur.d); prev.has(k); k = prev.get(k)) {
        const [x, y] = k.split(',').map(Number)
        steps.unshift({ x, y })
      }
      return { steps, goal }
    }
    DIRS.forEach(([dx, dy], d) => {
      const x = cur.x + dx, y = cur.y + dy
      if (isBlocked(x, y)) return
      const c = cur.c + STEP + (cur.d !== -1 && cur.d !== d ? TURN : 0)
      const k = key(x, y, d)
      if (c >= (cost.get(k) ?? Infinity)) return
      cost.set(k, c)
      prev.set(k, key(cur.x, cur.y, cur.d))
      open.push({ x, y, d, c })
    })
  }
  return null
}

// The reachable tile closest to target (then the nearest to walk to).
export function closestReachable(from, target, isBlocked) {
  const dist = new Map([[`${from.x},${from.y}`, 0]])
  const queue = [from]
  let best = from
  const score = (t) => Math.abs(t.x - target.x) + Math.abs(t.y - target.y)
  while (queue.length) {
    const cur = queue.shift()
    const d = dist.get(`${cur.x},${cur.y}`)
    if (score(cur) < score(best) || (score(cur) === score(best) && d < dist.get(`${best.x},${best.y}`))) best = cur
    for (const [dx, dy] of DIRS) {
      const n = { x: cur.x + dx, y: cur.y + dy }
      const k = `${n.x},${n.y}`
      if (dist.has(k) || isBlocked(n.x, n.y)) continue
      dist.set(k, d + 1)
      queue.push(n)
    }
  }
  return best
}
