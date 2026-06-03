// Web Speech API (Live-Transkription) – Erkennung der Verfügbarkeit.
//
// Wichtig: Auf iOS/Safari ist die Live-Transkription unzuverlässig und bricht
// regelmäßig ab. Da die Audioaufnahme dort die verlässliche Quelle ist und die
// gleichzeitige Nutzung das Mikrofon stören kann, ist die Live-Transkription
// auf iOS standardmäßig deaktiviert (siehe ENABLE_SPEECH_ON_IOS).

export function getSpeechRecognitionCtor(): { new (): SpeechRecognition } | null {
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null
}

export function isProbablyIOS(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  const isClassicIOS = /iPad|iPhone|iPod/.test(ua)
  // iPadOS tarnt sich seit einigen Versionen als "MacIntel" mit Touch-Punkten.
  const isIPadOS = navigator.platform === 'MacIntel' && (navigator.maxTouchPoints ?? 0) > 1
  return isClassicIOS || isIPadOS
}

// Auf iOS bewusst aus – Audio-first. Auf einen Schlag aktivierbar, falls gewünscht.
export const ENABLE_SPEECH_ON_IOS = false

export function isLiveTranscriptionAvailable(): boolean {
  if (getSpeechRecognitionCtor() === null) return false
  if (isProbablyIOS() && !ENABLE_SPEECH_ON_IOS) return false
  return true
}
