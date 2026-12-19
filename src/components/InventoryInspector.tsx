import { AnimatePresence, motion } from 'framer-motion'
import { CATEGORY_ICON, CATEGORY_LABEL, CATEGORY_ORDER, type CardCategory } from '../game/types'
import type { Player } from '../game/types'
import Avatar from './Avatar'

interface Props {
  player: Player | null
  canReveal: boolean
  availableCategories: CardCategory[]
  onReveal: (category: CardCategory) => void
  onPlaySpecial: () => void
  canPlaySpecial: boolean
}

export default function InventoryInspector({
  player,
  canReveal,
  availableCategories,
  onReveal,
  onPlaySpecial,
  canPlaySpecial,
}: Props) {
  if (!player) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-parchment-100/50">
        <span className="text-3xl">🫥</span>
        Оберіть гравця, щоб побачити його картки
      </div>
    )
  }

  const allCats: CardCategory[] = [...CATEGORY_ORDER, 'special']

  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <div className="flex items-center gap-3 rounded-xl bg-forest-800/70 p-2.5">
        <Avatar seed={player.avatarSeed} name={player.name} size={40} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-sm font-semibold">{player.name}</div>
          <div className="text-xs text-parchment-100/60">
            {player.exiled ? `Вигнанець (раунд ${player.exiledRound})` : 'У грі'}
          </div>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-2 gap-2 overflow-y-auto scrollbar-thin pr-1">
        {allCats.map((cat) => {
          const card = player.cards?.[cat]
          const revealed = !!player.revealed[cat]
          const isSpecial = cat === 'special'
          const canClickReveal =
            !isSpecial && canReveal && availableCategories.includes(cat) && !revealed
          return (
            <button
              key={cat}
              disabled={!canClickReveal && !(isSpecial && canPlaySpecial)}
              onClick={() => {
                if (isSpecial && canPlaySpecial) onPlaySpecial()
                else if (canClickReveal) onReveal(cat)
              }}
              className={[
                'card-flip-scene aspect-[3/4] w-full',
                canClickReveal || (isSpecial && canPlaySpecial)
                  ? 'cursor-pointer'
                  : 'cursor-default',
              ].join(' ')}
            >
              <div className={['card-flip-inner relative h-full w-full', revealed ? 'flipped' : ''].join(' ')}>
                {/* Сорочка картки (закрита) */}
                <div className="card-face absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-forest-600 bg-gradient-to-br from-forest-700 to-forest-900 p-2 text-center shadow">
                  <span className="text-xl">{CATEGORY_ICON[cat]}</span>
                  <span className="text-[10px] font-semibold text-parchment-100/80">
                    {CATEGORY_LABEL[cat]}
                  </span>
                  {(canClickReveal || (isSpecial && canPlaySpecial)) && (
                    <span className="mt-1 rounded-full bg-gold-500/90 px-1.5 py-0.5 text-[9px] font-bold text-forest-950">
                      {isSpecial ? 'Розіграти' : 'Відкрити'}
                    </span>
                  )}
                </div>
                {/* Лице картки (відкрита) */}
                <div className="card-face card-face-back paper-card torn-edge absolute inset-0 flex flex-col items-center justify-center gap-1 p-2 text-center">
                  <span className="text-xl">{card?.icon ?? CATEGORY_ICON[cat]}</span>
                  <span className="text-[10px] font-bold leading-tight">{card?.title ?? '—'}</span>
                  {card?.text && (
                    <span className="line-clamp-3 text-[8.5px] leading-tight text-forest-700/80">
                      {card.text}
                    </span>
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      <AnimatePresence>
        {canReveal && availableCategories.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-lg bg-gold-500/15 p-2 text-center text-xs font-semibold text-gold-300"
          >
            Твій хід — обери картку для відкриття
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
