import { motion, AnimatePresence } from 'framer-motion'
import type { GameState } from '../game/types'
import { CATEGORY_LABEL } from '../game/types'
import Avatar from './Avatar'

export function CatastropheIntro({ state }: { state: GameState }) {
  const c = state.catastrophe
  if (!c) return null
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex max-w-xl flex-col items-center gap-4 text-center"
    >
      <motion.div
        initial={{ scale: 0.6, rotate: -8 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 10 }}
        className="text-6xl"
      >
        {c.icon}
      </motion.div>
      <span className="rounded-full bg-rust-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-rust-400">
        Катастрофа
      </span>
      <h2 className="font-display text-2xl font-extrabold text-parchment-100">{c.title}</h2>
      <p className="text-sm leading-relaxed text-parchment-100/75">{c.text}</p>
    </motion.div>
  )
}

export function BunkerExploreBanner({ state }: { state: GameState }) {
  const idx = state.round - 1
  const card = state.bunkerDeck[idx]
  const revealed = state.bunkerRevealed[idx]
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 text-center">
      <span className="rounded-full bg-forest-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-forest-300">
        Дослідження бункера · Раунд {state.round}
      </span>
      <div className="card-flip-scene h-40 w-full max-w-xs">
        <div className={['card-flip-inner relative h-full w-full', revealed ? 'flipped' : ''].join(' ')}>
          <div className="card-face absolute inset-0 flex items-center justify-center rounded-xl border-2 border-forest-600 bg-gradient-to-br from-forest-700 to-forest-900 text-4xl shadow">
            🔒
          </div>
          <div className="card-face card-face-back paper-card torn-edge absolute inset-0 flex flex-col items-center justify-center gap-1 p-3 text-center">
            <span className="text-3xl">{card?.icon}</span>
            <span className="font-display text-sm font-bold">{card?.title}</span>
            <span className="text-[11px] text-forest-700/80">{card?.text}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function RoundBanner({ state }: { state: GameState }) {
  const labels: Record<string, string> = {
    intro: 'Катастрофа',
    explore: 'Дослідження бункера',
    reveal: 'Коло відкриття карток',
    discussion: 'Обговорення',
    vote: 'Голосування',
    tiebreak: 'Переголосування',
    exileAnnounce: 'Результат голосування',
    roundEnd: 'Кінець раунду',
    finalReveal: 'Фінальне розкриття',
    threats: 'Історія виживання',
    ended: 'Гру завершено',
  }
  return (
    <div className="flex items-center gap-2 text-xs font-semibold text-parchment-100/70">
      <span className="rounded-full bg-forest-800 px-2.5 py-1">Раунд {Math.min(state.round, 5)}/5</span>
      <span className="rounded-full bg-gold-500/15 px-2.5 py-1 text-gold-300">
        {labels[state.phase] ?? state.phase}
      </span>
    </div>
  )
}

export function ExileAnnounce({ state }: { state: GameState }) {
  const last = state.exileLog[state.exileLog.length - 1]
  const player = state.players.find((p) => p.id === last?.targetId)
  if (!player) return null
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border border-rust-500/40 bg-forest-900/80 p-6 text-center shadow-card"
      >
        <Avatar seed={player.avatarSeed} name={player.name} size={72} />
        <h3 className="font-display text-xl font-bold text-rust-400">{player.name} стає вигнанцем</h3>
        <p className="text-xs text-parchment-100/60">
          Усі його картки відкрито (крім Особливої умови). Вигнанці продовжують голосувати у наступних раундах.
        </p>
      </motion.div>
    </AnimatePresence>
  )
}

export function FinalPanel({ state }: { state: GameState }) {
  const winners = state.players.filter((p) => !p.exiled)
  const exiled = state.players.filter((p) => p.exiled)
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <div className="text-center">
        <span className="text-5xl">🏕️</span>
        <h2 className="mt-2 font-display text-2xl font-extrabold shimmer-text">
          {state.mode === 'rebirth' ? 'Мета: Відродження' : 'Мета: Порятунок'}
        </h2>
        <p className="mx-auto mt-1 max-w-lg text-sm text-parchment-100/70">
          {state.mode === 'rebirth'
            ? 'Обговоріть разом: чи є серед тих, хто потрапив у бункер, пара різної статі, здатна продовжити рід?'
            : 'Усі, хто потрапив у бункер — перемагають! Обговоріть, наскільки команда готова протидіяти катастрофі.'}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-forest-800/60 p-3">
          <h4 className="mb-2 font-display text-sm font-bold text-gold-300">
            🚪 У бункері ({winners.length})
          </h4>
          <ul className="space-y-1 text-xs">
            {winners.map((p) => (
              <li key={p.id} className="flex items-center gap-2">
                <Avatar seed={p.avatarSeed} name={p.name} size={22} />
                {p.name} — {p.cards?.profession.title}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-forest-900/60 p-3 opacity-80">
          <h4 className="mb-2 font-display text-sm font-bold text-rust-400">
            🌪️ Зовні ({exiled.length})
          </h4>
          <ul className="space-y-1 text-xs">
            {exiled.map((p) => (
              <li key={p.id} className="flex items-center gap-2">
                <Avatar seed={p.avatarSeed} name={p.name} size={22} />
                {p.name} — {p.cards?.profession.title}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export function ThreatsPanel({
  state,
  isHost,
  onResolve,
}: {
  state: GameState
  isHost: boolean
  onResolve: (playerId: string, survives: boolean) => void
}) {
  const entries = Object.entries(state.threatsByPlayer)
  if (entries.length === 0) {
    return (
      <p className="mx-auto max-w-md text-center text-sm text-parchment-100/60">
        Ведучий роздасть кожному гравцю випадкову картку Загрози з розширеного фіналу «Історія виживання».
      </p>
    )
  }
  return (
    <div className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-2">
      {entries.map(([pid, threat]) => {
        const player = state.players.find((p) => p.id === pid)
        if (!player) return null
        const resolved = player.survivedThreats.includes(threat.id) || !!player.diedToThreat
        return (
          <div
            key={pid}
            className={[
              'rounded-xl border p-3',
              player.diedToThreat
                ? 'border-rust-600/50 bg-forest-900/70 opacity-70'
                : 'border-forest-700 bg-forest-800/60',
            ].join(' ')}
          >
            <div className="mb-1 flex items-center gap-2">
              <Avatar seed={player.avatarSeed} name={player.name} size={24} />
              <span className="text-xs font-semibold">{player.name}</span>
            </div>
            <div className="mb-2 flex items-start gap-2">
              <span className="text-xl">{threat.icon}</span>
              <div>
                <div className="text-xs font-bold">{threat.title}</div>
                <div className="text-[11px] text-parchment-100/60">{threat.text}</div>
              </div>
            </div>
            {isHost && !resolved && (
              <div className="flex gap-2">
                <button
                  onClick={() => onResolve(pid, true)}
                  className="flex-1 rounded-lg bg-forest-500 px-2 py-1 text-xs font-bold text-forest-950"
                >
                  👍 Вижив(ла)
                </button>
                <button
                  onClick={() => onResolve(pid, false)}
                  className="flex-1 rounded-lg bg-rust-500 px-2 py-1 text-xs font-bold text-parchment-100"
                >
                  💀 Загинув(ла)
                </button>
              </div>
            )}
            {player.diedToThreat && (
              <div className="text-xs font-bold text-rust-400">💀 Не впорався з загрозою</div>
            )}
            {player.survivedThreats.includes(threat.id) && (
              <div className="text-xs font-bold text-forest-300">✅ Впорався з загрозою</div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export { CATEGORY_LABEL }
