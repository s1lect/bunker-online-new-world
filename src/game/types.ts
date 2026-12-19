// Базові типи гри «Бункер Онлайн: Новий світ»

export type CardCategory =
  | 'profession'
  | 'biology'
  | 'health'
  | 'hobby'
  | 'baggage'
  | 'fact'
  | 'special'

export interface CardDef {
  id: string
  category: CardCategory
  icon: string
  title: string
  text?: string
}

export interface CatastropheDef {
  id: string
  icon: string
  title: string
  text: string
}

export interface ThreatDef {
  id: string
  icon: string
  title: string
  text: string
}

export interface BunkerCardDef {
  id: string
  icon: string
  title: string
  text: string
  kind: 'good' | 'bad' | 'neutral'
}

export const CATEGORY_ORDER: CardCategory[] = [
  'profession',
  'biology',
  'health',
  'hobby',
  'baggage',
  'fact',
]

export const CATEGORY_LABEL: Record<CardCategory, string> = {
  profession: 'Професія',
  biology: 'Біологія',
  health: "Здоров'я",
  hobby: 'Хобі',
  baggage: 'Багаж',
  fact: 'Факт',
  special: 'Особлива умова',
}

export const CATEGORY_ICON: Record<CardCategory, string> = {
  profession: '⚙️',
  biology: '🧬',
  health: '❤️',
  hobby: '♞',
  baggage: '🎒',
  fact: 'ℹ️',
  special: '⭐',
}

export interface PlayerCards {
  profession: CardDef
  biology: CardDef
  health: CardDef
  hobby: CardDef
  baggage: CardDef
  fact: CardDef
  special: CardDef
}

export interface Player {
  id: string // peerId
  name: string
  avatarSeed: string
  isHost: boolean
  connected: boolean
  cards: PlayerCards | null
  revealed: Partial<Record<CardCategory, boolean>>
  specialPlayed: boolean
  exiled: boolean
  exiledRound: number | null
  alive: boolean // used in extended "Історія виживання" final
  micOn: boolean
  camOn: boolean
  speaking: boolean
  survivedThreats: string[]
  diedToThreat: string | null
}

export type GameMode = 'rescue' | 'rebirth' // Порятунок / Відродження
export type GameVariant = 'base' | 'story' // Базовий режим / Історія виживання

export type GamePhase =
  | 'lobby'
  | 'intro' // catastrophe reveal
  | 'explore' // bunker card reveal
  | 'reveal' // circle of opening personal cards
  | 'discussion'
  | 'vote'
  | 'tiebreak'
  | 'exileAnnounce'
  | 'roundEnd'
  | 'finalReveal'
  | 'threats' // Історія виживання
  | 'ended'

export interface RoundRule {
  players: number
  votes: number[] // per round 1..5, 0/1/2
  exiled: number
  bunkerSpots: number
}

export interface VoteState {
  round: number
  voteIndex: number // 1 or 2 within the round
  ballots: Record<string, string | null> // voterId -> targetId
  revealedBallots: string[] // voterIds whose ballot has been shown
  tieCandidates: string[] | null
  resultTargetId: string | null
}

export interface GameState {
  roomCode: string
  hostId: string
  phase: GamePhase
  mode: GameMode
  variant: GameVariant
  players: Player[]
  turnOrder: string[] // player ids, fixed seat order
  activePlayerIndex: number
  round: number // 1..5
  catastrophe: CatastropheDef | null
  bunkerDeck: BunkerCardDef[] // 5 chosen, face down initially
  bunkerRevealed: boolean[] // same length as bunkerDeck
  resources: { water: number; food: number; energy: number }
  vote: VoteState | null
  exileLog: { round: number; targetId: string; votes: Record<string, number> }[]
  timerEndsAt: number | null
  timerDurationSec: number | null
  discussionNote: string
  threatsByPlayer: Record<string, ThreatDef>
  bunkerThreatQueue: ThreatDef[]
  exileThreatQueue: ThreatDef[]
  log: { id: string; text: string; ts: number }[]
  winners: string[] | null
  winReason: string | null
}

export type NetMessage =
  | { t: 'hello'; name: string; avatarSeed: string }
  | { t: 'state'; state: GameState }
  | { t: 'action'; action: GameAction; from: string }
  | { t: 'ping' }
  | { t: 'pong' }
  | { t: 'mic'; on: boolean }
  | { t: 'cam'; on: boolean }
  | { t: 'speaking'; on: boolean; from: string }

export type GameAction =
  | { type: 'JOIN'; player: Player }
  | { type: 'LEAVE'; playerId: string }
  | { type: 'SET_MODE'; mode: GameMode; variant: GameVariant }
  | { type: 'START_GAME' }
  | { type: 'REVEAL_BUNKER_CARD' }
  | { type: 'REVEAL_PERSONAL_CARD'; playerId: string; category: CardCategory }
  | { type: 'PLAY_SPECIAL'; playerId: string }
  | { type: 'ADVANCE_TURN' }
  | { type: 'START_DISCUSSION' }
  | { type: 'START_VOTE' }
  | { type: 'CAST_VOTE'; voterId: string; targetId: string | null }
  | { type: 'REVEAL_BALLOT'; voterId: string }
  | { type: 'RESOLVE_VOTE' }
  | { type: 'TIEBREAK_VOTE'; voterId: string; targetId: string | null }
  | { type: 'CONTINUE' }
  | { type: 'GO_FINAL' }
  | { type: 'ASSIGN_THREATS' }
  | { type: 'RESOLVE_THREAT'; playerId: string; survives: boolean }
  | { type: 'END_GAME' }
  | { type: 'SET_MIC'; playerId: string; on: boolean }
  | { type: 'SET_CAM'; playerId: string; on: boolean }
  | { type: 'KICK'; playerId: string }
  | { type: 'RESTART' }
