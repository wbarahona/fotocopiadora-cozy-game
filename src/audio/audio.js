// Chiptune music and sound effects, all made in code with Web Audio (pulse, triangle and
// noise voices, like a classic handheld). Browsers only allow sound after a tap, so nothing
// plays until unlock() is called from a tap; iPhones only allow it *inside* the tap itself, so
// main.js calls unlock() straight from the touch events. Without Web Audio (tests) it's a no-op.
// To save battery the sound sleeps (the AudioContext is suspended) while the game is hidden,
// and when nothing plays: no music and no effect for SLEEP_AFTER seconds. The music timer only
// runs while a song plays.
import { SONGS, songEvents } from './songs.js'

const SETTINGS_KEY = 'historia-de-fotocopias:sound'
const LOOKAHEAD = 0.15 // seconds of music scheduled ahead
const FADE = 0.8 // crossfade between songs
const SLEEP_AFTER = 1.5 // seconds of silence (no music) before the sound sleeps

const readSettings = () => {
  try {
    return { music: true, fx: true, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') }
  } catch {
    return { music: true, fx: true }
  }
}

const midiFreq = (m) => 440 * 2 ** ((m - 69) / 12)

export function createAudio() {
  const settings = readSettings()
  const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext
  let ctx = null
  let master, musicBus, fxBus, noise
  const pulses = {} // duty → PeriodicWave
  let current = null // { name, gain, events, length, stepDur, step, next }
  let wanted = null // song name that should be playing
  let timer = null // schedules the music; only while a song plays
  let heard = false // the sound has run at least once (a tap unlocked it)
  let sleepTimer = null
  let soundEnd = 0 // when the last effect scheduled ends (ctx time): the sound doesn't sleep before
  let canWakeAlone = true // false on devices that only wake the sound inside a tap: then it doesn't sleep on silence

  const save = () => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
    } catch {
      // not saved; fine
    }
  }

  // Pulse wave with a given duty cycle (12.5%, 25%, 50%): the classic handheld square.
  function pulse(duty) {
    if (pulses[duty]) return pulses[duty]
    const n = 32
    const real = new Float32Array(n), imag = new Float32Array(n)
    for (let k = 1; k < n; k++) real[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty)
    return (pulses[duty] = ctx.createPeriodicWave(real, imag))
  }

  // One note: oscillator → gain envelope → bus.
  function tone({ type = 'pulse', duty = 0.25, freq, to, at, dur, vol = 0.2, attack = 0.005, release = 0.05, bus }) {
    const osc = ctx.createOscillator()
    if (type === 'pulse') osc.setPeriodicWave(pulse(duty))
    else osc.type = type
    osc.frequency.setValueAtTime(freq, at)
    if (to) osc.frequency.exponentialRampToValueAtTime(to, at + dur)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(vol, at + attack)
    g.gain.setValueAtTime(vol, Math.max(at + attack, at + dur - release))
    g.gain.linearRampToValueAtTime(0, at + dur)
    osc.connect(g).connect(bus)
    osc.start(at)
    osc.stop(at + dur + 0.02)
    soundEnd = Math.max(soundEnd, at + dur)
  }

  // A burst of white noise, optionally low-passed (thumps) or high-passed (hats, sparks).
  // attack/release (optional): fade in and out evenly (steady sounds like rain) instead of the
  // usual burst that dies away.
  function hiss({ at, dur, vol = 0.2, filter, freq = 1000, to, attack, release, bus }) {
    const src = ctx.createBufferSource()
    src.buffer = noise
    src.loop = true // the noise buffer is a second long; longer hisses loop it
    let node = src
    if (filter) {
      const f = ctx.createBiquadFilter()
      f.type = filter
      f.frequency.setValueAtTime(freq, at)
      if (to) f.frequency.exponentialRampToValueAtTime(to, at + dur)
      node = node.connect(f)
    }
    const g = ctx.createGain()
    if (attack || release) {
      // Equal-power fades (sine curves), so two overlapping hisses (the rain's loop) cross-fade
      // without a dip in loudness.
      const a = attack ?? 0.01, r = release ?? 0.01
      const curve = (up) => Float32Array.from({ length: 32 }, (_, i) => vol * Math.sin(((up ? i : 31 - i) / 31) * (Math.PI / 2)))
      g.gain.setValueCurveAtTime(curve(true), at, a) // (starts at 0; no other event may overlap a curve)
      g.gain.setValueCurveAtTime(curve(false), at + dur - r, r)
    } else {
      g.gain.setValueAtTime(vol, at)
      g.gain.exponentialRampToValueAtTime(0.001, at + dur)
    }
    node.connect(g).connect(bus)
    src.start(at, Math.random() * 0.5)
    src.stop(at + dur + 0.02)
    soundEnd = Math.max(soundEnd, at + dur)
  }

  // ---- Music ---------------------------------------------------------------------

  const VOICES = {
    lead: (e, at, bus) => tone({ type: 'pulse', duty: 0.25, freq: midiFreq(e.note), at, dur: e.dur, vol: 0.09, release: 0.08, bus }),
    harmony: (e, at, bus) => tone({ type: 'pulse', duty: 0.125, freq: midiFreq(e.note), at, dur: e.dur, vol: 0.035, release: 0.06, bus }),
    bass: (e, at, bus) => tone({ type: 'triangle', freq: midiFreq(e.note), at, dur: e.dur, vol: 0.16, release: 0.06, bus }),
    hat: (e, at, bus) => hiss({ at, dur: 0.04, vol: 0.025, filter: 'highpass', freq: 7000, bus }),
    kick: (e, at, bus) => tone({ type: 'sine', freq: 120, to: 45, at, dur: 0.12, vol: 0.18, bus }),
    tom: (e, at, bus) => tone({ type: 'sine', freq: 260, to: 170, at, dur: 0.09, vol: 0.12, bus }), // punta's higher drum
  }

  function schedule() {
    if (!ctx || !current) return stopTimer()
    const s = current
    while (s.next < ctx.currentTime + LOOKAHEAD) {
      for (const e of s.events[s.step] ?? []) VOICES[e.voice]({ ...e, dur: e.steps * s.stepDur * 0.95 }, s.next, s.gain)
      s.next += s.stepDur
      s.step = (s.step + 1) % s.length
    }
  }

  function startSong(name) {
    const old = current
    current = null
    const now = ctx.currentTime
    if (old) {
      old.gain.gain.setValueAtTime(old.gain.gain.value, now)
      old.gain.gain.linearRampToValueAtTime(0, now + FADE)
      setTimeout(() => old.gain.disconnect(), FADE * 1000 + 100)
    }
    if (!name || !settings.music) {
      stopTimer()
      sleepSoon()
      return
    }
    const song = SONGS[name]
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(1, now + FADE)
    gain.connect(musicBus)
    const { events, length } = songEvents(song)
    current = { name, gain, events, length, stepDur: 60 / song.bpm / 4, step: 0, next: now + 0.05 }
    clearTimeout(sleepTimer)
    if (ctx.state === 'suspended' && !hidden()) ctx.resume()
    if (!timer) timer = setInterval(schedule, 25)
  }

  function stopTimer() {
    clearInterval(timer)
    timer = null
  }

  const hidden = () => globalThis.document?.hidden === true

  // No music and no effect for a moment: the sound sleeps (effects wake it up). It waits for the
  // last effect to finish first (long ones like thunder or the rain were being cut short).
  function sleepSoon() {
    clearTimeout(sleepTimer)
    if (!canWakeAlone) return
    const left = ctx ? Math.max(0, soundEnd - ctx.currentTime) : 0
    sleepTimer = setTimeout(() => {
      if (ctx && !current && ctx.state === 'running') ctx.suspend()
    }, (left + SLEEP_AFTER) * 1000)
  }

  // Hidden (another app, screen locked): sleep. Back: wake if there's music to play.
  globalThis.document?.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (hidden()) {
      clearTimeout(sleepTimer)
      stopTimer()
      ctx.suspend()
    } else if (current) {
      ctx.resume()
      if (!timer) timer = setInterval(schedule, 25)
    }
  })

  // ---- Sound effects -------------------------------------------------------------

  const FX = {
    tap: (t, b) => tone({ freq: 880, at: t, dur: 0.04, vol: 0.08, duty: 0.5, bus: b }),
    nope: (t, b) => {
      tone({ freq: 196, at: t, dur: 0.07, vol: 0.1, duty: 0.5, bus: b })
      tone({ freq: 147, at: t + 0.08, dur: 0.1, vol: 0.1, duty: 0.5, bus: b })
    },
    // A stomach growling: a low, wobbly rumble.
    growl: (t, b) => {
      for (let i = 0; i < 3; i++) tone({ type: 'triangle', freq: 70 + i * 12, to: 48 + i * 6, at: t + i * 0.16, dur: 0.22, vol: 0.16, bus: b })
      hiss({ at: t, dur: 0.5, vol: 0.05, filter: 'lowpass', freq: 220, bus: b })
    },
    // A bite and a quick chew.
    munch: (t, b) => {
      hiss({ at: t, dur: 0.06, vol: 0.12, filter: 'bandpass', freq: 1800, bus: b })
      hiss({ at: t + 0.12, dur: 0.05, vol: 0.07, filter: 'bandpass', freq: 1200, bus: b })
      hiss({ at: t + 0.22, dur: 0.05, vol: 0.07, filter: 'bandpass', freq: 1200, bus: b })
    },
    miau: (t, b) => {
      tone({ freq: 520, to: 880, at: t, dur: 0.14, vol: 0.09, duty: 0.125, bus: b })
      tone({ freq: 880, to: 440, at: t + 0.14, dur: 0.3, vol: 0.09, duty: 0.125, release: 0.12, bus: b })
    },
    bell: (t, b) => {
      tone({ type: 'triangle', freq: 1319, at: t, dur: 0.5, vol: 0.12, release: 0.45, bus: b })
      tone({ type: 'triangle', freq: 1760, at: t + 0.12, dur: 0.6, vol: 0.1, release: 0.55, bus: b })
    },
    // A dog's bark: two short woofs, falling.
    bark: (t, b) => {
      for (const at of [0, 0.2]) {
        tone({ freq: 380, to: 210, at: t + at, dur: 0.11, vol: 0.09, duty: 0.25, release: 0.06, bus: b })
        hiss({ at: t + at, dur: 0.07, vol: 0.06, filter: 'bandpass', freq: 900, bus: b })
      }
    },
    // A street vendor's little hand bell: tilín tilín tilín (each a high note and a lower one).
    handbell: (t, b) => {
      for (let i = 0; i < 3; i++)
        for (const [k, f] of [2349, 1976].entries()) tone({ type: 'triangle', freq: f, at: t + i * 0.3 + k * 0.09, dur: 0.14, vol: 0.05, release: 0.12, bus: b })
    },
    coin: (t, b) => {
      tone({ freq: 988, at: t, dur: 0.06, vol: 0.09, duty: 0.5, bus: b })
      tone({ freq: 1319, at: t + 0.06, dur: 0.22, vol: 0.09, duty: 0.5, release: 0.18, bus: b })
    },
    clin: (t, b) => {
      hiss({ at: t, dur: 0.08, vol: 0.12, filter: 'highpass', freq: 3000, bus: b })
      tone({ type: 'triangle', freq: 2093, at: t + 0.04, dur: 0.4, vol: 0.12, release: 0.35, bus: b })
      tone({ type: 'triangle', freq: 2637, at: t + 0.09, dur: 0.45, vol: 0.1, release: 0.4, bus: b })
    },
    beep: (t, b) => tone({ freq: 1200, at: t, dur: 0.09, vol: 0.08, duty: 0.5, bus: b }),
    ding: (t, b) => {
      tone({ type: 'sine', freq: 1568, at: t, dur: 0.8, vol: 0.14, release: 0.75, bus: b })
      tone({ type: 'sine', freq: 2349, at: t, dur: 0.6, vol: 0.06, release: 0.55, bus: b })
    },
    ready: (t, b) => {
      tone({ freq: 784, at: t, dur: 0.08, vol: 0.07, duty: 0.25, bus: b })
      tone({ freq: 1047, at: t + 0.09, dur: 0.14, vol: 0.07, duty: 0.25, bus: b })
    },
    copier: (t, b) => {
      tone({ type: 'sawtooth', freq: 70, to: 90, at: t, dur: 1.2, vol: 0.05, attack: 0.1, release: 0.3, bus: b })
      hiss({ at: t, dur: 1.2, vol: 0.05, filter: 'bandpass', freq: 600, to: 2000, bus: b })
    },
    printer: (t, b) => {
      for (let i = 0; i < 10; i++) {
        hiss({ at: t + i * 0.09, dur: 0.05, vol: 0.06, filter: 'bandpass', freq: 1800, bus: b })
        tone({ freq: 220, at: t + i * 0.09, dur: 0.03, vol: 0.03, duty: 0.5, bus: b })
      }
    },
    scan: (t, b) => tone({ type: 'sine', freq: 300, to: 900, at: t, dur: 1.1, vol: 0.05, attack: 0.1, release: 0.2, bus: b }),
    punch: (t, b) => {
      hiss({ at: t, dur: 0.12, vol: 0.2, filter: 'lowpass', freq: 900, bus: b })
      tone({ freq: 90, to: 50, at: t, dur: 0.12, vol: 0.12, duty: 0.5, bus: b })
    },
    wrench: (t, b) => {
      tone({ type: 'triangle', freq: 2500, at: t, dur: 0.12, vol: 0.08, release: 0.1, bus: b })
      tone({ type: 'triangle', freq: 3100, at: t + 0.14, dur: 0.16, vol: 0.08, release: 0.14, bus: b })
    },
    // Thunder close by: a crack, then a long rolling rumble.
    thunder: (t, b) => {
      hiss({ at: t, dur: 0.25, vol: 0.28, filter: 'highpass', freq: 1800, to: 400, bus: b })
      hiss({ at: t + 0.05, dur: 2.6, vol: 0.34, filter: 'lowpass', freq: 600, to: 60, bus: b })
      for (let i = 0; i < 4; i++) hiss({ at: t + 0.4 + i * 0.45 + Math.random() * 0.2, dur: 0.7, vol: 0.16, filter: 'lowpass', freq: 220, to: 70, bus: b })
      tone({ type: 'sine', freq: 60, to: 32, at: t + 0.05, dur: 1.6, vol: 0.18, release: 1, bus: b })
    },
    // Thunder far away: only a soft, low rumble.
    rumble: (t, b) => {
      hiss({ at: t, dur: 2.4, vol: 0.18, filter: 'lowpass', freq: 260, to: 70, attack: 0.4, release: 1.4, bus: b })
      for (let i = 0; i < 3; i++) hiss({ at: t + 0.3 + i * 0.5 + Math.random() * 0.2, dur: 0.8, vol: 0.08, filter: 'lowpass', freq: 160, bus: b })
    },
    // Rain: a soft hiss, replayed overlapping while it rains (world/weather.js).
    rain: (t, b) => hiss({ at: t, dur: 2.2, vol: 0.045, filter: 'bandpass', freq: 2400, attack: 0.3, release: 0.3, bus: b }),
    drizzle: (t, b) => hiss({ at: t, dur: 2.2, vol: 0.02, filter: 'highpass', freq: 3500, attack: 0.3, release: 0.3, bus: b }),
    boom: (t, b) => {
      hiss({ at: t, dur: 0.7, vol: 0.35, filter: 'lowpass', freq: 1500, to: 120, bus: b })
      tone({ type: 'sine', freq: 90, to: 35, at: t, dur: 0.5, vol: 0.25, bus: b })
    },
    sparks: (t, b) => {
      for (let i = 0; i < 9; i++) hiss({ at: t + Math.random() * 1.4, dur: 0.03, vol: 0.08, filter: 'highpass', freq: 5000, bus: b })
    },
    mop: (t, b) => {
      for (let i = 0; i < 4; i++) hiss({ at: t + i * 0.3, dur: 0.22, vol: 0.07, filter: 'bandpass', freq: 900, to: 2200, bus: b })
    },
    sparkle: (t, b) => {
      for (const [i, f] of [1568, 2093, 2637].entries()) tone({ type: 'triangle', freq: f, at: t + i * 0.07, dur: 0.18, vol: 0.08, release: 0.15, bus: b })
    },
    water: (t, b) => {
      for (let i = 0; i < 12; i++) hiss({ at: t + i * 0.1, dur: 0.14, vol: 0.06, filter: 'lowpass', freq: 1400 - (i % 3) * 300, bus: b })
    },
    bubbles: (t, b) => {
      for (let i = 0; i < 4; i++) tone({ type: 'sine', freq: 300 + i * 80, to: 600 + i * 90, at: t + i * 0.16, dur: 0.08, vol: 0.09, bus: b })
    },
    gulp: (t, b) => {
      for (let i = 0; i < 2; i++) tone({ type: 'sine', freq: 320, to: 140, at: t + i * 0.28, dur: 0.12, vol: 0.12, bus: b })
    },
    // Someone's compu with the speakers way up: a tinny little loop (about 1.8 s).
    bulla: (t, b) => {
      for (const [i, n] of [76, 0, 79, 76, 81, 0, 79, 72, 74, 0, 76, 72].entries()) {
        if (n) tone({ freq: midiFreq(n), at: t + i * 0.15, dur: 0.11, vol: 0.06, duty: 0.125, bus: b })
        if (i % 3 !== 1) hiss({ at: t + i * 0.15, dur: 0.05, vol: 0.06, filter: 'bandpass', freq: 2600, bus: b })
      }
    },
    grito: (t, b) => {
      tone({ type: 'sawtooth', freq: 320, to: 640, at: t, dur: 0.16, vol: 0.07, bus: b })
      tone({ type: 'sawtooth', freq: 620, to: 380, at: t + 0.16, dur: 0.22, vol: 0.07, bus: b })
    },
    boxes: (t, b) => {
      hiss({ at: t, dur: 0.15, vol: 0.18, filter: 'lowpass', freq: 500, bus: b })
      tone({ type: 'sine', freq: 95, to: 55, at: t, dur: 0.15, vol: 0.18, bus: b })
    },
  }

  return {
    get settings() {
      return { ...settings }
    },
    // A tap has let the sound work (it may be sleeping now, to save battery).
    get unlocked() {
      return heard
    },
    // Call from a tap (inside the touch event on iPhones): creates or wakes the audio and starts
    // the wanted song.
    unlock() {
      if (!AC) return
      if (!ctx) {
        // iPhones: play as a game does, even with the ring/silent switch on (it pauses other audio).
        try {
          if (globalThis.navigator?.audioSession) globalThis.navigator.audioSession.type = 'playback'
        } catch {
          // older iOS: the silent switch mutes it
        }
        ctx = new AC()
        ctx.onstatechange = () => {
          if (ctx.state === 'running') heard = true
        }
        master = ctx.createGain()
        master.gain.value = 0.7
        master.connect(ctx.destination)
        musicBus = ctx.createGain()
        musicBus.gain.value = 0.6
        musicBus.connect(master)
        fxBus = ctx.createGain()
        fxBus.connect(master)
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
        const data = noise.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
        // A silent instant, played inside the tap: older iPhones need it to really unlock.
        const blip = ctx.createBufferSource()
        blip.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
        blip.connect(ctx.destination)
        blip.start(0)
        if (wanted) startSong(wanted)
        else sleepSoon()
      }
      if (ctx.state === 'suspended' && !hidden()) {
        ctx.resume()
        if (!current) sleepSoon()
      }
      if (ctx.state === 'running') heard = true
    },
    // Which song should play ('intro' | 'shop' | 'street' | null). Safe to call every frame.
    music(name) {
      if (name === wanted && (!ctx || current?.name === name || !settings.music)) return
      wanted = name
      if (ctx) startSong(name)
    },
    fx(name) {
      if (!ctx || !settings.fx || !FX[name] || hidden()) return
      const play = () => {
        FX[name](ctx.currentTime + 0.01, fxBus)
        if (!current) sleepSoon()
      }
      if (ctx.state === 'running') return play()
      // Asleep: wake it (a few ms late, fine for an effect). Devices that refuse without a tap
      // keep the sound awake from now on, so no effect gets lost.
      ctx.resume().then(
        () => (ctx.state === 'running' ? play() : (canWakeAlone = false)),
        () => (canWakeAlone = false),
      )
    },
    setMusic(on) {
      settings.music = on
      save()
      if (ctx) startSong(on ? wanted : null)
    },
    setFx(on) {
      settings.fx = on
      save()
    },
    stop() {
      stopTimer()
      clearTimeout(sleepTimer)
    },
    // For tests and dev tools.
    inspect: () => ({ state: ctx?.state ?? 'none', timer: timer !== null, song: current?.name ?? null, heard, canWakeAlone }),
  }
}

// One shared instance, so any module can play an effect: sfx('coin').
let shared = null
export const setAudio = (audio) => (shared = audio)
export const getAudio = () => shared
export const sfx = (name) => shared?.fx(name)
