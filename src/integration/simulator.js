import { randomUUID } from 'expo-crypto'

export function createSimulator() {
  const peers = [
    { id: 'demo-volunteer', name: 'Relay One', role: 'volunteer' },
    { id: 'demo-responder', name: 'Field Team', role: 'responder' },
  ]
  let emit = () => {}
  let discovered = false
  return {
    mode: 'simulation',
    async start({ onEvent }) { emit = onEvent },
    async stop() { emit = () => {}; discovered = false },
    async discover() {
      discovered = true
      emit({ type: 'topology', peers, links: [['self', peers[0].id], [peers[0].id, peers[1].id]] })
    },
    async send(packet) {
      if (!discovered) throw new Error('Discover demo peers before retrying.')
      emit({ type: 'status', packetId: packet.id, status: 'forwarded' })
      emit({ type: 'status', packetId: packet.id, status: 'delivered' })
    },
    injectScenario() {
      emit({
        type: 'packet',
        packet: {
          id: randomUUID(), version: 1, kind: 'sos', senderId: 'demo-victim',
          senderName: 'Demo resident', role: 'victim', createdAt: Date.now(),
          category: 'Trapped', body: 'Blocked stairwell at Site A. One person needs assistance.',
          location: null,
        },
      })
    },
    simulateAcknowledgement(requestId) {
      emit({
        type: 'packet',
        packet: {
          id: randomUUID(), version: 1, kind: 'ack', senderId: peers[1].id,
          senderName: peers[1].name, role: 'responder', createdAt: Date.now(), requestId,
        },
      })
    },
  }
}
