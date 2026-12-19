// Декоративна SVG-сцена "Новий світ": пагорби, ліс, турбіни, бункер.
// Повністю векторна, без зовнішніх файлів — швидко вантажиться і добре масштабується.
export default function BackgroundScene({ variant = 'full' }: { variant?: 'full' | 'minimal' }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0b2318" />
            <stop offset="55%" stopColor="#0f2e1f" />
            <stop offset="100%" stopColor="#06130d" />
          </linearGradient>
          <linearGradient id="hill1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b4332" />
            <stop offset="100%" stopColor="#13391f" />
          </linearGradient>
          <linearGradient id="hill2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2d6a4f" />
            <stop offset="100%" stopColor="#1b4332" />
          </linearGradient>
          <radialGradient id="sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f0d78c" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#f0d78c" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1600" height="900" fill="url(#sky)" />
        <circle cx="1240" cy="150" r="220" fill="url(#sun)" />
        <circle cx="1240" cy="150" r="60" fill="#f5e3a1" opacity="0.9" />

        {/* far hills */}
        <path
          d="M0,560 C200,500 350,540 520,500 C700,460 820,520 1000,480 C1180,440 1350,500 1600,460 L1600,900 L0,900 Z"
          fill="url(#hill1)"
          opacity="0.6"
        />
        {/* near hills */}
        <path
          d="M0,650 C180,600 380,660 560,610 C760,560 900,640 1100,600 C1300,560 1450,630 1600,590 L1600,900 L0,900 Z"
          fill="url(#hill2)"
        />

        {variant === 'full' && (
          <g opacity="0.9">
            {Array.from({ length: 14 }).map((_, i) => {
              const x = 40 + i * 115 + (i % 3) * 18
              const y = 640 + (i % 4) * 14
              const s = 0.7 + ((i * 37) % 10) / 20
              return (
                <g key={i} transform={`translate(${x},${y}) scale(${s})`} opacity={0.85}>
                  <polygon points="0,-70 22,-10 10,-10 30,30 -30,30 -10,-10 -22,-10" fill="#13391f" />
                  <rect x="-5" y="30" width="10" height="14" fill="#0b2318" />
                </g>
              )
            })}
          </g>
        )}

        {/* wind turbines */}
        {[1120, 1210].map((x, i) => (
          <g key={i} transform={`translate(${x},520)`}>
            <rect x="-4" y="0" width="8" height="140" fill="#d8f3dc" opacity="0.85" />
            <g className="turbine-blades" style={{ transformOrigin: '0px 0px' }}>
              <ellipse cx="0" cy="-34" rx="6" ry="34" fill="#f5f0e1" opacity="0.9" />
              <ellipse cx="29" cy="20" rx="6" ry="34" fill="#f5f0e1" opacity="0.9" transform="rotate(120 0 0)" />
              <ellipse cx="-29" cy="20" rx="6" ry="34" fill="#f5f0e1" opacity="0.9" transform="rotate(240 0 0)" />
            </g>
            <circle cx="0" cy="0" r="5" fill="#ece2c8" />
          </g>
        ))}
      </svg>

      <style>{`
        .turbine-blades { animation: spin 9s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg);} to { transform: rotate(360deg);} }
      `}</style>
    </div>
  )
}
