import { useGameStore } from './game/store'
import Landing from './pages/Landing'
import Lobby from './pages/Lobby'
import GameRoom from './pages/GameRoom'

function App() {
  const state = useGameStore((s) => s.state)

  if (!state) {
    return <Landing />
  }

  if (state.phase === 'lobby') {
    return <Lobby />
  }

  return <GameRoom />
}

export default App
