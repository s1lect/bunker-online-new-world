import { motion } from 'framer-motion'

interface Props {
  water: number
  food: number
  energy: number
  compact?: boolean
}

const ITEMS = [
  { key: 'water', label: 'Вода', icon: '💧', color: '#4ea8de', track: 'rgba(78,168,222,0.18)' },
  { key: 'food', label: 'Їжа', icon: '🍎', color: '#52b788', track: 'rgba(82,183,136,0.18)' },
  { key: 'energy', label: 'Енергія', icon: '⚡', color: '#e3b94e', track: 'rgba(227,185,78,0.18)' },
] as const

export default function ResourceBars({ water, food, energy, compact }: Props) {
  const values: Record<string, number> = { water, food, energy }
  return (
    <div className={`flex ${compact ? 'gap-3' : 'gap-5'}`}>
      {ITEMS.map((it) => (
        <div key={it.key} className={compact ? 'w-24' : 'w-36'}>
          <div className="mb-1 flex items-center justify-between text-xs font-semibold text-parchment-100/90">
            <span className="flex items-center gap-1">
              <span>{it.icon}</span> {!compact && it.label}
            </span>
            <span className="tabular-nums">{Math.round(values[it.key])}%</span>
          </div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full"
            style={{ background: it.track }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{ background: it.color }}
              initial={false}
              animate={{ width: `${Math.max(0, Math.min(100, values[it.key]))}%` }}
              transition={{ type: 'spring', stiffness: 90, damping: 18 }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
