import { motion } from 'framer-motion'
import Avatar from './Avatar'
import type { GameState } from '../game/types'

interface Props {
  state: GameState
  myId: string
  isHost: boolean
  onVote: (targetId: string | null) => void
  onReveal: (voterId: string) => void
}

export default function VotingPanel({ state, myId, isHost, onVote, onReveal }: Props) {
  const vote = state.vote
  if (!vote) return null

  const candidates =
    vote.tieCandidates ?? state.players.filter((p) => !p.exiled).map((p) => p.id)
  const myBallot = vote.ballots[myId]
  const hasVoted = myBallot !== undefined && myBallot !== null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-2xl rounded-2xl border border-gold-500/30 bg-forest-900/95 p-4 shadow-card backdrop-blur"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-sm font-bold text-gold-300">
          {state.phase === 'tiebreak' ? '⚖️ Переголосування (нічия!)' : '🗳️ Голосування за вигнання'}
        </h3>
        <span className="text-xs text-parchment-100/60">
          {Object.values(vote.ballots).filter((v) => v !== null).length}/{Object.keys(vote.ballots).length}{' '}
          проголосували
        </span>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
        {state.players
          .filter((p) => candidates.includes(p.id))
          .map((p) => (
            <button
              key={p.id}
              onClick={() => onVote(myBallot === p.id ? null : p.id)}
              className={[
                'flex flex-col items-center gap-1 rounded-xl border-2 p-2 transition',
                myBallot === p.id
                  ? 'border-gold-400 bg-gold-500/15'
                  : 'border-forest-700 bg-forest-800/60 hover:border-forest-500',
              ].join(' ')}
            >
              <Avatar seed={p.avatarSeed} name={p.name} size={36} />
              <span className="truncate text-[11px] font-semibold">{p.name}</span>
            </button>
          ))}
        <button
          onClick={() => onVote(null)}
          className={[
            'flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed p-2 text-[11px] text-parchment-100/50 transition',
            myBallot === null ? 'border-parchment-100/40' : 'border-forest-700',
          ].join(' ')}
        >
          Утримуюсь
        </button>
      </div>

      <div className="mb-2 flex flex-wrap gap-1.5">
        {state.players.map((p) => {
          const voted = vote.ballots[p.id] !== undefined && vote.ballots[p.id] !== null
          const revealedBallot = vote.revealedBallots.includes(p.id)
          return (
            <span
              key={p.id}
              className={[
                'flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium',
                revealedBallot
                  ? 'bg-rust-500/20 text-rust-400'
                  : voted
                  ? 'bg-forest-500/20 text-forest-300'
                  : 'bg-forest-800 text-parchment-100/40',
              ].join(' ')}
            >
              {p.name} {revealedBallot ? '👁️' : voted ? '✅' : '…'}
            </span>
          )
        })}
      </div>

      {isHost && (
        <div className="flex flex-wrap gap-1.5">
          {state.players
            .filter((p) => vote.ballots[p.id] !== null && !vote.revealedBallots.includes(p.id))
            .map((p) => (
              <button
                key={p.id}
                onClick={() => onReveal(p.id)}
                className="rounded-full bg-forest-700 px-2 py-1 text-[10px] font-semibold hover:bg-forest-600"
              >
                👁️ Показати бланк {p.name}
              </button>
            ))}
        </div>
      )}

      {!hasVoted && (
        <p className="mt-3 text-center text-xs text-parchment-100/50">
          Обери кандидата на вигнання — твій голос побачать усі після підрахунку.
        </p>
      )}
    </motion.div>
  )
}
