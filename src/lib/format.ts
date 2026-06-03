// Formatierung in deutscher Lokalisierung.

const dateFmt = new Intl.DateTimeFormat('de-DE', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
})

const dateLongFmt = new Intl.DateTimeFormat('de-DE', {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

const timeFmt = new Intl.DateTimeFormat('de-DE', {
  hour: '2-digit',
  minute: '2-digit',
})

export function formatDate(ts: number): string {
  return dateFmt.format(ts)
}

export function formatDateLong(ts: number): string {
  return dateLongFmt.format(ts)
}

export function formatTime(ts: number): string {
  return timeFmt.format(ts)
}

export function formatDateTime(ts: number): string {
  return `${dateLongFmt.format(ts)} · ${timeFmt.format(ts)} Uhr`
}

/** mm:ss aus einer Dauer in Millisekunden. */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

/** Tagesschlüssel (lokale Zeit) für Gruppierung/Heatmap, z. B. "2026-06-03". */
export function dayKey(ts: number): string {
  const d = new Date(ts)
  const y = d.getFullYear()
  const m = (d.getMonth() + 1).toString().padStart(2, '0')
  const day = d.getDate().toString().padStart(2, '0')
  return `${y}-${m}-${day}`
}
