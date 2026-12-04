// Synthesised effects and a short music loop (no audio files). Follows the global sound setting.
import { soundStore } from '../../services/storage/index.js'

const BEAT = 0.22
// Bass notes and a sparse melody, in Hz. 0 is a rest.
const BASS = [110, 0, 165, 0, 110, 0, 165, 0, 87, 0, 131, 0, 98, 0, 147, 0]
const LEAD = [440, 0, 0, 523, 0, 659, 0, 0, 349, 0, 440, 0, 392, 0, 494, 0]

export function createAudio() {
  let ctx = null
  let noise = null
  let timer = 0
  let beat = 0
  let nextAt = 0
  let wantMusic = false

  /** Must be called from a click, tap or key press: browsers block audio before that. */
  function unlock() {
    if (!soundStore.get()) return
    try {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      ctx ||= new AC()
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    } catch {
      ctx = null
    }
  }

  function tone(type, from, to, length, volume, delay = 0, at = null) {
    const t = at ?? ctx.currentTime + delay
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(from, t)
    o.frequency.exponentialRampToValueAtTime(to, t + length)
    g.gain.setValueAtTime(volume, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + length)
    o.connect(g).connect(ctx.destination)
    o.start(t)
    o.stop(t + length)
  }

  /** A burst of filtered noise: the air around a throw, the crunch of wood. */
  function hiss(frequency, endFrequency, length, volume, delay = 0) {
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate)
      const data = noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    const t = ctx.currentTime + delay
    const source = ctx.createBufferSource()
    const filter = ctx.createBiquadFilter()
    const g = ctx.createGain()
    source.buffer = noise
    filter.type = 'bandpass'
    filter.Q.value = 1.2
    filter.frequency.setValueAtTime(frequency, t)
    filter.frequency.exponentialRampToValueAtTime(endFrequency, t + length)
    g.gain.setValueAtTime(volume, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + length)
    source.connect(filter).connect(g).connect(ctx.destination)
    source.start(t)
    source.stop(t + length)
  }

  const SOUNDS = {
    throw: () => hiss(900, 3200, 0.1, 0.12),
    stick: () => {
      tone('triangle', 190, 70, 0.11, 0.16)
      hiss(1800, 500, 0.06, 0.16)
    },
    apple: () => {
      tone('sine', 660, 990, 0.09, 0.09)
      tone('sine', 990, 1480, 0.14, 0.08, 0.07)
      hiss(2400, 1200, 0.09, 0.08)
    },
    hit: () => {
      tone('square', 1250, 640, 0.12, 0.07)
      tone('sawtooth', 220, 55, 0.42, 0.1, 0.04)
      hiss(3500, 700, 0.18, 0.18)
    },
    break: () => {
      hiss(900, 160, 0.35, 0.28)
      tone('triangle', 150, 45, 0.3, 0.14)
    },
    complete: () => [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.2, 0.08, i * 0.09)),
    over: () => [330, 262, 196].forEach((f, i) => tone('triangle', f, f * 0.94, 0.24, 0.07, i * 0.15)),
    click: () => tone('sine', 520, 620, 0.06, 0.06),
  }

  function schedule() {
    if (!ctx || ctx.state !== 'running') return
    if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05
    while (nextAt < ctx.currentTime + 0.35) {
      const i = beat % BASS.length
      if (BASS[i]) tone('triangle', BASS[i], BASS[i], 0.2, 0.035, 0, nextAt)
      if (LEAD[i]) tone('sine', LEAD[i], LEAD[i], 0.26, 0.018, 0, nextAt)
      beat += 1
      nextAt += BEAT
    }
  }

  function music(on) {
    wantMusic = on && soundStore.get()
    if (wantMusic && !timer) timer = setInterval(schedule, 100)
    else if (!wantMusic && timer) {
      clearInterval(timer)
      timer = 0
    }
  }

  return {
    unlock,
    music,
    play(name) {
      if (ctx?.state === 'running' && soundStore.get()) SOUNDS[name]?.()
    },
    close() {
      music(false)
      ctx?.close().catch(() => {})
      ctx = null
      noise = null
      nextAt = 0
    },
  }
}
