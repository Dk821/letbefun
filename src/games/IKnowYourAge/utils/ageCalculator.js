// Entertainment-only age guessing. Pure functions with every tunable number in AGE_CONFIG.
// Idea: each generation is expected to be more or less familiar with memories from each era.
// We compare the player's whole answer pattern with those expectations and pick the closest fit,
// so no single answer can decide the result.

export const GENERATIONS = {
  alpha: { name: 'Gen Alpha', born: [2013, 2024] },
  genz: { name: 'Gen Z', born: [1997, 2012] },
  millennial: { name: 'Millennials', born: [1981, 1996] },
  genx: { name: 'Gen X', born: [1965, 1980] },
  boomer: { name: 'Baby Boomers', born: [1946, 1964] },
}

export const AGE_CONFIG = {
  questionsPerQuiz: 11,
  choicePerQuiz: 3, // "which one?" questions per quiz; questions marked `always` come first
  choiceStrength: 0.6, // how much an untypical choice counts against a generation
  // Familiarity (0 to 1) for the four answers, in the order they are shown.
  familiarity: [1, 2 / 3, 1 / 3, 0],
  // expected[generation][era of the question]
  expected: {
    alpha: { boomer: 0.05, genx: 0.08, millennial: 0.1, genz: 0.45, alpha: 0.93 },
    genz: { boomer: 0.12, genx: 0.2, millennial: 0.4, genz: 0.93, alpha: 0.55 },
    millennial: { boomer: 0.28, genx: 0.58, millennial: 0.92, genz: 0.55, alpha: 0.22 },
    genx: { boomer: 0.62, genx: 0.92, millennial: 0.65, genz: 0.25, alpha: 0.12 },
    boomer: { boomer: 0.93, genx: 0.65, millennial: 0.3, genz: 0.1, alpha: 0.08 },
  },
  // How much each category tells us about age.
  categoryWeight: { tech: 1.2, music: 1.1, toys: 0.9, tv: 1, net: 1.15, school: 0.95, food: 0.7, gaming: 1, comms: 1.15, life: 0.85 },
  sharpness: 3.2, // higher = more decisive generation probabilities
  rangeWidth: 10, // years shown in the estimated age range
  confidence: { high: 0.72, medium: 0.48 },
}

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

function shuffle(list, random) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Draws one quiz: no repeats, every era covered as evenly as possible (so every generation
 * can be told apart), and as many different categories as possible.
 */
export function pickQuestions(pool, count = AGE_CONFIG.questionsPerQuiz, random = Math.random) {
  const mixed = shuffle(pool, random)
  const choices = mixed.filter((q) => q.type === 'choice').sort((a, b) => Boolean(b.always) - Boolean(a.always)).slice(0, AGE_CONFIG.choicePerQuiz)
  const byEra = new Map()
  for (const q of mixed.filter((x) => x.type !== 'choice')) {
    if (!byEra.has(q.era)) byEra.set(q.era, [])
    byEra.get(q.era).push(q)
  }
  const used = {}
  const picked = choices.slice(0, count)
  for (const q of picked) used[q.category] = (used[q.category] || 0) + 1
  const total = Math.min(count, picked.length + [...byEra.values()].reduce((n, list) => n + list.length, 0))
  while (picked.length < total) {
    for (const era of shuffle([...byEra.keys()], random)) {
      const left = byEra.get(era)
      if (picked.length >= count || !left.length) continue
      let best = 0
      left.forEach((q, i) => {
        if ((used[q.category] || 0) < (used[left[best].category] || 0)) best = i
      })
      const [q] = left.splice(best, 1)
      used[q.category] = (used[q.category] || 0) + 1
      picked.push(q)
    }
  }
  return shuffle(picked, random)
}

/** `responses` is [{ question, answer }] where answer is the index 0..3 of the chosen option. */
export function estimateAge(responses, { config = AGE_CONFIG, year = new Date().getFullYear() } = {}) {
  const keys = Object.keys(GENERATIONS)
  const fit = keys.map((gen, g) => {
    let error = 0
    let total = 0
    for (const { question, answer } of responses) {
      const weight = config.categoryWeight[question.category] ?? 1
      const gap = question.type === 'choice'
        ? config.choiceStrength * (1 - question.typical[answer][g]) ** 2
        : (config.familiarity[answer] - config.expected[gen][question.era]) ** 2
      error += weight * gap
      total += weight
    }
    return total ? error / total : 0
  })

  // Softmax over the (negative) errors, scaled by how many answers we have.
  const evidence = responses.length * config.sharpness
  const lowest = Math.min(...fit)
  const raw = fit.map((e) => Math.exp(-(e - lowest) * evidence))
  const sum = raw.reduce((a, b) => a + b, 0)
  const probabilities = Object.fromEntries(keys.map((k, i) => [k, raw[i] / sum]))
  const generation = keys[fit.indexOf(lowest)]

  const ages = (k) => [year - GENERATIONS[k].born[1], year - GENERATIONS[k].born[0]]
  // Blend the midpoints so a close call leans toward its neighbour, then stay inside the winner.
  const blended = keys.reduce((acc, k) => acc + probabilities[k] * ((ages(k)[0] + ages(k)[1]) / 2), 0)
  const [youngest, oldest] = ages(generation)
  const half = config.rangeWidth / 2
  let range
  if (generation === 'alpha') range = `${oldest} or younger`
  else {
    const centre = Math.round(clamp(blended, youngest + half, oldest - half))
    range = `${centre - half}–${centre + half} years`
  }

  // The same answer to nearly everything tells us little, whatever the probabilities say.
  const memories = responses.filter((r) => r.question.type !== 'choice')
  const counts = [0, 0, 0, 0]
  memories.forEach((r) => counts[r.answer]++)
  const sameShare = memories.length ? Math.max(...counts) / memories.length : 0
  const score = probabilities[generation] * (sameShare > 0.8 ? 0.5 : 1) * Math.min(1, responses.length / 8)
  const level = score >= config.confidence.high ? 'High' : score >= config.confidence.medium ? 'Medium' : 'Low'

  return { generation, range, probabilities, confidence: { level, percent: Math.round(score * 100) } }
}

export const RESULT_PROFILES = {
  alpha: { title: 'Gen Alpha Spark!', description: 'Touchscreens came first and everything else second. On-demand cartoons, viral snacks and asking a machine for help feel completely normal to you.' },
  genz: { title: 'Gen Z Glow!', description: 'You grew up fluent in short videos, group chats and block-built worlds, with just enough memory of older gadgets to find them charming.' },
  millennial: { title: 'Millennial Energy!', description: 'You remember the transition from physical music to digital playlists, the early internet, and the golden age of classic mobile games.' },
  genx: { title: 'Gen X Cool!', description: 'Mixtapes, arcade queues and payphones: you learned to wait, to rewind and to work things out for yourself.' },
  boomer: { title: 'Boomer Wisdom!', description: 'Records, rotary dials and letters in the post. Your memories come from a time when things were slower and built to be fixed.' },
}
