// The story's state (PLAN-historia.md): the story day (1 to 80, then free play), the hidden karma
// (world/karma.js), flags for later chapters and the chapters lived ({ id: choice }). Chapters come
// as visits: due() says which regular should walk in now.
import { CHAPTERS, CHAPTER } from '../data/story/chapters.js'
import { getKarma, setKarma, addKarma } from './karma.js'

export function createStory(saved = null) {
  const state = { day: saved?.day ?? 1, flags: { ...(saved?.flags ?? {}) }, done: { ...(saved?.done ?? {}) } }
  setKarma(saved?.karma ?? 0)
  let visiting = null // the chapter whose regular is in the shop now
  let forced = null // test mode: this chapter's visit comes next, whatever the day

  return {
    get day() {
      return state.day
    },
    get done() {
      return state.done
    },
    get flags() {
      return state.flags
    },
    get visiting() {
      return visiting
    },
    nextDay() {
      state.day++
    },
    // The chapter whose regular should come in now (from its day on, after its hour), or null.
    due(hours) {
      if (visiting) return null
      if (forced) return forced
      return CHAPTERS.find((c) => !state.done[c.id] && c.day <= state.day && hours >= c.hour) ?? null
    },
    arrived(chapter) {
      visiting = chapter
      if (forced === chapter) forced = null
    },
    left() {
      visiting = null
    },
    // A decision: karma, flags (numbers add up), and the journal.
    choose(id, choiceId) {
      const choice = CHAPTER[id].choices.find((c) => c.id === choiceId)
      addKarma(choice.karma)
      for (const [k, v] of Object.entries(choice.flags ?? {})) state.flags[k] = typeof v === 'number' ? (state.flags[k] ?? 0) + v : v
      state.done[id] = choiceId
      return choice
    },
    // Test mode: bring this chapter's regular next (lived chapters can be replayed).
    force(id) {
      forced = CHAPTER[id]
      delete state.done[id]
    },
    snapshot: () => ({ day: state.day, karma: getKarma(), flags: { ...state.flags }, done: { ...state.done } }),
  }
}
