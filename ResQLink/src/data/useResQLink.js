import { useEffect, useRef, useState } from 'react'
import { randomUUID } from 'expo-crypto'
import { createTransport } from '../integration/transport'
import { isPacket, statuses } from '../integration/protocol.cjs'
import { openStore } from './store'

export function useResQLink() {
  const [model, setModel] = useState({ settings: {}, rows: [] })
  const [topology, setTopology] = useState({ peers: [], links: [] })
  const [error, setError] = useState('')
  const [networkError, setNetworkError] = useState('')
  const [ready, setReady] = useState(false)
  const [transport] = useState(createTransport)
  const store = useRef(null)
  const queue = useRef(Promise.resolve())

  function transact(operation) {
    const job = queue.current.then(async () => {
      await operation()
      setModel(await store.current.snapshot())
    })
    queue.current = job.catch(() => {})
    return job
  }

  useEffect(() => {
    let active = true
    const startup = async () => {
      try {
        store.current = await openStore()
        const snapshot = await store.current.snapshot()
        if (!active) return
        setModel(snapshot)
        setReady(true)
        await transport.start({
          identity: snapshot.settings.identity,
          onEvent: (event) => {
            if (!active) return
            if (event.type === 'topology') {
              setTopology({ peers: event.peers, links: event.links })
              return
            }
            transact(async () => {
              if (event.type === 'packet' && isPacket(event.packet) &&
                  event.packet.senderId !== snapshot.settings.identity) {
                await store.current.insert(event.packet, transport.mode, 'incoming')
              }
              const rank = statuses.indexOf(event.status)
              if (event.type === 'status' && rank > 0) {
                await store.current.advance(event.packetId, transport.mode, rank)
              }
            }).catch(() => setNetworkError('An incoming update could not be saved.'))
          },
        })
        if (!active) await transport.stop()
      } catch (failure) {
        if (active) setError(failure.message || 'Could not initialise ResQLink.')
      }
    }
    startup()
    return () => { active = false; Promise.resolve(transport.stop()).catch(() => {}) }
  }, [transport])

  async function dispatch(packet) {
    setNetworkError('')
    try {
      await transport.send(packet)
    } catch (failure) {
      setNetworkError(failure.message || 'The signal is saved locally. Retry when peers are available.')
    }
  }

  async function send(fields) {
    const packet = {
      ...fields, id: randomUUID(), version: 1, createdAt: Date.now(),
      senderId: model.settings.identity, senderName: model.settings.name || 'Anonymous',
      role: model.settings.role || 'victim',
    }
    if (!isPacket(packet)) throw new Error('Check your input and try again.')
    await transact(() => store.current.insert(packet, transport.mode, 'outgoing'))
    void dispatch(packet)
  }

  async function discover() {
    setNetworkError('')
    try { await transport.discover() }
    catch (failure) { setNetworkError(failure.message || 'Discovery failed.') }
  }

  return {
    ...model, ...topology, ready, error, networkError, transport, send, discover,
    retry: (row) => row.direction === 'outgoing' && row.transport === transport.mode && dispatch(row.packet),
    saveProfile: (name, role) => transact(() =>
      store.current.setting('profile', JSON.stringify({ name, role }))),
  }
}
