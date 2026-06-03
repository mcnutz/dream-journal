import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { formatDate, formatTime, formatDuration } from '../lib/format'
import { moodMeta } from '../types'
import { MoonIcon, PlayIcon } from './Icons'

interface RecentListProps {
  onOpenEntry: (id: string) => void
  /** Eintrag, der gerade aufgenommen wird – wird in der Liste ausgeblendet. */
  hideId?: string | null
}

/**
 * Chronologische Liste aller Einträge (neueste zuerst).
 * Dient in M1 vor allem als Nachweis, dass alles dauerhaft lokal gespeichert ist
 * und einen Neustart übersteht. Volltextsuche, Filter und Kalender folgen in M3.
 */
export function RecentList({ onOpenEntry, hideId }: RecentListProps) {
  const entries = useLiveQuery(
    () => db.dreams.orderBy('createdAt').reverse().toArray(),
    [],
  )

  if (entries === undefined) {
    return <div className="px-6 py-8 text-center text-slate-500">Lade …</div>
  }

  const visible = entries.filter((e) => e.id !== hideId)

  if (visible.length === 0) {
    return (
      <div className="px-6 py-10 text-center">
        <p className="text-slate-400">Noch keine Träume festgehalten.</p>
        <p className="mt-1 text-sm text-slate-600">
          Tippe oben auf den Button und erzähl, was du geträumt hast.
        </p>
      </div>
    )
  }

  return (
    <section className="px-4 pb-24">
      <h2 className="px-2 pb-2 pt-1 text-sm font-medium text-slate-400">
        Zuletzt · {visible.length} {visible.length === 1 ? 'Eintrag' : 'Einträge'}
      </h2>
      <ul className="flex flex-col gap-2">
        {visible.map((entry) => {
          const mood = moodMeta(entry.mood)
          const snippet = entry.transcript.trim()
          const isDraft = entry.status === 'recording'
          return (
            <li key={entry.id}>
              <button
                type="button"
                onClick={() => onOpenEntry(entry.id)}
                className="flex w-full items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-4 text-left transition-colors active:bg-white/[0.06]"
              >
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-violet-200">
                  {entry.audioBlob ? <PlayIcon size={18} /> : <MoonIcon size={18} />}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <span className="font-medium text-slate-300">{formatDate(entry.createdAt)}</span>
                    <span>{formatTime(entry.createdAt)}</span>
                    {entry.durationMs ? (
                      <span className="text-slate-500">· {formatDuration(entry.durationMs)}</span>
                    ) : null}
                  </div>
                  <p className="mt-1 line-clamp-2 text-slate-100">
                    {snippet || (
                      <span className="text-slate-500">
                        {entry.audioBlob ? 'Nur Audio – Transkript ergänzen' : 'Leerer Eintrag'}
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  {entry.isLucid && (
                    <span className="flex items-center gap-1 rounded-full bg-indigo-500/15 px-2 py-0.5 text-xs text-indigo-200">
                      <MoonIcon size={12} /> Klar
                    </span>
                  )}
                  {mood && <span className="text-lg leading-none">{mood.emoji}</span>}
                  {isDraft && (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-200">
                      Entwurf
                    </span>
                  )}
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
