import type { RoundRule } from '../game/types'

// Офіційна таблиця раундів гри «Бункер» (адаптована з друкованих правил)
export const ROUND_TABLE: RoundRule[] = [
  { players: 4, votes: [0, 0, 0, 1, 1], exiled: 2, bunkerSpots: 2 },
  { players: 5, votes: [0, 0, 1, 1, 1], exiled: 3, bunkerSpots: 2 },
  { players: 6, votes: [0, 0, 1, 1, 1], exiled: 3, bunkerSpots: 3 },
  { players: 7, votes: [0, 1, 1, 1, 1], exiled: 4, bunkerSpots: 3 },
  { players: 8, votes: [0, 1, 1, 1, 1], exiled: 4, bunkerSpots: 4 },
  { players: 9, votes: [0, 1, 1, 1, 2], exiled: 5, bunkerSpots: 4 },
  { players: 10, votes: [0, 1, 1, 1, 2], exiled: 5, bunkerSpots: 5 },
  { players: 11, votes: [0, 1, 1, 2, 2], exiled: 6, bunkerSpots: 5 },
  { players: 12, votes: [0, 1, 1, 2, 2], exiled: 6, bunkerSpots: 6 },
  { players: 13, votes: [0, 1, 2, 2, 2], exiled: 7, bunkerSpots: 6 },
  { players: 14, votes: [0, 1, 2, 2, 2], exiled: 7, bunkerSpots: 7 },
  { players: 15, votes: [0, 2, 2, 2, 2], exiled: 8, bunkerSpots: 7 },
  { players: 16, votes: [0, 2, 2, 2, 2], exiled: 8, bunkerSpots: 8 },
]

export function getRoundRule(playerCount: number): RoundRule {
  const clamped = Math.max(4, Math.min(16, playerCount))
  return ROUND_TABLE.find((r) => r.players === clamped) ?? ROUND_TABLE[0]
}

export const MIN_PLAYERS = 4
export const MAX_PLAYERS = 16
