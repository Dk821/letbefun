// Synthesised chip sounds and an original background loop (no audio files). Follows the global sound setting.
import { soundStore } from '../../services/storage/index.js'

// Two bars of bass and melody, in Hz. 0 is a rest.
const BASS = [110, 0, 165, 0, 110, 0, 165, 0, 87, 0, 131, 0, 98, 0, 147, 0]
const LEAD = [440, 0, 523, 659, 0, 523, 0, 0, 349, 0, 440, 523, 392, 0, 494, 0]
const BEAT = 0.16

export function createAudio() {
  let ctx = null
  let timer = null
  let beat = 0
  let next = 0
  let blip = false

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

  function tone(type, from, to, length, volume, at = ctx.currentTime) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(from, at)
    o.frequency.exponentialRampToValueAtTime(to, at + length)
    g.gain.setValueAtTime(volume, at)
    g.gain.exponentialRampToValueAtTime(0.0001, at + length)
    o.connect(g).connect(ctx.destination)
    o.start(at)
    o.stop(at + length)
  }

  const notes = (list, gap, length, volume = 0.05) =>
    list.forEach((f, i) => tone('square', f, f, length, volume, ctx.currentTime + i * gap))

  const SOUNDS = {
    pellet: () => {
      blip = !blip
      tone('square', blip ? 330 : 440, blip ? 440 : 330, 0.055, 0.03)
    },
    power: () => notes([262, 392, 523, 392, 523, 784], 0.06, 0.08),
    ghost: () => tone('sawtooth', 200, 1400, 0.3, 0.07),
    death: () => {
      for (let i = 0; i < 7; i++) tone('square', 700 - i * 85, 520 - i * 70, 0.16, 0.05, ctx.currentTime + i * 0.17)
    },
    level: () => notes([523, 659, 784, 1047, 784, 1047], 0.11, 0.14),
    start: () => notes([392, 523, 659, 523, 784], 0.13, 0.13),
  }

  const audible = () => ctx?.state === 'running' && soundStore.get()

  function schedule() {
    if (!audible()) return
    // Queue notes slightly ahead of time so the rhythm stays steady.
    if (next < ctx.currentTime) next = ctx.currentTime + 0.05
    while (next < ctx.currentTime + 0.3) {
      const i = beat++ % BASS.length
      if (BASS[i]) tone('triangle', BASS[i], BASS[i], BEAT * 0.9, 0.045, next)
      if (LEAD[i] && beat % 64 > 32) tone('square', LEAD[i], LEAD[i], BEAT * 0.6, 0.012, next)
      next += BEAT
    }
  }

  function stopMusic() {
    clearInterval(timer)
    timer = null
  }

  return {
    unlock,
    play(name) {
      if (audible()) SOUNDS[name]?.()
    },
    music(on) {
      if (!on) return stopMusic()
      if (!timer) timer = setInterval(schedule, 100)
      return undefined
    },
    suspend() {
      stopMusic()
      ctx?.suspend().catch(() => {})
    },
    close() {
      stopMusic()
      ctx?.close().catch(() => {})
      ctx = null
    },
  }
}
