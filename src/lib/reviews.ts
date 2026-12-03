// This app shows no real reviews: no free, keyless, anonymous API exists for
// genuine traveler reviews. These are clearly-labeled synthetic placeholders,
// deterministically generated per place name so the demo feels alive without
// pretending to be real data.

export interface DemoReview {
  id: string
  name: string
  avatarSeed: string
  rating: number
  text: string
  daysAgo: number
}

const NAMES = [
  'Mara',
  'Jonas',
  'Priya',
  'Lukas',
  'Elena',
  'Sam',
  'Noor',
  'Felix',
  'Ingrid',
  'Theo',
  'Yuki',
  'Carlos',
]

const OPENERS = [
  'Spent four days around {place} and did not want to leave.',
  '{place} completely exceeded what we expected.',
  "If you're on the fence about {place}, just go.",
  'Second visit to {place} and it was even better this time.',
  'The pace of life in {place} is exactly what we needed.',
  "{place} is one of those trips that's hard to put into words.",
]

const DETAILS = [
  'Mornings were quiet, evenings had a great energy — a good mix for any trip.',
  'Easy to get around, and every recommendation we got from locals paid off.',
  'A bit touristy in the centre, but five minutes off the main square it felt completely different.',
  'The food alone is worth the trip.',
  'Weather turned on day two, but there was still plenty to do indoors.',
  'Would plan another day or two if we went back — we rushed it a little.',
]

function hashString(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffled<T>(rand: () => number, arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function generateDemoReviews(placeName: string): DemoReview[] {
  const rand = mulberry32(hashString(placeName.toLowerCase()))
  const count = 4 + Math.floor(rand() * 2)

  const names = shuffled(rand, NAMES)
  const openers = shuffled(rand, OPENERS)
  const details = shuffled(rand, DETAILS)

  return Array.from({ length: count }, (_, i) => {
    const name = names[i % names.length]
    const rating = rand() < 0.65 ? 5 : rand() < 0.85 ? 4 : 3
    const text = `${openers[i % openers.length].replace('{place}', placeName)} ${details[i % details.length]}`

    return {
      id: `${placeName}-${i}`,
      name,
      avatarSeed: `${placeName}-${name}-${i}`,
      rating,
      text,
      daysAgo: 3 + Math.floor(rand() * 180),
    }
  })
}
