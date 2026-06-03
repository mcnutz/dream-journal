import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { formatDateTime, formatDuration } from '../lib/format'
import { MOODS, type Mood } from '../types'
import { useDebouncedCallback } from '../hooks/useDebouncedCallback'
import { AudioPlayer } from './AudioPlayer'
import { CloseIcon, MoonIcon, TrashIcon } from './Icons'

interface EntryEditorProps {
  id: string
  onClose: () => void
}

/**
 * Detail-/Bearbeiten-Ansicht eines Eintrags (Overlay).
 * Transkript & Notizen werden mit Auto-Save gesichert; Stimmung und Klartraum
 * sofort. Löschen erfolgt nur nach Rückfrage (verzeihende UX).
 *
 * Volle Metadaten (Schlafqualität, Schlafens-/Aufwachzeit) und Verschlagwortung
 * folgen in M2/M4 – hier bewusst auf das Nötigste reduziert.
 */
export function EntryEditor({ id, onClose }: EntryEditorProps) {
  const entry = useLiveQuery(() => db.dreams.get(id), [id])

  const [transcript, setTranscript] = useState('')
  const [notes, setNotes] = useState('')
  const seededId = useRef<string | null>(null)

  // Lokale Felder einmalig pro Eintrag aus der DB übernehmen.
  useEffect(() => {
    if (entry && seededId.current !== entry.id) {
      setTranscript(entry.transcript ?? '')
      setNotes(entry.notes ?? '')
      seededId.current = entry.id
    }
  }, [entry])

  const saveTranscript = useDebouncedCallback((value: string) => {
    void db.dreams.update(id, { transcript: value })
  }, 500)

  const saveNotes = useDebouncedCallback((value: string) => {
    void db.dreams.update(id, { notes: value })
  }, 500)

  function toggleLucid() {
    if (!entry) return
    void db.dreams.update(id, { isLucid: !entry.isLucid })
  }

  function setMood(mood: Mood) {
    if (!entry) return
    // Erneutes Tippen auf dieselbe Stimmung hebt die Auswahl auf.
    void db.dreams.update(id, { mood: entry.mood === mood ? undefined : mood })
  }

  function handleDelete() {
    const ok = window.confirm('Diesen Traum endgültig löschen? Das kann nicht rückgängig gemacht werden.')
    if (!ok) return
    void db.dreams.delete(id).then(onClose)
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#0b0b12]">
      {/* Kopfzeile */}
      <header className="flex items-center justify-between gap-3 border-b border-white/5 px-4 py-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Schließen"
          className="flex h-10 w-10 items-center justify-center rounded-full text-slate-300 active:bg-white/10"
        >
          <CloseIcon size={22} />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-sm text-slate-400">
            {entry ? formatDateTime(entry.createdAt) : '…'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleDelete}
          aria-label="Eintrag löschen"
          className="flex h-10 w-10 items-center justify-center rounded-full text-rose-300 active:bg-rose-500/15"
        >
          <TrashIcon size={20} />
        </button>
      </header>

      {/* Inhalt */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto flex max-w-md flex-col gap-5">
          {/* Audio */}
          {entry?.audioBlob && (
            <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-3">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                <span>Originalaufnahme</span>
                {entry.durationMs ? <span>{formatDuration(entry.durationMs)}</span> : null}
              </div>
              <AudioPlayer blob={entry.audioBlob} />
            </div>
          )}

          {/* Transkript */}
          <div>
            <label htmlFor="transcript" className="mb-1.5 block text-sm font-medium text-slate-300">
              Transkript
            </label>
            <textarea
              id="transcript"
              value={transcript}
              onChange={(e) => {
                setTranscript(e.target.value)
                saveTranscript(e.target.value)
              }}
              rows={8}
              placeholder="Was hast du geträumt? (am iPhone: Mikrofon-Taste der Tastatur zum Diktieren)"
              className="w-full resize-y rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-[17px] leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-violet-400/50 focus:outline-none"
            />
          </div>

          {/* Stimmung */}
          <div>
            <span className="mb-2 block text-sm font-medium text-slate-300">Stimmung beim Aufwachen</span>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => {
                const active = entry?.mood === m.value
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setMood(m.value)}
                    className={[
                      'flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition-colors active:scale-95',
                      active
                        ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                        : 'border-white/10 bg-white/[0.03] text-slate-300',
                    ].join(' ')}
                  >
                    <span className="text-base leading-none">{m.emoji}</span>
                    {m.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Klartraum */}
          <button
            type="button"
            onClick={toggleLucid}
            className={[
              'flex items-center justify-between rounded-2xl border px-4 py-3.5 transition-colors',
              entry?.isLucid
                ? 'border-indigo-400/50 bg-indigo-500/15 text-indigo-100'
                : 'border-white/10 bg-white/[0.03] text-slate-300',
            ].join(' ')}
          >
            <span className="flex items-center gap-2">
              <MoonIcon size={18} />
              Klartraum
            </span>
            {/* Schalter */}
            <span
              className={[
                'relative h-7 w-12 rounded-full transition-colors',
                entry?.isLucid ? 'bg-indigo-500' : 'bg-white/15',
              ].join(' ')}
            >
              <span
                className={[
                  'absolute top-0.5 h-6 w-6 rounded-full bg-white transition-transform',
                  entry?.isLucid ? 'translate-x-5' : 'translate-x-0.5',
                ].join(' ')}
              />
            </span>
          </button>

          {/* Notizen */}
          <div>
            <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-slate-300">
              Notizen
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value)
                saveNotes(e.target.value)
              }}
              rows={3}
              placeholder="Gedanken, Deutungen, Auffälligkeiten …"
              className="w-full resize-y rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-[15px] leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-violet-400/50 focus:outline-none"
            />
          </div>

          <p className="pb-6 text-center text-xs text-slate-600">
            Änderungen werden automatisch gespeichert · alles bleibt lokal
          </p>
        </div>
      </div>
    </div>
  )
}
