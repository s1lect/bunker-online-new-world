import type { CardDef, PlayerCards } from '../game/types'
import { PROFESSIONS } from './professions'
import { BIOLOGY } from './biology'
import { HEALTH } from './health'
import { HOBBY } from './hobby'
import { BAGGAGE } from './baggage'
import { FACTS } from './facts'
import { SPECIAL } from './special'
import { CATASTROPHES } from './catastrophes'
import { THREATS } from './threats'
import { BUNKER_CARDS } from './bunkerCards'
import { seededShuffle } from './builders'

export {
  PROFESSIONS,
  BIOLOGY,
  HEALTH,
  HOBBY,
  BAGGAGE,
  FACTS,
  SPECIAL,
  CATASTROPHES,
  THREATS,
  BUNKER_CARDS,
}

export const DECK_SIZES = {
  profession: PROFESSIONS.length,
  biology: BIOLOGY.length,
  health: HEALTH.length,
  hobby: HOBBY.length,
  baggage: BAGGAGE.length,
  fact: FACTS.length,
  special: SPECIAL.length,
  catastrophe: CATASTROPHES.length,
  threat: THREATS.length,
  bunker: BUNKER_CARDS.length,
}

export const TOTAL_CARDS =
  PROFESSIONS.length +
  BIOLOGY.length +
  HEALTH.length +
  HOBBY.length +
  BAGGAGE.length +
  FACTS.length +
  SPECIAL.length +
  CATASTROPHES.length +
  THREATS.length +
  BUNKER_CARDS.length

function pick<T>(pool: T[], n: number, seed: number): T[] {
  return seededShuffle(pool, seed).slice(0, n)
}

/** Роздає унікальний набір карток персонажа кожному гравцю (без повторів у межах колоди). */
export function dealCharacterCards(playerIds: string[], seed: number): Record<string, PlayerCards> {
  const n = playerIds.length
  const professions = pick(PROFESSIONS, n, seed + 1)
  const biology = pick(BIOLOGY, n, seed + 2)
  const health = pick(HEALTH, n, seed + 3)
  const hobby = pick(HOBBY, n, seed + 4)
  const baggage = pick(BAGGAGE, n, seed + 5)
  const facts = pick(FACTS, n, seed + 6)
  const special = pick(SPECIAL, n, seed + 7)

  const result: Record<string, PlayerCards> = {}
  playerIds.forEach((id, i) => {
    result[id] = {
      profession: professions[i],
      biology: biology[i],
      health: health[i],
      hobby: hobby[i],
      baggage: baggage[i],
      fact: facts[i],
      special: special[i],
    }
  })
  return result
}

export function pickCatastrophe(seed: number) {
  return seededShuffle(CATASTROPHES, seed)[0]
}

export function pickBunkerCards(seed: number, count = 5) {
  return seededShuffle(BUNKER_CARDS, seed).slice(0, count)
}

export function pickThreats(seed: number, count: number) {
  return seededShuffle(THREATS, seed).slice(0, count)
}

export const ALL_CATEGORY_DECKS: Record<string, CardDef[]> = {
  profession: PROFESSIONS,
  biology: BIOLOGY,
  health: HEALTH,
  hobby: HOBBY,
  baggage: BAGGAGE,
  fact: FACTS,
  special: SPECIAL,
}
