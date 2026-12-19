import Peer, { type DataConnection } from 'peerjs'
import type { NetMessage } from '../game/types'

const ROOM_PREFIX = 'bunker-online-novyi-svit-'

export type NetRole = 'host' | 'guest'

export interface NetHandlers {
  onMessage: (msg: NetMessage, fromPeerId: string) => void
  onPeerJoined: (peerId: string) => void
  onPeerLeft: (peerId: string) => void
  onOpen: (myId: string) => void
  onError: (err: string) => void
}

export class NetClient {
  peer: Peer | null = null
  role: NetRole
  roomCode: string
  connections = new Map<string, DataConnection>()
  handlers: NetHandlers
  myId = ''

  constructor(role: NetRole, roomCode: string, handlers: NetHandlers) {
    this.role = role
    this.roomCode = roomCode.toUpperCase()
    this.handlers = handlers
  }

  connectAsHost() {
    const id = ROOM_PREFIX + this.roomCode
    this.peer = new Peer(id, { debug: 1 })
    this.peer.on('open', (openId) => {
      this.myId = openId
      this.handlers.onOpen(openId)
    })
    this.peer.on('connection', (conn) => {
      this.registerConnection(conn)
    })
    this.peer.on('error', (err) => {
      this.handlers.onError(String((err as Error)?.message ?? err))
    })
  }

  connectAsGuest() {
    this.peer = new Peer({ debug: 1 })
    this.peer.on('open', (openId) => {
      this.myId = openId
      const hostId = ROOM_PREFIX + this.roomCode
      const conn = this.peer!.connect(hostId, { reliable: true })
      this.registerConnection(conn)
      this.handlers.onOpen(openId)
    })
    this.peer.on('error', (err) => {
      this.handlers.onError(String((err as Error)?.message ?? err))
    })
  }

  private registerConnection(conn: DataConnection) {
    conn.on('open', () => {
      this.connections.set(conn.peer, conn)
      this.handlers.onPeerJoined(conn.peer)
    })
    conn.on('data', (data) => {
      this.handlers.onMessage(data as NetMessage, conn.peer)
    })
    conn.on('close', () => {
      this.connections.delete(conn.peer)
      this.handlers.onPeerLeft(conn.peer)
    })
    conn.on('error', () => {
      this.connections.delete(conn.peer)
      this.handlers.onPeerLeft(conn.peer)
    })
  }

  send(peerId: string, msg: NetMessage) {
    this.connections.get(peerId)?.send(msg)
  }

  broadcast(msg: NetMessage, exceptPeerId?: string) {
    for (const [id, conn] of this.connections) {
      if (id === exceptPeerId) continue
      if (conn.open) conn.send(msg)
    }
  }

  sendToHost(msg: NetMessage) {
    const [conn] = this.connections.values()
    conn?.send(msg)
  }

  destroy() {
    this.connections.forEach((c) => c.close())
    this.peer?.destroy()
  }
}

export function generateRoomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 5; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)]
  return out
}
