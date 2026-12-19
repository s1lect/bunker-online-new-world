import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import BackgroundScene from '../components/BackgroundScene'
import { useGameStore } from '../game/store'
import { TOTAL_CARDS, DECK_SIZES } from '../data/index'

export default function Landing() {
  const createRoom = useGameStore((s) => s.createRoom)
  const joinRoom = useGameStore((s) => s.joinRoom)
  const connStatus = useGameStore((s) => s.connStatus)
  const connError = useGameStore((s) => s.connError)

  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [showHelp, setShowHelp] = useState(false)
  const [showJoin, setShowJoin] = useState(false)

  const canCreate = name.trim().length >= 2
  const canJoin = canCreate && code.trim().length >= 4

  return (
    <div className="bg-forest-scene relative flex min-h-screen flex-col overflow-hidden">
      <BackgroundScene />

      <header className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-10">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-forest-400 to-forest-700 font-display text-sm font-black text-forest-950 shadow">
            ПС
          </div>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold">ПОВІР У СЕБЕ</div>
            <div className="text-[10px] uppercase tracking-widest text-parchment-100/50">
              молодіжний простір
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHelp(true)}
            className="rounded-full border border-parchment-100/20 px-3 py-1.5 text-xs font-semibold text-parchment-100/80 backdrop-blur hover:bg-parchment-100/10"
          >
            ❓ Як грати
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-10 px-5 py-10 sm:flex-row sm:items-center sm:gap-14">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-xl text-center sm:text-left"
        >
          <span className="rounded-full bg-forest-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-forest-300">
            Кооперативна дискусійна гра
          </span>
          <h1 className="mt-4 font-display text-4xl font-black leading-[1.05] sm:text-6xl">
            БУНКЕР
            <br />
            ОНЛАЙН
          </h1>
          <div className="mt-2 inline-block rotate-[-2deg] rounded-md bg-gold-500/15 px-3 py-1 font-display text-xl font-bold text-gold-300 sm:text-2xl">
            🌱 Новий світ
          </div>
          <p className="mt-5 text-sm leading-relaxed text-parchment-100/75 sm:text-base">
            Катастрофа насувається. У бункері — місце лише для половини з вас. Відкривайте картки,
            аргументуйте свою користь і голосуйте, хто вирушить відбудовувати Новий світ.
          </p>
          <p className="mt-3 text-xs text-parchment-100/45">
            {TOTAL_CARDS}+ унікальних карток · {DECK_SIZES.profession} професій · {DECK_SIZES.fact} фактів ·
            реальний мультиплеєр за кодом кімнати
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="w-full max-w-sm rounded-3xl border border-parchment-100/10 bg-forest-900/70 p-6 shadow-card backdrop-blur-md"
        >
          <label className="mb-1.5 block text-xs font-semibold text-parchment-100/60">
            Твоє ім'я
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Як тебе звати?"
            maxLength={18}
            className="mb-4 w-full rounded-xl border border-parchment-100/15 bg-forest-950/60 px-4 py-3 text-sm outline-none ring-gold-400/40 placeholder:text-parchment-100/30 focus:ring-2"
          />

          <button
            disabled={!canCreate}
            onClick={() => createRoom(name.trim())}
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 py-3 font-display text-sm font-bold text-forest-950 shadow transition enabled:hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            👥 Створити кімнату
          </button>

          <AnimatePresence initial={false}>
            {!showJoin ? (
              <button
                onClick={() => setShowJoin(true)}
                className="w-full rounded-xl border border-parchment-100/15 py-3 text-sm font-semibold text-parchment-100/80 hover:bg-parchment-100/5"
              >
                Увійти за кодом кімнати
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex gap-2 overflow-hidden"
              >
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Код кімнати"
                  maxLength={6}
                  className="w-full rounded-xl border border-parchment-100/15 bg-forest-950/60 px-4 py-3 text-center text-sm font-bold tracking-[0.3em] outline-none ring-gold-400/40 placeholder:tracking-normal placeholder:text-parchment-100/30 focus:ring-2"
                />
                <button
                  disabled={!canJoin}
                  onClick={() => joinRoom(code.trim(), name.trim())}
                  className="shrink-0 rounded-xl bg-forest-500 px-5 text-sm font-bold text-forest-950 enabled:hover:bg-forest-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Увійти
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {connStatus === 'connecting' && (
            <p className="mt-3 animate-pulse text-center text-xs text-parchment-100/60">
              З'єднання з кімнатою...
            </p>
          )}
          {connStatus === 'error' && connError && (
            <p className="mt-3 text-center text-xs text-rust-400">
              Помилка з'єднання: {connError.message}
            </p>
          )}
        </motion.div>
      </main>

      <AnimatePresence>
        {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
      </AnimatePresence>
    </div>
  )
}

function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/80 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.92, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto scrollbar-thin rounded-2xl border border-parchment-100/10 bg-forest-900 p-6 shadow-card"
      >
        <h3 className="mb-3 font-display text-xl font-bold text-gold-300">Як грати в «Бункер»</h3>
        <ol className="list-decimal space-y-2 pl-4 text-sm leading-relaxed text-parchment-100/80">
          <li>Катастрофа насувається, а місце в бункері є лише для половини гравців.</li>
          <li>
            Кожен отримує 6 карток персонажа (Професія, Біологія, Здоров'я, Хобі, Багаж, Факт) та
            1 Особливу умову.
          </li>
          <li>Гра триває 5 раундів: дослідження бункера → відкриття карток по колу → голосування.</li>
          <li>На кожному голосуванні гравці обирають кандидата на вигнання за найбільшою кількістю голосів.</li>
          <li>Вигнанці одразу розкривають усі картки, але продовжують голосувати до кінця гри.</li>
          <li>Ті, хто залишився після 5 раунду — потрапляють у бункер і перемагають!</li>
        </ol>
        <button
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-gold-500 py-2.5 font-bold text-forest-950"
        >
          Зрозуміло, граємо!
        </button>
      </motion.div>
    </motion.div>
  )
}
