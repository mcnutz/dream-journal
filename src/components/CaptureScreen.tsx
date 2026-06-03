import { useRecorder } from '../hooks/useRecorder'
import { isLiveTranscriptionAvailable, isProbablyIOS } from '../lib/speech'
import { formatDuration } from '../lib/format'
import { RecordButton } from './RecordButton'

interface CaptureScreenProps {
  /** Wird nach dem Stoppen mit der Id des gespeicherten Eintrags aufgerufen. */
  onOpenEntry: (id: string) => void
}

/**
 * Der Erfassen-Modus: morgens, minimal, ein Tipp bis zur laufenden Aufnahme.
 */
export function CaptureScreen({ onOpenEntry }: CaptureScreenProps) {
  const rec = useRecorder()
  const recording = rec.state === 'recording'
  const busy = rec.state === 'requesting' || rec.state === 'saving'
  const liveSupported = isLiveTranscriptionAvailable()

  async function handleStop() {
    const id = await rec.stop()
    if (id) onOpenEntry(id)
  }

  function handlePrimary() {
    if (recording) {
      void handleStop()
    } else {
      void rec.start()
    }
  }

  return (
    <section className="flex flex-col items-center px-6 pt-8 pb-6">
      <div className="flex items-center gap-2 text-violet-300/80">
        <span className="text-sm font-medium tracking-wide">Traumtagebuch</span>
      </div>

      {/* Status-/Timer-Zeile über dem Button */}
      <div className="mt-6 h-8 text-center">
        {recording ? (
          <div className="flex items-center justify-center gap-2 text-rose-300">
            <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500" />
            <span className="font-mono text-xl tabular-nums">{formatDuration(rec.elapsedMs)}</span>
          </div>
        ) : rec.state === 'saving' ? (
          <span className="text-slate-400">Speichere …</span>
        ) : (
          <span className="text-slate-400">{recording ? '' : 'Bereit, wenn du es bist'}</span>
        )}
      </div>

      <div className="mt-4">
        <RecordButton recording={recording} busy={busy} onClick={handlePrimary} />
      </div>

      {/* Handlungsanweisung */}
      <p className="mt-6 text-center text-lg text-slate-200">
        {recording ? 'Erzähl deinen Traum …' : 'Tippen und drauflosreden'}
      </p>

      {/* Live-Transkript bzw. Audio-first-Hinweis */}
      <div className="mt-5 w-full max-w-md">
        {recording && (
          <div className="min-h-24 rounded-2xl border border-white/5 bg-white/[0.03] p-4">
            {rec.liveActive ? (
              <p className="whitespace-pre-wrap text-slate-100">
                {rec.liveTranscript || (
                  <span className="text-slate-500">Höre zu … sprich einfach weiter.</span>
                )}
              </p>
            ) : (
              <p className="text-sm leading-relaxed text-slate-400">
                🎙️ Audio wird aufgenommen. Das Transkript ergänzt du nach dem Stoppen –
                {isProbablyIOS()
                  ? ' am iPhone bequem über die Mikrofon-Taste deiner Tastatur.'
                  : ' Live-Transkription ist in diesem Browser nicht verfügbar.'}
              </p>
            )}
          </div>
        )}

        {!recording && rec.state !== 'error' && (
          <p className="text-center text-sm text-slate-500">
            Alles bleibt lokal auf deinem Gerät.
            {!liveSupported && ' Aufnahme als Audio, Transkript später.'}
          </p>
        )}
      </div>

      {/* Fehleranzeige */}
      {rec.state === 'error' && rec.error && (
        <div className="mt-5 w-full max-w-md rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-center">
          <p className="text-sm text-rose-200">{rec.error}</p>
          <button
            type="button"
            onClick={rec.clearError}
            className="mt-3 rounded-full bg-rose-500/20 px-4 py-2 text-sm font-medium text-rose-100 active:scale-95"
          >
            Erneut versuchen
          </button>
        </div>
      )}
    </section>
  )
}
