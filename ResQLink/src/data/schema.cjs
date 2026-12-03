const schema = `
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS packets (
  id TEXT PRIMARY KEY,
  transport TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('incoming', 'outgoing')),
  status INTEGER NOT NULL CHECK (status BETWEEN 0 AND 2),
  envelope TEXT NOT NULL
);
`
const insertPacket = 'INSERT INTO packets VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING'
const advancePacket = "UPDATE packets SET status = MAX(status, ?) WHERE id = ? AND transport = ? AND direction = 'outgoing'"
module.exports = { schema, insertPacket, advancePacket }
