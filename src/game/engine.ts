import type {
  CardCategory,
  GameAction,
  GameState,
  Player,
  VoteState,
} from './types'
import { CATEGORY_ORDER } from './types'
import { getRoundRule } from '../data/roundTable'
import {
  dealCharacterCards,
  pickCatastrophe,
  pickBunkerCards,
  pickThreats,
} from '../data/index'

export const NON_PROFESSION_CATEGORIES: CardCategory[] = CATEGORY_ORDER.filter(
  (c) => c !== 'profession',
)

function aliveNonExiled(state: GameState): Player[] {
  return state.turnOrder
    .map((id) => state.players.find((p) => p.id === id)!)
    .filter((p) => p && !p.exiled)
}

function nextActiveIndex(state: GameState): number {
  const n = state.turnOrder.length
  if (n === 0) return 0
  let idx = state.activePlayerIndex
  for (let i = 0; i < n; i++) {
    idx = (idx + 1) % n
    const pid = state.turnOrder[idx]
    const p = state.players.find((pl) => pl.id === pid)
    if (p && !p.exiled) return idx
  }
  return state.activePlayerIndex
}

export function currentActivePlayer(state: GameState): Player | null {
  const pid = state.turnOrder[state.activePlayerIndex]
  return state.players.find((p) => p.id === pid) ?? null
}

export function availableCategoriesFor(state: GameState, player: Player): CardCategory[] {
  if (state.round === 1) {
    return player.revealed.profession ? [] : ['profession']
  }
  return NON_PROFESSION_CATEGORIES.filter((c) => !player.revealed[c])
}

function log(state: GameState, text: string): GameState {
  return {
    ...state,
    log: [...state.log, { id: `${Date.now()}-${Math.random()}`, text, ts: Date.now() }],
  }
}

function tallyVotes(ballots: Record<string, string | null>): Record<string, number> {
  const tally: Record<string, number> = {}
  for (const target of Object.values(ballots)) {
    if (!target) continue
    tally[target] = (tally[target] ?? 0) + 1
  }
  return tally
}

function resolveTally(tally: Record<string, number>): { winners: string[]; max: number } {
  let max = 0
  for (const v of Object.values(tally)) max = Math.max(max, v)
  const winners = Object.entries(tally)
    .filter(([, v]) => v === max)
    .map(([k]) => k)
  return { winners, max }
}

function exilePlayer(state: GameState, targetId: string): GameState {
  const players = state.players.map((p) => {
    if (p.id !== targetId) return p
    const revealed = { ...p.revealed }
    for (const c of CATEGORY_ORDER) revealed[c] = true
    return { ...p, exiled: true, exiledRound: state.round, revealed, alive: false }
  })
  return { ...state, players }
}

function startVoteState(round: number, voteIndex: number, voterIds: string[]): VoteState {
  const ballots: Record<string, string | null> = {}
  for (const id of voterIds) ballots[id] = null
  return {
    round,
    voteIndex,
    ballots,
    revealedBallots: [],
    tieCandidates: null,
    resultTargetId: null,
  }
}

export function reduceGame(state: GameState, action: GameAction, seed: number): GameState {
  switch (action.type) {
    case 'JOIN': {
      if (state.players.some((p) => p.id === action.player.id)) return state
      return log(
        { ...state, players: [...state.players, action.player] },
        `${action.player.name} приєднався(лася) до кімнати`,
      )
    }

    case 'LEAVE': {
      const player = state.players.find((p) => p.id === action.playerId)
      if (!player) return state
      if (state.phase === 'lobby') {
        return log(
          { ...state, players: state.players.filter((p) => p.id !== action.playerId) },
          `${player.name} покинув(ла) кімнату`,
        )
      }
      // В активній грі гравець просто позначається як відключений
      return log(
        {
          ...state,
          players: state.players.map((p) =>
            p.id === action.playerId ? { ...p, connected: false } : p,
          ),
        },
        `${player.name} втратив(ла) з'єднання`,
      )
    }

    case 'SET_MODE': {
      return { ...state, mode: action.mode, variant: action.variant }
    }

    case 'START_GAME': {
      const ids = state.players.map((p) => p.id)
      const cardsByPlayer = dealCharacterCards(ids, seed)
      const catastrophe = pickCatastrophe(seed + 100)
      const bunkerDeck = pickBunkerCards(seed + 200, 5)
      const turnOrder = [...ids].sort(() => 0) // стабільний порядок приєднання = порядок місць
      const players = state.players.map((p) => ({
        ...p,
        cards: cardsByPlayer[p.id],
        revealed: {},
        specialPlayed: false,
        exiled: false,
        exiledRound: null,
        alive: true,
      }))
      return log(
        {
          ...state,
          players,
          turnOrder,
          activePlayerIndex: 0,
          round: 1,
          catastrophe,
          bunkerDeck,
          bunkerRevealed: bunkerDeck.map(() => false),
          phase: 'intro',
          resources: { water: 65, food: 80, energy: 40 },
          vote: null,
          exileLog: [],
        },
        'Гру розпочато! Катастрофа насувається...',
      )
    }

    case 'CONTINUE': {
      if (state.phase === 'intro') {
        return { ...state, phase: 'explore' }
      }
      if (state.phase === 'explore') {
        return { ...state, phase: 'reveal' }
      }
      if (state.phase === 'exileAnnounce') {
        const rule = getRoundRule(state.players.length)
        const votesThisRound = rule.votes[state.round - 1]
        const doneVotes = state.exileLog.filter((e) => e.round === state.round).length
        if (votesThisRound === 2 && doneVotes < 2) {
          return { ...state, phase: 'discussion', vote: null }
        }
        return { ...state, phase: 'roundEnd' }
      }
      if (state.phase === 'roundEnd') {
        if (state.round >= 5) {
          return { ...state, phase: 'finalReveal' }
        }
        return { ...state, round: state.round + 1, phase: 'explore' }
      }
      return state
    }

    case 'REVEAL_BUNKER_CARD': {
      const i = state.round - 1
      if (state.bunkerRevealed[i]) return state
      const card = state.bunkerDeck[i]
      const revealed = [...state.bunkerRevealed]
      revealed[i] = true
      let { water, food, energy } = state.resources
      const delta = card.kind === 'good' ? 12 : card.kind === 'bad' ? -12 : 0
      const lower = card.title.toLowerCase()
      if (lower.includes('вод') || lower.includes('труб') || lower.includes('джерел')) water = clamp(water + delta)
      else if (lower.includes('їж') || lower.includes('теплиц') || lower.includes('ферм') || lower.includes('консерв') || lower.includes('курн') || lower.includes('кіз') || lower.includes('гриб'))
        food = clamp(food + delta)
      else if (lower.includes('енерг') || lower.includes('сонячн') || lower.includes('акумулятор') || lower.includes('генератор') || lower.includes('освітлен'))
        energy = clamp(energy + delta)
      else {
        water = clamp(water + delta / 3)
        food = clamp(food + delta / 3)
        energy = clamp(energy + delta / 3)
      }
      return log(
        { ...state, bunkerRevealed: revealed, resources: { water, food, energy } },
        `Відкрито картку Бункера: ${card.title}`,
      )
    }

    case 'REVEAL_PERSONAL_CARD': {
      const player = state.players.find((p) => p.id === action.playerId)
      if (!player || player.exiled) return state
      const active = currentActivePlayer(state)
      if (!active || active.id !== player.id) return state
      const avail = availableCategoriesFor(state, player)
      if (!avail.includes(action.category)) return state

      const players = state.players.map((p) =>
        p.id === player.id ? { ...p, revealed: { ...p.revealed, [action.category]: true } } : p,
      )
      const nextIdx = nextActiveIndex({ ...state, players })
      const nonExiledCount = aliveNonExiled({ ...state, players }).length
      const revealsDoneThisRound = players.filter(
        (p) => !p.exiled && countRevealedThisRound(p, state.round),
      ).length

      let newState: GameState = {
        ...state,
        players,
        activePlayerIndex: nextIdx,
      }
      newState = log(newState, `${player.name} відкрив(ла) картку: ${CATEGORY_TITLE[action.category]}`)

      if (revealsDoneThisRound >= nonExiledCount) {
        const rule = getRoundRule(state.players.length)
        const votesThisRound = rule.votes[state.round - 1]
        newState = { ...newState, phase: votesThisRound > 0 ? 'discussion' : 'roundEnd' }
      }
      return newState
    }

    case 'PLAY_SPECIAL': {
      const players = state.players.map((p) =>
        p.id === action.playerId ? { ...p, specialPlayed: true, revealed: { ...p.revealed, special: true } } : p,
      )
      const player = state.players.find((p) => p.id === action.playerId)
      return log({ ...state, players }, `${player?.name} розіграв(ла) Особливу умову!`)
    }

    case 'START_DISCUSSION': {
      return { ...state, phase: 'discussion' }
    }

    case 'START_VOTE': {
      const doneVotes = state.exileLog.filter((e) => e.round === state.round).length
      const voterIds = state.players.map((p) => p.id) // усі, включно з вигнанцями
      return {
        ...state,
        phase: 'vote',
        vote: startVoteState(state.round, doneVotes + 1, voterIds),
      }
    }

    case 'CAST_VOTE': {
      if (!state.vote) return state
      return {
        ...state,
        vote: { ...state.vote, ballots: { ...state.vote.ballots, [action.voterId]: action.targetId } },
      }
    }

    case 'REVEAL_BALLOT': {
      if (!state.vote) return state
      if (state.vote.revealedBallots.includes(action.voterId)) return state
      return {
        ...state,
        vote: { ...state.vote, revealedBallots: [...state.vote.revealedBallots, action.voterId] },
      }
    }

    case 'RESOLVE_VOTE': {
      if (!state.vote) return state
      const candidates = state.vote.tieCandidates
      const ballots = candidates
        ? Object.fromEntries(
            Object.entries(state.vote.ballots).filter(([, t]) => !t || candidates.includes(t)),
          )
        : state.vote.ballots
      const tally = tallyVotes(ballots)
      const { winners, max } = resolveTally(tally)
      if (max === 0) {
        return { ...state, phase: 'roundEnd', vote: null }
      }
      if (winners.length > 1) {
        return {
          ...state,
          phase: 'tiebreak',
          vote: { ...state.vote, tieCandidates: winners, resultTargetId: null },
        }
      }
      const targetId = winners[0]
      const target = state.players.find((p) => p.id === targetId)
      let next = exilePlayer(state, targetId)
      next = log(next, `Голосування завершено: ${target?.name} стає вигнанцем.`)
      next = {
        ...next,
        vote: { ...state.vote, resultTargetId: targetId },
        exileLog: [...next.exileLog, { round: state.round, targetId, votes: tally }],
        phase: 'exileAnnounce',
      }
      return next
    }

    case 'TIEBREAK_VOTE': {
      if (!state.vote) return state
      return {
        ...state,
        vote: { ...state.vote, ballots: { ...state.vote.ballots, [action.voterId]: action.targetId } },
      }
    }

    case 'GO_FINAL': {
      const players = state.players.map((p) => {
        if (p.exiled || !p.cards) return p
        const revealed = { ...p.revealed }
        for (const c of NON_PROFESSION_CATEGORIES) revealed[c] = true
        revealed.profession = true
        return { ...p, revealed }
      })
      const winners = players.filter((p) => !p.exiled).map((p) => p.id)
      const nextPhase = state.variant === 'story' ? 'threats' : 'ended'
      return log(
        { ...state, players, winners, phase: nextPhase },
        'Фінальне розкриття карток! Хто вцілів у Новому світі?',
      )
    }

    case 'ASSIGN_THREATS': {
      const alive = state.players.filter((p) => !p.exiled)
      const exiled = state.players.filter((p) => p.exiled)
      const threats = pickThreats(seed + 777, alive.length + exiled.length)
      const map: Record<string, (typeof threats)[number]> = {}
      ;[...alive, ...exiled].forEach((p, i) => {
        map[p.id] = threats[i]
      })
      return { ...state, threatsByPlayer: map, phase: 'threats' }
    }

    case 'RESOLVE_THREAT': {
      const threat = state.threatsByPlayer[action.playerId]
      const players = state.players.map((p) =>
        p.id === action.playerId
          ? action.survives
            ? { ...p, survivedThreats: [...p.survivedThreats, threat?.id ?? ''] }
            : { ...p, diedToThreat: threat?.id ?? null }
          : p,
      )
      return { ...state, players }
    }

    case 'END_GAME': {
      return { ...state, phase: 'ended' }
    }

    case 'SET_MIC': {
      return {
        ...state,
        players: state.players.map((p) => (p.id === action.playerId ? { ...p, micOn: action.on } : p)),
      }
    }

    case 'SET_CAM': {
      return {
        ...state,
        players: state.players.map((p) => (p.id === action.playerId ? { ...p, camOn: action.on } : p)),
      }
    }

    case 'KICK': {
      return log(
        { ...state, players: state.players.filter((p) => p.id !== action.playerId) },
        'Гравця було видалено хостом',
      )
    }

    case 'RESTART': {
      return {
        ...state,
        phase: 'lobby',
        round: 1,
        catastrophe: null,
        bunkerDeck: [],
        bunkerRevealed: [],
        resources: { water: 65, food: 80, energy: 40 },
        vote: null,
        exileLog: [],
        log: [],
        winners: null,
        winReason: null,
        threatsByPlayer: {},
        players: state.players.map((p) => ({
          ...p,
          cards: null,
          revealed: {},
          specialPlayed: false,
          exiled: false,
          exiledRound: null,
          alive: true,
          survivedThreats: [],
          diedToThreat: null,
        })),
      }
    }

    default:
      return state
  }
}

function clamp(v: number) {
  return Math.max(0, Math.min(100, Math.round(v)))
}

function countRevealedThisRound(p: Player, round: number): boolean {
  if (round === 1) return !!p.revealed.profession
  const revealedCount = CATEGORY_ORDER.filter((c) => p.revealed[c]).length
  return revealedCount >= round
}

const CATEGORY_TITLE: Record<CardCategory, string> = {
  profession: 'Професія',
  biology: 'Біологія',
  health: "Здоров'я",
  hobby: 'Хобі',
  baggage: 'Багаж',
  fact: 'Факт',
  special: 'Особлива умова',
}

export function makeInitialState(roomCode: string, hostId: string): GameState {
  return {
    roomCode,
    hostId,
    phase: 'lobby',
    mode: 'rescue',
    variant: 'base',
    players: [],
    turnOrder: [],
    activePlayerIndex: 0,
    round: 1,
    catastrophe: null,
    bunkerDeck: [],
    bunkerRevealed: [],
    resources: { water: 65, food: 80, energy: 40 },
    vote: null,
    exileLog: [],
    timerEndsAt: null,
    timerDurationSec: null,
    discussionNote: '',
    threatsByPlayer: {},
    bunkerThreatQueue: [],
    exileThreatQueue: [],
    log: [],
    winners: null,
    winReason: null,
  }
}
