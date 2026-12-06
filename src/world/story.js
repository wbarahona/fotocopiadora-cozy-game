// The story's state (PLAN-historia.md): the story day (1 to 80, then free play), the hidden karma
// (world/karma.js), flags for later chapters and the chapters lived ({ id: choice }, plus the line
// each left in the journal). Chapters come as visits: due() says which regular should walk in now.
// A chapter's text and choices can depend on what happened before (functions of ctx()); one whose
// `when(ctx)` is false is skipped (done: 'skip', hidden in the journal).
import { CHAPTERS, CHAPTER } from '../data/story/chapters.js'
import { getKarma, setKarma, addKarma, karmaTier } from './karma.js'

export function createStory(saved = null) {
  const state = { day: saved?.day ?? 1, flags: { ...(saved?.flags ?? {}) }, done: { ...(saved?.done ?? {}) }, journal: { ...(saved?.journal ?? {}) } }
  setKarma(saved?.karma ?? 0)
  let visiting = null // the chapter whose regular is in the shop now
  let forced = null // test mode: this chapter's visit comes next, whatever the day

  // What chapters can look at: flags, the karma's tier, what was decided.
  const ctx = () => ({ flags: state.flags, tier: karmaTier(), done: state.done })
  const resolve = (v) => (typeof v === 'function' ? v(ctx()) : v)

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
    get journal() {
      return state.journal
    },
    get visiting() {
      return visiting
    },
    ctx,
    textOf: (chapter) => resolve(chapter.text),
    choicesOf: (chapter) => resolve(chapter.choices),
    nextDay() {
      state.day++
    },
    // The chapter whose regular should come in now (from its day on, after its hour), or null.
    due(hours) {
      if (visiting) return null
      if (forced) return forced
      for (const c of CHAPTERS) {
        if (state.done[c.id] || c.day > state.day || hours < c.hour) continue
        if (c.when && !c.when(ctx())) {
          state.done[c.id] = 'skip' // not for this year (what you decided before)
          continue
        }
        return c
      }
      return null
    },
    arrived(chapter) {
      visiting = chapter
      if (forced === chapter) forced = null
    },
    left() {
      visiting = null
    },
    // A decision: karma, flags (numbers add up), the journal's line. choices: as offered.
    choose(id, choiceId, choices = resolve(CHAPTER[id].choices)) {
      const choice = choices.find((c) => c.id === choiceId)
      addKarma(choice.karma ?? 0)
      for (const [k, v] of Object.entries(choice.flags ?? {})) state.flags[k] = typeof v === 'number' ? (state.flags[k] ?? 0) + v : v
      state.done[id] = choiceId
      state.journal[id] = choice.journal
      return choice
    },
    // Test mode: bring this chapter's regular next (lived chapters can be replayed).
    force(id) {
      forced = CHAPTER[id]
      delete state.done[id]
    },
    snapshot: () => ({ day: state.day, karma: getKarma(), flags: JSON.parse(JSON.stringify(state.flags)), done: { ...state.done }, journal: { ...state.journal } }),
  }
}
