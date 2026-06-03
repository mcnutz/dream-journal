import { MicIcon, StopIcon } from './Icons'

interface RecordButtonProps {
  recording: boolean
  busy?: boolean
  onClick: () => void
}

/**
 * Großes, mittig platziertes Ziel – mit einer Hand im Dunkeln bedienbar.
 * Idle: ruhiges Violett mit Mikrofon. Aufnahme: warmes Rot, Stop-Symbol, Pulsieren.
 */
export function RecordButton({ recording, busy = false, onClick }: RecordButtonProps) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: 240, height: 240 }}>
      {recording && (
        <>
          <span className="pulse-ring absolute inset-0 rounded-full bg-rose-500/30" />
          <span
            className="pulse-ring absolute inset-0 rounded-full bg-rose-500/20"
            style={{ animationDelay: '1.1s' }}
          />
        </>
      )}
      <button
        type="button"
        onClick={onClick}
        disabled={busy}
        aria-label={recording ? 'Aufnahme beenden und speichern' : 'Aufnahme starten'}
        aria-pressed={recording}
        className={[
          'relative z-10 flex items-center justify-center rounded-full',
          'transition-transform duration-150 active:scale-95',
          'shadow-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-violet-400/60',
          'disabled:opacity-70',
          recording
            ? 'bg-gradient-to-b from-rose-500 to-rose-600 text-white'
            : 'bg-gradient-to-b from-violet-500 to-indigo-600 text-white',
        ].join(' ')}
        style={{ width: 200, height: 200 }}
      >
        {recording ? <StopIcon size={72} /> : <MicIcon size={84} strokeWidth={1.75} />}
      </button>
    </div>
  )
}
