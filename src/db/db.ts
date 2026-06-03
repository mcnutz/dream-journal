import Dexie, { type Table } from 'dexie'
import type { DreamEntry } from '../types'

// Lokal-first: Alle Träume liegen in IndexedDB auf dem Gerät.
// Nichts wird ohne ausdrückliche Aktion nach außen übertragen.
export class DreamDB extends Dexie {
  dreams!: Table<DreamEntry, string>

  constructor() {
    super('traumtagebuch')
    // Nur indizierte Felder werden hier aufgelistet; Blob, tags, notes etc.
    // werden mitgespeichert, aber nicht indiziert.
    this.version(1).stores({
      dreams: 'id, createdAt, status, isLucid, mood',
    })
  }
}

export const db = new DreamDB()

export function newId(): string {
  // crypto.randomUUID ist in allen relevanten Browsern (inkl. iOS Safari 15.4+) verfügbar.
  return crypto.randomUUID()
}
