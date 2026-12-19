import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

export default function Timer({
  seconds,
  onDone,
  label,
}: {
  seconds: number
  onDone?: () => void
  label?: string
}) {
  const [left, setLeft] = useState(seconds)

  useEffect(() => {
    setLeft(seconds)
  }, [seconds])

  useEffect(() => {
    if (left <= 0) {
      onDone?.()
      return
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])

  const pct = Math.max(0, left / seconds)
  const urgent = left <= 5

  return (
    <div className="flex items-center gap-2">
      <div className="relative h-9 w-9">
        <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90">
          <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(245,240,225,0.15)" strokeWidth="3" />
          <motion.circle
            cx="18"
            cy="18"
            r="15.5"
            fill="none"
            stroke={urgent ? '#e8695a' : '#e3b94e'}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 15.5}
            animate={{ strokeDashoffset: 2 * Math.PI * 15.5 * (1 - pct) }}
            transition={{ duration: 0.9, ease: 'linear' }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold tabular-nums">
          {left}
        </span>
      </div>
      {label && <span className="text-sm text-parchment-100/80">{label}</span>}
    </div>
  )
}
