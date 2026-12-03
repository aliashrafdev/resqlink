# Account 2 integration contract v1

Only change src/integration/transport.js to select the real factory. Account 2 retains ownership of every requested src/services file and tests/networking/.

Factory returns mode ('simulation' or 'mesh'), async start({identity,onEvent}), stop(), discover(), send(packet). start must resolve after listener registration. stop must release listeners and native resources. send acceptance alone never indicates delivery. Methods may reject with user-readable errors.

Events
- {type:'topology', peers:[{id,name,role}], links:[[sourceId,targetId]]}. Use 'self' for this device.
- {type:'packet', packet}. Emit complete validated incoming envelopes.
- {type:'status',packetId,status}. Status is queued, forwarded or delivered. Delivered requires destination receipt. Broadcast receipt semantics must be agreed before integration.

Envelope
- version 1, UUID id, stable senderId, senderName up to 40 characters, role victim/volunteer/responder, createdAt epoch milliseconds.
- kind chat with nonempty body up to 500 characters.
- kind sos with body, category Medical/Trapped/Fire/Supplies/Other, location null or {latitude,longitude,accuracy,capturedAt}.
- kind ack with requestId. Role volunteer or responder.
See src/integration/protocol.cjs for executable validation.

Storage deduplicates packet IDs and advances transport status monotonically. Outgoing packets persist before send. Retry preserves packet ID. Transport modes are recorded with each packet to distinguish simulated history.

Account 2 handles radio permission prompts, framing, TTL, relay deduplication, discovery lifetime, reconnects, cryptographic authentication and priority classification. Supply an Expo config plugin for transport-specific Android permissions and native dependencies. Current app requests foreground location only. Never fabricate radio receipt events.

Integration acceptance requires two physical Android devices, airplane mode with appropriate radios enabled, delivery receipts, duplicate/replay tests, restart/retry, permission denial, disconnect/reconnect and relay tests. Role labels currently represent self-declaration. Acknowledgement authenticity remains a pending integration requirement.
