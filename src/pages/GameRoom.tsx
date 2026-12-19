import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGameStore } from '../game/store'
import { currentActivePlayer, availableCategoriesFor } from '../game/engine'
import ResourceBars from '../components/ResourceBars'
import PlayerTile from '../components/PlayerTile'
import InventoryInspector from '../components/InventoryInspector'
import HostPanel from '../components/HostPanel'
import VotingPanel from '../components/VotingPanel'
import Timer from '../components/Timer'
import {
  CatastropheIntro,
  BunkerExploreBanner,
  RoundBanner,
  ExileAnnounce,
  FinalPanel,
  ThreatsPanel,
} from '../components/PhaseScreens'

export default function GameRoom() {
  const state = useGameStore((s) => s.state)!
  const myId = useGameStore((s) => s.myId)
  const isHost = useGameStore((s) => s.isHost)
  const dispatch = useGameStore((s) => s.dispatch)
  const leaveRoom = useGameStore((s) => s.leaveRoom)
  const speakingMap = useGameStore((s) => s.speakingMap)
  const localStream = useGameStore((s) => s.localStream)
  const setLocalStream = useGameStore((s) => s.setLocalStream)
  const sendSpeaking = useGameStore((s) => s.sendSpeaking)

  const [selectedId, setSelectedId] = useState<string | null>(myId)
  const [showLog, setShowLog] = useState(false)
  const analyserRef = useRef<{ ctx: AudioContext; raf: number } | null>(null)

  const me = state.players.find((p) => p.id === myId) ?? null
  const active = currentActivePlayer(state)
  const isMyTurn = active?.id === myId
  const availableCats = me ? availableCategoriesFor(state, me) : []
  const selected = state.players.find((p) => p.id === selectedId) ?? null

  useEffect(() => {
    if (!selectedId && state.players.length) setSelectedId(myId || state.players[0].id)
  }, [state.players.length, myId, selectedId])

  async function toggleMic() {
    if (!me) return
    if (!me.micOn) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        dispatch({ type: 'SET_MIC', playerId: myId, on: true })
        startSpeakingDetection(stream)
      } catch {
        /* no permission */
      }
    } else {
      stopSpeakingDetection()
      dispatch({ type: 'SET_MIC', playerId: myId, on: false })
      sendSpeaking(false)
    }
  }

  function startSpeakingDetection(stream: MediaStream) {
    const ctx = new AudioContext()
    const src = ctx.createMediaStreamSource(stream)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 512
    src.connect(analyser)
    const data = new Uint8Array(analyser.frequencyBinCount)
    let speaking = false
    const tick = () => {
      analyser.getByteFrequencyData(data)
      const avg = data.reduce((a, b) => a + b, 0) / data.length
      const now = avg > 18
      if (now !== speaking) {
        speaking = now
        sendSpeaking(now)
      }
      analyserRef.current!.raf = requestAnimationFrame(tick)
    }
    analyserRef.current = { ctx, raf: requestAnimationFrame(tick) }
  }

  function stopSpeakingDetection() {
    if (analyserRef.current) {
      cancelAnimationFrame(analyserRef.current.raf)
      analyserRef.current.ctx.close()
      analyserRef.current = null
    }
  }

  async function toggleCam() {
    if (!me) return
    if (!me.camOn) {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: true })
        setLocalStream(s)
        dispatch({ type: 'SET_CAM', playerId: myId, on: true })
      } catch {
        /* no permission */
      }
    } else {
      localStream?.getTracks().forEach((t) => t.stop())
      setLocalStream(null)
      dispatch({ type: 'SET_CAM', playerId: myId, on: false })
    }
  }

  useEffect(() => () => stopSpeakingDetection(), [])

  return (
    <div className="bg-forest-scene relative flex h-screen flex-col overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-parchment-100/10 bg-forest-950/60 px-4 py-2.5 backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="font-display text-sm font-bold text-gold-300">🏕️ {state.roomCode}</span>
          <RoundBanner state={state} />
        </div>
        <ResourceBars water={state.resources.water} food={state.resources.food} energy={state.resources.energy} compact />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowLog((v) => !v)}
            className="rounded-full border border-parchment-100/15 px-3 py-1 text-xs text-parchment-100/70 hover:bg-parchment-100/5"
          >
            📜 Журнал
          </button>
          <button
            onClick={leaveRoom}
            className="rounded-full border border-rust-500/30 px-3 py-1 text-xs text-rust-400 hover:bg-rust-500/10"
          >
            Вийти
          </button>
        </div>
      </header>

      <div className="relative grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 lg:grid-cols-[1fr_320px] lg:overflow-hidden">
        <div className="flex min-h-0 flex-col gap-3 lg:overflow-y-auto lg:pr-1 lg:scrollbar-thin">
          <div className="min-h-[120px] shrink-0 rounded-2xl bg-forest-900/50 p-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={state.phase + state.round}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
              >
                {state.phase === 'intro' && <CatastropheIntro state={state} />}
                {state.phase === 'explore' && <BunkerExploreBanner state={state} />}
                {state.phase === 'reveal' && (
                  <div className="text-center text-sm text-parchment-100/70">
                    {active ? (
                      <>
                        🎙️ Хід гравця <b className="text-gold-300">{active.name}</b> — відкриває картку
                      </>
                    ) : (
                      'Коло завершено'
                    )}
                  </div>
                )}
                {state.phase === 'discussion' && (
                  <div className="flex flex-col items-center gap-3 text-center">
                    <span className="text-sm font-semibold text-parchment-100/80">
                      💬 Загальне обговорення кандидатів на вигнання
                    </span>
                    <Timer seconds={60} label="до кінця обговорення" />
                  </div>
                )}
                {(state.phase === 'vote' || state.phase === 'tiebreak') && (
                  <VotingPanel
                    state={state}
                    myId={myId}
                    isHost={isHost}
                    onVote={(targetId) =>
                      dispatch(
                        state.phase === 'tiebreak'
                          ? { type: 'TIEBREAK_VOTE', voterId: myId, targetId }
                          : { type: 'CAST_VOTE', voterId: myId, targetId },
                      )
                    }
                    onReveal={(voterId) => dispatch({ type: 'REVEAL_BALLOT', voterId })}
                  />
                )}
                {state.phase === 'exileAnnounce' && <ExileAnnounce state={state} />}
                {state.phase === 'roundEnd' && (
                  <div className="text-center text-sm text-parchment-100/70">
                    Раунд {state.round} завершено.
                  </div>
                )}
                {state.phase === 'finalReveal' && (
                  <div className="text-center text-sm text-parchment-100/70">
                    Усі, хто у бункері, розкривають останню закриту картку.
                  </div>
                )}
                {(state.phase === 'threats' || state.phase === 'ended') && (
                  <div className="flex flex-col gap-5">
                    <FinalPanel state={state} />
                    {state.variant === 'story' && <ThreatsPanel state={state} isHost={isHost} onResolve={(pid, survives) => dispatch({ type: 'RESOLVE_THREAT', playerId: pid, survives })} />}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {state.players.map((p) => (
              <PlayerTile
                key={p.id}
                player={p}
                isMe={p.id === myId}
                isActive={active?.id === p.id && state.phase === 'reveal'}
                isSelected={selectedId === p.id}
                isSpeaking={!!speakingMap[p.id]}
                localStream={localStream}
                onSelect={() => setSelectedId(p.id)}
              />
            ))}
          </div>

          <div className="mt-auto flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-forest-900/60 p-2.5">
            <button
              onClick={toggleMic}
              className={[
                'rounded-full px-4 py-2 text-sm font-semibold',
                me?.micOn ? 'bg-forest-500 text-forest-950' : 'bg-forest-800 text-parchment-100/70',
              ].join(' ')}
            >
              {me?.micOn ? '🎙️ Мікрофон' : '🔇 Мікрофон'}
            </button>
            <button
              onClick={toggleCam}
              className={[
                'rounded-full px-4 py-2 text-sm font-semibold',
                me?.camOn ? 'bg-forest-500 text-forest-950' : 'bg-forest-800 text-parchment-100/70',
              ].join(' ')}
            >
              {me?.camOn ? '📷 Камера' : '📴 Камера'}
            </button>
            {me?.cards && (
              <button
                onClick={() => dispatch({ type: 'PLAY_SPECIAL', playerId: myId })}
                disabled={me.specialPlayed}
                className="rounded-full bg-gold-500/90 px-4 py-2 text-sm font-bold text-forest-950 disabled:opacity-40"
              >
                ⭐ Особлива умова
              </button>
            )}
          </div>
        </div>

        <aside className="flex min-h-0 flex-col gap-3">
          <div className="min-h-[260px] flex-1 overflow-y-auto rounded-2xl bg-forest-900/60 scrollbar-thin">
            <InventoryInspector
              player={selected}
              canReveal={isMyTurn && selected?.id === myId && state.phase === 'reveal'}
              availableCategories={availableCats}
              onReveal={(category) => dispatch({ type: 'REVEAL_PERSONAL_CARD', playerId: myId, category })}
              onPlaySpecial={() => dispatch({ type: 'PLAY_SPECIAL', playerId: myId })}
              canPlaySpecial={!!me && !me.specialPlayed && selected?.id === myId}
            />
          </div>

          {isHost && (
            <div className="shrink-0">
            <HostPanel
              state={state}
              onContinue={() => dispatch({ type: 'CONTINUE' })}
              onRevealBunker={() => dispatch({ type: 'REVEAL_BUNKER_CARD' })}
              onStartVote={() => dispatch({ type: 'START_VOTE' })}
              onResolveVote={() => dispatch({ type: 'RESOLVE_VOTE' })}
              onGoFinal={() => dispatch({ type: 'GO_FINAL' })}
              onAssignThreats={() => dispatch({ type: 'ASSIGN_THREATS' })}
              onRestart={() => dispatch({ type: 'RESTART' })}
            />
            </div>
          )}
        </aside>
      </div>

      <AnimatePresence>
        {showLog && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-4 right-4 z-40 max-h-80 w-80 overflow-y-auto scrollbar-thin rounded-xl border border-parchment-100/10 bg-forest-950/95 p-3 text-xs shadow-card"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-bold text-gold-300">Журнал подій</span>
              <button onClick={() => setShowLog(false)}>✕</button>
            </div>
            {state.log
              .slice()
              .reverse()
              .map((l) => (
                <div key={l.id} className="border-b border-parchment-100/5 py-1 text-parchment-100/70">
                  {l.text}
                </div>
              ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
