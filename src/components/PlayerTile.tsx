import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import Avatar from './Avatar'
import type { Player } from '../game/types'

interface Props {
  player: Player
  isMe: boolean
  isActive: boolean
  isSelected: boolean
  isSpeaking: boolean
  localStream: MediaStream | null
  onSelect: () => void
}

export default function PlayerTile({
  player,
  isMe,
  isActive,
  isSelected,
  isSpeaking,
  localStream,
  onSelect,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (isMe && player.camOn && localStream && videoRef.current) {
      videoRef.current.srcObject = localStream
    }
  }, [isMe, player.camOn, localStream])

  return (
    <motion.button
      layout
      onClick={onSelect}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={[
        'group relative aspect-video w-full overflow-hidden rounded-2xl border-2 text-left transition-colors',
        player.exiled
          ? 'border-rust-600/60 bg-forest-900/60 grayscale'
          : isSelected
          ? 'border-gold-400 bg-forest-800'
          : 'border-forest-700/60 bg-forest-800/80 hover:border-forest-500',
        isSpeaking && !player.exiled ? 'glow-ring-speaking' : '',
        isActive && !player.exiled ? 'glow-ring-active' : '',
      ].join(' ')}
    >
      {isMe && player.camOn && localStream ? (
        <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-forest-800 to-forest-900">
          <Avatar seed={player.avatarSeed} name={player.name} size={56} />
        </div>
      )}

      {player.exiled && (
        <div className="absolute inset-0 flex items-center justify-center bg-forest-950/50">
          <span className="rotate-[-8deg] rounded border-2 border-rust-500 bg-forest-950/80 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-rust-400">
            Вигнанець
          </span>
        </div>
      )}

      {isActive && !player.exiled && (
        <span className="absolute left-2 top-2 rounded-full bg-gold-500/90 px-2 py-0.5 text-[10px] font-bold text-forest-950 shadow">
          ⏳ Хід
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-forest-950/90 to-transparent px-2 py-1.5">
        <span className="truncate text-xs font-semibold text-parchment-100">
          {player.name}
          {player.isHost && ' 👑'}
        </span>
        <span className="flex items-center gap-1 text-xs">
          {player.micOn ? '🎙️' : <span className="opacity-60">🔇</span>}
        </span>
      </div>
    </motion.button>
  )
}
