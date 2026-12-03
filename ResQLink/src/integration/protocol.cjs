const categories = ['Medical', 'Trapped', 'Fire', 'Supplies', 'Other']
const roles = ['victim', 'volunteer', 'responder']
const statuses = ['queued', 'forwarded', 'delivered']
const validId = (value) => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(value)

function isPacket(p) {
  if (!p || p.version !== 1 || !validId(p.id) || !validId(p.senderId) ||
      typeof p.senderName !== 'string' || p.senderName.length > 40 ||
      !roles.includes(p.role) || !Number.isSafeInteger(p.createdAt) || p.createdAt <= 0 ||
      !['chat', 'sos', 'ack'].includes(p.kind)) return false
  if (p.kind === 'ack') return validId(p.requestId) && p.role !== 'victim'
  if (typeof p.body !== 'string' || p.body.length > 500) return false
  if (p.kind === 'chat') return Boolean(p.body.trim())
  if (!categories.includes(p.category)) return false
  if (p.location === null) return true
  const l = p.location
  return Boolean(l && Number.isFinite(l.latitude) && Math.abs(l.latitude) <= 90 &&
    Number.isFinite(l.longitude) && Math.abs(l.longitude) <= 180 &&
    (l.accuracy === null || (Number.isFinite(l.accuracy) && l.accuracy >= 0)) &&
    Number.isSafeInteger(l.capturedAt) && l.capturedAt > 0)
}

module.exports = { categories, roles, statuses, isPacket }
