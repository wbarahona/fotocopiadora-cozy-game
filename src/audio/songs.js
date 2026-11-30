// The game's three songs, original chiptune compositions written as data:
//   intro  - title screen, calm morning (C major)
//   shop   - inside the shop, cozy and easy to hear for a long time (F major)
//   street - the block outside, upbeat with a light Honduran punta beat (G major)
// Time is in 16th-note steps; a bar is 16 steps. Melodies are "NOTE steps" pairs ("r" = rest).

export const SONGS = {
  intro: {
    bpm: 84,
    chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G'],
    melody: `
      E5 4, G5 4, C6 4, B5 4 | A5 6, G5 2, E5 8 | F5 4, A5 4, C6 4, A5 4 | G5 8, D5 4, B4 4 |
      E5 4, G5 4, C6 6, D6 2 | E6 4, C6 4, A5 8 | F5 4, A5 2, G5 2, F5 4, E5 4 | D5 6, E5 2, D5 4, B4 4`,
    harmony: 'arp',
    bass: 'half',
    drums: {},
  },

  shop: {
    bpm: 92,
    chords: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C', 'F', 'F'],
    melody: `
      A4 4, C5 4, F5 6, E5 2 | D5 4, F5 4, A5 8 | G5 4, F5 4, D5 4, F5 4 | E5 8, C5 4, r 4 |
      A4 4, C5 4, F5 4, G5 4 | A5 6, G5 2, E5 4, C5 4 | D5 4, F5 4, Bb5 4, A5 4 | G5 12, r 4 |
      F5 4, E5 4, D5 4, A4 4 | Bb4 4, D5 4, F5 8 | A5 4, G5 4, F5 4, C5 4 | E5 4, G5 4, C6 8 |
      D6 4, C6 4, Bb5 4, A5 4 | G5 4, E5 4, C5 4, E5 4 | F5 8, A5 4, C6 4 | F5 12, r 4`,
    harmony: 'arp',
    bass: 'half',
    drums: { hat: [4, 12] },
  },

  street: {
    bpm: 128,
    chords: ['G', 'G', 'C', 'D', 'G', 'G', 'D', 'G', 'C', 'C', 'G', 'G', 'D', 'D', 'G', 'G'],
    melody: `
      B4 2, D5 2, G5 3, G5 3, A5 2, B5 4 | A5 2, G5 2, D5 4, r 2, D5 2, E5 2, G5 2 |
      E5 3, E5 3, G5 2, C6 4, B5 2, A5 2 | F#5 3, A5 3, F#5 2, D5 4, r 4 |
      B4 2, D5 2, G5 3, G5 3, A5 2, B5 4 | D6 3, B5 3, G5 2, A5 4, r 4 |
      A5 3, F#5 3, D5 2, E5 2, F#5 2, A5 4 | G5 12, r 4 |
      G5 2, A5 2, C6 3, C6 3, B5 2, A5 4 | G5 3, E5 3, C5 2, E5 4, r 4 |
      D5 2, G5 2, B5 3, B5 3, A5 2, G5 4 | B5 3, A5 3, G5 2, D5 4, r 4 |
      F#5 2, A5 2, D6 3, D6 3, C6 2, A5 4 | F#5 3, E5 3, D5 2, A4 4, r 4 |
      B4 2, D5 2, G5 2, B5 2, D6 3, B5 3, G5 2 | G5 8, D5 4, G5 4`,
    harmony: 'stabs', // offbeat chord stabs
    bass: 'punta', // bouncing root-fifth with the drum's syncopation
    // Punta-style drums: low drum on the syncopated "1, a, 3, a", higher drum answering, shaker on 8ths.
    drums: { kick: [0, 3, 8, 11], tom: [6, 13, 14], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
  },
}

const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
// "F#5" → MIDI number.
export function midi(name) {
  const m = name.match(/^([A-G])([#b]?)(-?\d)$/)
  if (!m) throw new Error(`bad note "${name}"`)
  return 12 * (Number(m[3]) + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)
}

// "Am" → MIDI notes of the triad around octave 4 (root, third, fifth).
function chord(name) {
  const m = name.match(/^([A-G][#b]?)(m?)$/)
  const root = midi(`${m[1]}4`)
  return [root, root + (m[2] ? 3 : 4), root + 7]
}

const BASS = {
  half: (c) => [[0, c[0] - 24, 7], [8, c[2] - 24, 7]],
  punta: (c) => [[0, c[0] - 24, 3], [3, c[0] - 24, 3], [6, c[2] - 24, 2], [8, c[0] - 24, 3], [11, c[0] - 24, 3], [14, c[2] - 24, 2]],
}
const HARMONY = {
  // gentle 8th-note arpeggio: root, third, fifth, third
  arp: (c) => [0, 2, 4, 6, 8, 10, 12, 14].map((s, i) => [s, c[[0, 1, 2, 1][i % 4]], 2]),
  // short chord stabs on the offbeats
  stabs: (c) => [2, 6, 10, 14].flatMap((s) => c.map((n) => [s, n + 12, 1])),
}

// Turns a song into events per step: { voice, note, steps }.
export function songEvents(song) {
  const length = song.chords.length * 16
  const events = Array.from({ length }, () => [])
  const add = (step, e) => events[step % length].push(e)

  let step = 0
  song.melody
    .split('|')
    .forEach((bar, b) => {
      const start = b * 16
      step = start
      for (const token of bar.split(',').map((t) => t.trim()).filter(Boolean)) {
        const [name, steps] = token.split(/\s+/)
        if (name !== 'r') add(step, { voice: 'lead', note: midi(name), steps: Number(steps) })
        step += Number(steps)
      }
      if (step - start !== 16) throw new Error(`bar ${b + 1} has ${step - start} steps, not 16`)
    })

  song.chords.forEach((name, b) => {
    const c = chord(name)
    for (const [s, note, steps] of BASS[song.bass](c)) add(b * 16 + s, { voice: 'bass', note, steps })
    for (const [s, note, steps] of HARMONY[song.harmony](c)) add(b * 16 + s, { voice: 'harmony', note, steps })
    for (const [voice, steps] of Object.entries(song.drums)) for (const s of steps) add(b * 16 + s, { voice, note: 0, steps: 1 })
  })
  return { events, length }
}
