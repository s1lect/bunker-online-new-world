import { create } from 'zustand'
import { nanoid } from 'nanoid'
import { NetClient, generateRoomCode } from '../net/peer'
import { reduceGame, makeInitialState } from './engine'
import type { GameAction, GameState, NetMessage, Player } from './types'

function hashSeed(code: string): number {
  let h = 0
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) | 0
  return h
}

function makePlayer(id: string, name: string, avatarSeed: string, isHost: boolean): Player {
  return {
    id,
    name,
    avatarSeed,
    isHost,
    connected: true,
    cards: null,
    revealed: {},
    specialPlayed: false,
    exiled: false,
    exiledRound: null,
    alive: true,
    micOn: false,
    camOn: false,
    speaking: false,
    survivedThreats: [],
    diedToThreat: null,
  }
}

interface ConnErrorInfo {
  message: string
  ts: number
}

interface Store {
  net: NetClient | null
  myId: string
  myName: string
  avatarSeed: string
  isHost: boolean
  roomCode: string
  connStatus: 'idle' | 'connecting' | 'connected' | 'error'
  connError: ConnErrorInfo | null
  state: GameState | null
  speakingMap: Record<string, boolean>
  localStream: MediaStream | null

  createRoom: (name: string) => void
  joinRoom: (code: string, name: string) => void
  leaveRoom: () => void
  dispatch: (action: GameAction) => void
  setLocalStream: (s: MediaStream | null) => void
  setSpeaking: (id: string, on: boolean) => void
  sendSpeaking: (on: boolean) => void
  myPlayer: () => Player | null
}

export const useGameStore = create<Store>((set, get) => ({
  net: null,
  myId: '',
  myName: '',
  avatarSeed: nanoid(8),
  isHost: false,
  roomCode: '',
  connStatus: 'idle',
  connError: null,
  state: null,
  speakingMap: {},
  localStream: null,

  myPlayer: () => {
    const { state, myId } = get()
    return state?.players.find((p) => p.id === myId) ?? null
  },

  setLocalStream: (s) => set({ localStream: s }),

  setSpeaking: (id, on) => set((st) => ({ speakingMap: { ...st.speakingMap, [id]: on } })),

  sendSpeaking: (on) => {
    const s = get()
    if (!s.myId) return
    s.setSpeaking(s.myId, on)
    if (s.isHost) {
      s.net?.broadcast({ t: 'speaking', on, from: s.myId })
    } else {
      s.net?.sendToHost({ t: 'speaking', on, from: s.myId })
    }
  },

  createRoom: (name) => {
    const roomCode = generateRoomCode()
    const avatarSeed = get().avatarSeed
    set({ connStatus: 'connecting', roomCode, myName: name, isHost: true })

    const net = new NetClient('host', roomCode, {
      onOpen: (myId) => {
        const seed = hashSeed(roomCode)
        const init = makeInitialState(roomCode, myId)
        const withHost = reduceGame(init, { type: 'JOIN', player: makePlayer(myId, name, avatarSeed, true) }, seed)
        set({ myId, connStatus: 'connected', state: withHost })
      },
      onPeerJoined: () => {
        // чекаємо на 'hello' від гостя, щоб отримати ім'я
      },
      onPeerLeft: (peerId) => {
        const s = get()
        if (!s.state) return
        const seed = hashSeed(s.roomCode)
        const next = reduceGame(s.state, { type: 'LEAVE', playerId: peerId }, seed)
        set({ state: next })
        s.net?.broadcast({ t: 'state', state: next })
      },
      onMessage: (msg, fromPeerId) => handleHostMessage(get, set, msg, fromPeerId),
      onError: (message) => set({ connStatus: 'error', connError: { message, ts: Date.now() } }),
    })
    net.connectAsHost()
    set({ net })
  },

  joinRoom: (code, name) => {
    const roomCode = code.toUpperCase()
    const avatarSeed = get().avatarSeed
    set({ connStatus: 'connecting', roomCode, myName: name, isHost: false })

    const net = new NetClient('guest', roomCode, {
      onOpen: (myId) => {
        set({ myId })
      },
      onPeerJoined: () => {
        set({ connStatus: 'connected' })
        net.sendToHost({ t: 'hello', name, avatarSeed })
      },
      onPeerLeft: () => set({ connStatus: 'error', connError: { message: "З'єднання з хостом втрачено", ts: Date.now() } }),
      onMessage: (msg) => {
        if (msg.t === 'state') set({ state: msg.state })
        if (msg.t === 'speaking') {
          const st = get()
          set({ speakingMap: { ...st.speakingMap, [msg.from]: msg.on } })
        }
      },
      onError: (message) => set({ connStatus: 'error', connError: { message, ts: Date.now() } }),
    })
    net.connectAsGuest()
    set({ net })
  },

  leaveRoom: () => {
    const { net } = get()
    net?.destroy()
    set({
      net: null,
      myId: '',
      state: null,
      connStatus: 'idle',
      roomCode: '',
      isHost: false,
      connError: null,
      speakingMap: {},
    })
  },

  dispatch: (action) => {
    const s = get()
    if (!s.state || !s.net) return
    if (s.isHost) {
      const seed = hashSeed(s.roomCode)
      const next = reduceGame(s.state, action, seed)
      set({ state: next })
      s.net.broadcast({ t: 'state', state: next })
    } else {
      s.net.sendToHost({ t: 'action', action, from: s.myId })
    }
  },
}))

function handleHostMessage(
  get: () => Store,
  set: (partial: Partial<Store>) => void,
  msg: NetMessage,
  fromPeerId: string,
) {
  const s = get()
  if (!s.state || !s.net) return
  const seed = hashSeed(s.roomCode)

  if (msg.t === 'hello') {
    const exists = s.state.players.some((p) => p.id === fromPeerId)
    if (exists) {
      // перепідключення: просто надішли поточний стан
      s.net.send(fromPeerId, { t: 'state', state: s.state })
      return
    }
    const player = makePlayer(fromPeerId, msg.name, msg.avatarSeed, false)
    const next = reduceGame(s.state, { type: 'JOIN', player }, seed)
    set({ state: next })
    s.net.broadcast({ t: 'state', state: next })
    return
  }

  if (msg.t === 'action') {
    const next = reduceGame(s.state, msg.action, seed)
    set({ state: next })
    s.net.broadcast({ t: 'state', state: next })
    return
  }

  if (msg.t === 'speaking') {
    set({ speakingMap: { ...s.speakingMap, [msg.from]: msg.on } })
    s.net.broadcast(msg, fromPeerId)
  }
}
