// A friend who comes along with someone renting a console as two (data/consolas.js): walks in a
// moment after them, stays by their side (at the counter, then standing beside the station's seat
// while they play, shouting too), and leaves with them. Not a customer: no request, never tapped.
import { createCharacter } from './character.js'
import { studentLook, randomLook } from '../art/characters/looks.js'

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]]

// leader: the customer. entrance: the door tile. onGone(friend): out the door.
// leaderGone(): the leader already left the shop.
export function createFriend(leader, { world, entrance, onGone, leaderGone = () => false }) {
  const friend = createCharacter({ look: leader.student ? studentLook() : randomLook(), ...entrance, facing: 'up', world })
  friend.canUseDoor = true
  friend.isFriend = true
  leader.friend = friend
  let leaving = false
  let wait = 0
  const characterUpdate = friend.update

  // Next to the leader (or, while they play, next to their seat), never on a seat.
  const besideLeader = () => {
    const at = leader.state === 'playing' && leader.seat ? leader.seat : leader.tile
    return DIRS.map(([dx, dy]) => ({ x: at.x + dx, y: at.y + dy, face: leader.facing }))
  }

  friend.update = (dt) => {
    if (leaving === 'gone') return
    characterUpdate(dt)
    if (leaving) {
      if (!friend.busy) {
        const { x, y } = friend.tile
        if (x === entrance.x && y === entrance.y) {
          leaving = 'gone'
          onGone?.(friend)
        } else friend.goTo([entrance])
      }
      return
    }
    if (leader.state === 'leaving' || leaderGone()) {
      leaving = true
      friend.goTo([entrance])
      return
    }
    // Keep up, checking now and then (not every frame).
    if ((wait -= dt) > 0 || friend.busy) return
    wait = 0.5
    const near = besideLeader().some((t) => t.x === friend.tile.x && t.y === friend.tile.y)
    if (!near) friend.goTo(besideLeader())
    else if (leader.state === 'playing') friend.face(leader.facing)
  }
  return friend
}
