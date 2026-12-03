import * as SQLite from 'expo-sqlite'
import { randomUUID } from 'expo-crypto'
import { schema, insertPacket, advancePacket } from './schema.cjs'

export async function openStore() {
  const db = await SQLite.openDatabaseAsync('resqlink.db')
  await db.execAsync(schema)
  await db.runAsync('INSERT OR IGNORE INTO settings VALUES (?, ?)', 'identity', randomUUID())
  return {
    async snapshot() {
      const settings = await db.getAllAsync('SELECT * FROM settings')
      const rows = await db.getAllAsync('SELECT * FROM packets ORDER BY rowid DESC')
      const values = Object.fromEntries(settings.map(({ key, value }) => [key, value]))
      return {
        settings: { ...values, ...JSON.parse(values.profile || '{}') },
        rows: rows.map(({ envelope, ...row }) => ({ ...row, packet: JSON.parse(envelope) })),
      }
    },
    setting: (key, value) => db.runAsync('REPLACE INTO settings VALUES (?, ?)', key, value),
    insert: (p, transport, direction) =>
      db.runAsync(insertPacket, p.id, transport, direction, direction === 'incoming' ? 2 : 0, JSON.stringify(p)),
    advance: (id, transport, rank) => db.runAsync(advancePacket, rank, id, transport),
  }
}
