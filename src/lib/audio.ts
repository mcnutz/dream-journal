// Auswahl eines vom Browser unterstützten Aufnahmeformats.
// Reihenfolge ist bewusst gewählt:
//   - Chrome/Firefox/Android liefern bevorzugt webm/opus (klein & gut)
//   - Safari/iOS unterstützt kein webm und fällt auf mp4 (AAC) zurück.
const CANDIDATE_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
]

export function isMediaRecorderSupported(): boolean {
  return typeof MediaRecorder !== 'undefined'
}

export function pickAudioMimeType(): string | undefined {
  if (!isMediaRecorderSupported() || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined
  }
  for (const type of CANDIDATE_MIME_TYPES) {
    try {
      if (MediaRecorder.isTypeSupported(type)) return type
    } catch {
      // einzelne Browser werfen statt false – einfach weiterprobieren
    }
  }
  return undefined // Browser wählt seinen Standard
}

export function audioFileExtension(mime?: string): string {
  if (!mime) return 'webm'
  if (mime.includes('mp4')) return 'm4a'
  if (mime.includes('mpeg')) return 'mp3'
  if (mime.includes('ogg')) return 'ogg'
  return 'webm'
}
