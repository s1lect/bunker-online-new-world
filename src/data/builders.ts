import type { CardCategory, CardDef, CatastropheDef, ThreatDef, BunkerCardDef } from '../game/types'

export type Tuple = [string, string, string?]

export function buildCards(category: CardCategory, list: Tuple[]): CardDef[] {
  return list.map(([icon, title, text], i) => ({
    id: `${category}-${i + 1}`,
    category,
    icon,
    title,
    text,
  }))
}

export function buildCatastrophes(list: Tuple[]): CatastropheDef[] {
  return list.map(([icon, title, text], i) => ({
    id: `cata-${i + 1}`,
    icon,
    title,
    text: text ?? '',
  }))
}

export function buildThreats(list: Tuple[]): ThreatDef[] {
  return list.map(([icon, title, text], i) => ({
    id: `threat-${i + 1}`,
    icon,
    title,
    text: text ?? '',
  }))
}

export function buildBunkerCards(list: [string, string, string, 'good' | 'bad' | 'neutral'][]): BunkerCardDef[] {
  return list.map(([icon, title, text, kind], i) => ({
    id: `bunker-${i + 1}`,
    icon,
    title,
    text,
    kind,
  }))
}

// Простий детермінований перемішувач (мулберрі32) — щоб роздача карток
// була відтворюваною в рамках однієї гри між хостом і гостями.
export function seededShuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr]
  let s = seed
  function rnd() {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
