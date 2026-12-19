import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import BackgroundScene from '../components/BackgroundScene'
import Avatar from '../components/Avatar'
import { useGameStore } from '../game/store'
import { MIN_PLAYERS, MAX_PLAYERS } from '../data/roundTable'
import type { GameMode, GameVariant } from '../game/types'

export default function Lobby() {
  const state = useGameStore((s) => s.state)!
  const myId = useGameStore((s) => s.myId)
  const isHost = useGameStore((s) => s.isHost)
  const dispatch = useGameStore((s) => s.dispatch)
  const leaveRoom = useGameStore((s) => s.leaveRoom)
  const localStream = useGameStore((s) => s.localStream)
  const setLocalStream = useGameStore((s) => s.setLocalStream)
  const [copied, setCopied] = useState(false)

  const me = state.players.find((p) => p.id === myId)
  const count = state.players.length
  const suggestedMode: GameMode = count >= 8 ? 'rebirth' : 'rescue'

  useEffect(() => {
    if (isHost && state.mode !== suggestedMode) {
      dispatch({ type: 'SET_MODE', mode: suggestedMode, variant: state.variant })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count])

  const canStart = isHost && count >= MIN_PLAYERS && count <= MAX_PLAYERS

  async function toggleCam() {
    if (!me) return
    if (!me.camOn) {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        setLocalStream(s)
        dispatch({ type: 'SET_CAM', playerId: myId, on: true })
      } catch {
        /* дозвіл не надано */
      }
    } else {
      localStream?.getTracks().forEach((t) => t.stop())
      setLocalStream(null)
      dispatch({ type: 'SET_CAM', playerId: myId, on: false })
    }
  }

  return (
    <div className="bg-forest-scene relative min-h-screen overflow-hidden">
      <BackgroundScene variant="minimal" />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col gap-5 px-5 py-8">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-xl font-bold">Кімната очікування</h1>
          <button
            onClick={leaveRoom}
            className="rounded-full border border-parchment-100/15 px-3 py-1.5 text-xs text-parchment-100/70 hover:bg-parchment-100/5"
          >
            ← Вийти
          </button>
        </div>

        <button
          onClick={() => {
            navigator.clipboard.writeText(state.roomCode)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          }}
          className="group mx-auto flex items-center gap-3 rounded-2xl border border-gold-500/30 bg-forest-900/70 px-6 py-4 shadow-card"
        >
          <span className="text-xs text-parchment-100/50">Код кімнати — покажіть друзям</span>
          <span className="font-display text-3xl font-black tracking-[0.3em] text-gold-300">
            {state.roomCode}
          </span>
          <span className="text-xs text-parchment-100/50 group-hover:text-gold-300">
            {copied ? '✓ скопійовано' : '⧉ копіювати'}
          </span>
        </button>

        <div className="grid flex-1 gap-5 lg:grid-cols-[1fr_320px]">
          <div className="rounded-2xl bg-forest-900/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-parchment-100/80">
                Гравці ({count}/{MAX_PLAYERS})
              </h2>
              <span className="text-xs text-parchment-100/40">мінімум {MIN_PLAYERS}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
              {state.players.map((p) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={p.id}
                  className="flex flex-col items-center gap-1.5 rounded-xl bg-forest-800/70 p-3"
                >
                  <Avatar seed={p.avatarSeed} name={p.name} size={48} />
                  <span className="max-w-full truncate text-xs font-semibold">
                    {p.name} {p.isHost && '👑'}
                  </span>
                  {p.id === myId && (
                    <button
                      onClick={toggleCam}
                      className="rounded-full bg-forest-700 px-2 py-0.5 text-[10px] hover:bg-forest-600"
                    >
                      {me?.camOn ? '📷 вимкнути камеру' : '📷 увімкнути камеру'}
                    </button>
                  )}
                </motion.div>
              ))}
              {Array.from({ length: Math.max(0, MIN_PLAYERS - count) }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-parchment-100/10 p-3 text-parchment-100/30"
                >
                  <span className="text-2xl">➕</span>
                  <span className="text-[10px]">Очікуємо</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="rounded-2xl bg-forest-900/60 p-4">
              <h3 className="mb-2 font-display text-sm font-bold text-parchment-100/80">Мета гри</h3>
              <div className="flex gap-2 text-xs">
                <span
                  className={[
                    'flex-1 rounded-lg px-2 py-2 text-center font-semibold',
                    state.mode === 'rescue' ? 'bg-gold-500 text-forest-950' : 'bg-forest-800 text-parchment-100/50',
                  ].join(' ')}
                >
                  🚪 Порятунок
                </span>
                <span
                  className={[
                    'flex-1 rounded-lg px-2 py-2 text-center font-semibold',
                    state.mode === 'rebirth' ? 'bg-gold-500 text-forest-950' : 'bg-forest-800 text-parchment-100/50',
                  ].join(' ')}
                >
                  🌱 Відродження
                </span>
              </div>
              <p className="mt-2 text-[11px] text-parchment-100/50">
                {count >= 8
                  ? 'Від 8 гравців — автоматично мета «Відродження» (потрібна різностатева пара).'
                  : 'До 7 гравців — мета «Порятунок» (перемагають усі, хто потрапив у бункер).'}
              </p>
            </div>

            {isHost && (
              <div className="rounded-2xl bg-forest-900/60 p-4">
                <h3 className="mb-2 font-display text-sm font-bold text-parchment-100/80">Режим гри</h3>
                <div className="flex flex-col gap-2 text-xs">
                  {(
                    [
                      ['base', '⚡ Базовий режим', 'Короткий фінал одразу після 5 раунду'],
                      ['story', '📖 Історія виживання', 'Розширений фінал із Загрозами'],
                    ] as [GameVariant, string, string][]
                  ).map(([v, label, desc]) => (
                    <button
                      key={v}
                      onClick={() => dispatch({ type: 'SET_MODE', mode: state.mode, variant: v })}
                      className={[
                        'rounded-lg px-3 py-2 text-left transition',
                        state.variant === v
                          ? 'bg-forest-500/20 ring-1 ring-forest-400'
                          : 'bg-forest-800/60 hover:bg-forest-800',
                      ].join(' ')}
                    >
                      <div className="font-semibold">{label}</div>
                      <div className="text-[10px] text-parchment-100/50">{desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isHost ? (
              <button
                disabled={!canStart}
                onClick={() => dispatch({ type: 'START_GAME' })}
                className="mt-auto w-full rounded-xl bg-gold-500 py-3 font-display text-sm font-bold text-forest-950 shadow enabled:hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {count < MIN_PLAYERS
                  ? `Потрібно ще ${MIN_PLAYERS - count} гравців`
                  : '🚀 Почати гру'}
              </button>
            ) : (
              <p className="mt-auto rounded-xl bg-forest-800/60 px-3 py-3 text-center text-xs text-parchment-100/60">
                Очікуємо, поки ведучий розпочне гру...
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
