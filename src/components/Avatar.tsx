// Детермінований генератор аватарів: з рядка-"насіння" робить унікальний,
// приємний на вигляд аватар (градієнт + форма), без звернень до зовнішніх сервісів.

function hashStr(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

const PALETTES: [string, string][] = [
  ['#52b788', '#1b4332'],
  ['#e3b94e', '#a8432a'],
  ['#74c69d', '#2d6a4f'],
  ['#e07a5f', '#6a2c1f'],
  ['#95d5b2', '#13391f'],
  ['#f0d78c', '#8a5a0c'],
  ['#40916c', '#0b2318'],
  ['#e8695a', '#7a2a1f'],
]

const SHAPES = ['circle', 'hex', 'blob'] as const

export default function Avatar({
  seed,
  name,
  size = 64,
  className = '',
}: {
  seed: string
  name?: string
  size?: number
  className?: string
}) {
  const h = hashStr(seed)
  const [c1, c2] = PALETTES[h % PALETTES.length]
  const shape = SHAPES[Math.floor(h / 7) % SHAPES.length]
  const rotate = h % 360
  const initials = (name ?? seed)
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const gradId = `g-${seed}`

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className}>
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>
      <g transform={`rotate(${rotate / 6} 50 50)`}>
        {shape === 'circle' && <circle cx="50" cy="50" r="48" fill={`url(#${gradId})`} />}
        {shape === 'hex' && (
          <polygon
            points="50,2 95,26 95,74 50,98 5,74 5,26"
            fill={`url(#${gradId})`}
          />
        )}
        {shape === 'blob' && (
          <path
            d="M50 4 C76 4 96 24 96 50 C96 76 76 96 50 96 C24 96 4 76 4 50 C4 24 24 4 50 4 Z"
            fill={`url(#${gradId})`}
          />
        )}
      </g>
      <text
        x="50"
        y="58"
        textAnchor="middle"
        fontFamily="Unbounded, sans-serif"
        fontWeight={700}
        fontSize="34"
        fill="#faf6ea"
        opacity={0.95}
      >
        {initials || '🙂'}
      </text>
    </svg>
  )
}
