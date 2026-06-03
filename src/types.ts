// Zentrale Datentypen des Traumtagebuchs.
//
// Hinweis zur Verfeinerung des Startentwurfs:
// - Zeitstempel werden intern als `number` (Epoch-ms) gehalten. Das vereinfacht
//   Indizierung/Sortierung in IndexedDB und den späteren JSON-Export (M5).
// - Ergänzt wurden `status` (Entwurf während Aufnahme vs. gespeichert),
//   `audioMime` und `durationMs` – nötig für korrekte Wiedergabe & Anzeige.

export type Mood = 'ruhig' | 'freudig' | 'aengstlich' | 'traurig' | 'verwirrt' | 'neutral'

export type SleepQuality = 1 | 2 | 3 | 4 | 5

export type TagType = 'person' | 'place' | 'symbol' | 'emotion' | 'other'
export type TagSource = 'auto' | 'manual'

export interface Tag {
  label: string
  type: TagType
  source: TagSource
}

export type EntryStatus = 'recording' | 'saved'

export interface DreamEntry {
  id: string
  createdAt: number // Epoch-ms – Zeitpunkt der Erfassung
  sleepStart?: number
  wakeTime?: number
  audioBlob?: Blob // Originalaufnahme (verlässliche Quelle, v.a. auf iOS)
  audioMime?: string
  durationMs?: number
  transcript: string // Sprach-zu-Text (auf iOS ggf. nachträglich ergänzt)
  notes?: string // nachträgliche Ergänzungen
  mood?: Mood
  sleepQuality?: SleepQuality
  isLucid: boolean
  tags: Tag[] // automatisch (M4) + manuell
  status: EntryStatus
}

// UI-Metadaten für die Stimmungsauswahl.
export const MOODS: { value: Mood; label: string; emoji: string }[] = [
  { value: 'ruhig', label: 'Ruhig', emoji: '😌' },
  { value: 'freudig', label: 'Freudig', emoji: '😊' },
  { value: 'aengstlich', label: 'Ängstlich', emoji: '😨' },
  { value: 'traurig', label: 'Traurig', emoji: '😢' },
  { value: 'verwirrt', label: 'Verwirrt', emoji: '😵‍💫' },
  { value: 'neutral', label: 'Neutral', emoji: '😐' },
]

export function moodMeta(mood?: Mood) {
  return MOODS.find((m) => m.value === mood)
}
