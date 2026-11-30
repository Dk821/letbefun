// Synthesised sound effects (no audio files). Follows the global sound setting.
// The shared useSound hook has five presets; gameplay needs more distinct sounds than that.
import { soundStore } from '../../services/storage/index.js'

export function createAudio() {
  let ctx = null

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

  function tone(type, from, to, length, volume, delay = 0) {
    const t = ctx.currentTime + delay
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

  const SOUNDS = {
    jump: () => tone('sine', 280, 560, 0.1, 0.05),
    spring: () => tone('triangle', 240, 1250, 0.28, 0.08),
    break: () => tone('square', 190, 60, 0.14, 0.04),
    vanish: () => tone('sine', 900, 300, 0.18, 0.03, 0.05),
    jetpack: () => {
      tone('sawtooth', 90, 240, 1.2, 0.045)
      tone('sawtooth', 240, 130, 1.1, 0.035, 1.1)
    },
    over: () => [392, 330, 262, 175].forEach((f, i) => tone('triangle', f, f * 0.94, 0.22, 0.07, i * 0.16)),
  }

  return {
    unlock,
    play(name) {
      if (ctx?.state === 'running' && soundStore.get()) SOUNDS[name]?.()
    },
    suspend() {
      ctx?.suspend().catch(() => {})
    },
    close() {
      ctx?.close().catch(() => {})
      ctx = null
    },
  }
}
