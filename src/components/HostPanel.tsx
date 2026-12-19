import type { GameState } from '../game/types'
import { getRoundRule } from '../data/roundTable'

interface Props {
  state: GameState
  onContinue: () => void
  onRevealBunker: () => void
  onStartVote: () => void
  onResolveVote: () => void
  onGoFinal: () => void
  onAssignThreats: () => void
  onRestart: () => void
}

function Btn({
  children,
  onClick,
  tone = 'gold',
}: {
  children: React.ReactNode
  onClick: () => void
  tone?: 'gold' | 'green' | 'rust'
}) {
  const tones = {
    gold: 'bg-gold-500 hover:bg-gold-400 text-forest-950',
    green: 'bg-forest-500 hover:bg-forest-400 text-forest-950',
    rust: 'bg-rust-500 hover:bg-rust-400 text-parchment-100',
  }
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-lg px-3 py-2 text-sm font-bold shadow transition active:scale-[0.98] ${tones[tone]}`}
    >
      {children}
    </button>
  )
}

export default function HostPanel({
  state,
  onContinue,
  onRevealBunker,
  onStartVote,
  onResolveVote,
  onGoFinal,
  onAssignThreats,
  onRestart,
}: Props) {
  const rule = getRoundRule(state.players.length)
  const votesThisRound = rule.votes[state.round - 1]

  return (
    <div className="flex flex-col gap-2 rounded-xl bg-forest-800/70 p-3">
      <div className="mb-1 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wide text-gold-300">
        👑 Пульт ведучого
      </div>

      {state.phase === 'intro' && <Btn onClick={onContinue}>Почати дослідження бункера</Btn>}

      {state.phase === 'explore' && !state.bunkerRevealed[state.round - 1] && (
        <Btn onClick={onRevealBunker}>🔎 Відкрити картку Бункера №{state.round}</Btn>
      )}
      {state.phase === 'explore' && state.bunkerRevealed[state.round - 1] && (
        <Btn onClick={onContinue}>➡️ До кола відкриття карток</Btn>
      )}

      {state.phase === 'reveal' && (
        <p className="rounded-lg bg-forest-900/60 px-3 py-2 text-xs text-parchment-100/70">
          Гравці відкривають картки по колу. Хід передається автоматично.
        </p>
      )}

      {state.phase === 'discussion' && (
        <>
          <p className="rounded-lg bg-forest-900/60 px-3 py-2 text-xs text-parchment-100/70">
            Загальне обговорення кандидатів на вигнання.
          </p>
          {votesThisRound > 0 ? (
            <Btn onClick={onStartVote}>🗳️ Почати голосування</Btn>
          ) : (
            <Btn onClick={onContinue}>➡️ Завершити раунд</Btn>
          )}
        </>
      )}

      {state.phase === 'vote' && <Btn onClick={onResolveVote}>✅ Підрахувати голоси</Btn>}

      {state.phase === 'tiebreak' && <Btn onClick={onResolveVote} tone="rust">⚖️ Підрахувати нічию</Btn>}

      {state.phase === 'exileAnnounce' && <Btn onClick={onContinue}>➡️ Продовжити</Btn>}

      {state.phase === 'roundEnd' && (
        <Btn onClick={onContinue}>
          {state.round >= 5 ? '🏁 До фінального розкриття' : `➡️ Раунд ${state.round + 1}`}
        </Btn>
      )}

      {state.phase === 'finalReveal' && <Btn onClick={onGoFinal}>🎉 Розкрити останні картки</Btn>}

      {state.phase === 'threats' && Object.keys(state.threatsByPlayer).length === 0 && (
        <Btn onClick={onAssignThreats}>☣️ Роздати картки Загроз</Btn>
      )}

      {(state.phase === 'ended' ||
        (state.phase === 'threats' && Object.keys(state.threatsByPlayer).length > 0)) && (
        <Btn onClick={onRestart} tone="green">
          🔄 Нова гра
        </Btn>
      )}
    </div>
  )
}
