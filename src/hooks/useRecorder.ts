import { useCallback, useEffect, useRef, useState } from 'react'
import { db, newId } from '../db/db'
import { isMediaRecorderSupported, pickAudioMimeType } from '../lib/audio'
import { getSpeechRecognitionCtor, isLiveTranscriptionAvailable } from '../lib/speech'
import type { DreamEntry } from '../types'

export type RecorderState = 'idle' | 'requesting' | 'recording' | 'saving' | 'error'

export interface UseRecorder {
  state: RecorderState
  error: string | null
  /** Aktueller Transkript-Text (final + vorläufig) zur Live-Anzeige. */
  liveTranscript: string
  /** Läuft die Live-Transkription tatsächlich? (Auf iOS i. d. R. false.) */
  liveActive: boolean
  elapsedMs: number
  /** Id des zuletzt angelegten/gespeicherten Eintrags. */
  currentId: string | null
  start: () => Promise<void>
  stop: () => Promise<string | null>
  clearError: () => void
}

/**
 * Kapselt die komplette Erfassung:
 *  - Audioaufnahme via MediaRecorder (verlässliche Basis, läuft auch auf iOS)
 *  - optionale Live-Transkription via Web Speech API (Bonus, v. a. Desktop)
 *  - Auto-Save in IndexedDB: Entwurf wird sofort angelegt, Transkript laufend
 *    fortgeschrieben, Audio beim Stoppen gesichert. Nichts geht bei Schließen verloren.
 */
export function useRecorder(): UseRecorder {
  const [state, setState] = useState<RecorderState>('idle')
  const [error, setError] = useState<string | null>(null)
  const [liveTranscript, setLiveTranscript] = useState('')
  const [liveActive, setLiveActive] = useState(false)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [currentId, setCurrentId] = useState<string | null>(null)

  const streamRef = useRef<MediaStream | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const finalTranscriptRef = useRef('')
  const idRef = useRef<string | null>(null)
  const startTsRef = useRef(0)
  const timerRef = useRef<number | null>(null)
  const saveTimerRef = useRef<number | null>(null)
  // Verhindert das Auto-Neustarten der Erkennung, nachdem der Nutzer gestoppt hat.
  const wantStopRef = useRef(false)

  const persistTranscript = useCallback((immediate = false) => {
    const id = idRef.current
    if (!id) return
    const write = () => {
      void db.dreams.update(id, { transcript: finalTranscriptRef.current.trim() })
    }
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current)
      saveTimerRef.current = null
    }
    if (immediate) {
      write()
    } else {
      saveTimerRef.current = window.setTimeout(write, 500)
    }
  }, [])

  const startRecognition = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor()
    if (!Ctor || !isLiveTranscriptionAvailable()) {
      setLiveActive(false)
      return
    }
    try {
      const rec = new Ctor()
      rec.lang = 'de-DE'
      rec.continuous = true
      rec.interimResults = true
      rec.maxAlternatives = 1

      rec.onresult = (ev) => {
        let interim = ''
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const result = ev.results[i]
          const text = result[0]?.transcript ?? ''
          if (result.isFinal) {
            finalTranscriptRef.current = `${finalTranscriptRef.current} ${text}`.trim()
          } else {
            interim += text
          }
        }
        setLiveTranscript(`${finalTranscriptRef.current} ${interim}`.trim())
        persistTranscript()
      }

      rec.onerror = (ev) => {
        // 'no-speech' / 'aborted' sind unkritisch – die Audioaufnahme läuft weiter.
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setLiveActive(false)
        }
      }

      rec.onend = () => {
        // Web Speech beendet sich nach Sprechpausen selbst – neu starten,
        // solange die Aufnahme noch läuft.
        if (!wantStopRef.current) {
          try {
            rec.start()
          } catch {
            // bereits gestartet o. Ä. – ignorieren
          }
        } else {
          setLiveActive(false)
        }
      }

      rec.start()
      recognitionRef.current = rec
      setLiveActive(true)
    } catch {
      setLiveActive(false)
    }
  }, [persistTranscript])

  const cleanupStreams = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    wantStopRef.current = true
    try {
      recognitionRef.current?.stop()
    } catch {
      /* noop */
    }
    recognitionRef.current = null
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
  }, [])

  const start = useCallback(async () => {
    if (state === 'recording' || state === 'requesting' || state === 'saving') return

    setError(null)
    setLiveTranscript('')
    finalTranscriptRef.current = ''
    wantStopRef.current = false
    setElapsedMs(0)
    setState('requesting')

    if (!isMediaRecorderSupported() || !navigator.mediaDevices?.getUserMedia) {
      setError('Audioaufnahme wird von diesem Browser nicht unterstützt.')
      setState('error')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      // Entwurf SOFORT anlegen, damit selbst bei App-Schließen nichts verloren geht.
      const id = newId()
      idRef.current = id
      startTsRef.current = Date.now()
      const draft: DreamEntry = {
        id,
        createdAt: startTsRef.current,
        transcript: '',
        isLucid: false,
        tags: [],
        status: 'recording',
      }
      await db.dreams.add(draft)
      setCurrentId(id)

      // Audioaufnahme starten – die verlässliche Quelle.
      const mimeType = pickAudioMimeType()
      chunksRef.current = []
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream)
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.start()
      recorderRef.current = recorder

      // Live-Transkription als Bonus (auf iOS bewusst inaktiv).
      startRecognition()

      timerRef.current = window.setInterval(() => {
        setElapsedMs(Date.now() - startTsRef.current)
      }, 200)

      setState('recording')
    } catch (e: unknown) {
      const name = (e as { name?: string })?.name
      let msg = 'Aufnahme konnte nicht gestartet werden.'
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        msg = 'Mikrofon-Zugriff wurde abgelehnt. Bitte erlaube ihn in den Einstellungen.'
      } else if (name === 'NotFoundError') {
        msg = 'Kein Mikrofon gefunden.'
      }
      setError(msg)
      setState('error')
      cleanupStreams()
    }
  }, [state, startRecognition, cleanupStreams])

  const stop = useCallback(async (): Promise<string | null> => {
    const recorder = recorderRef.current
    const id = idRef.current
    if (!recorder || !id) {
      setState('idle')
      return id
    }
    setState('saving')
    wantStopRef.current = true

    const durationMs = Date.now() - startTsRef.current
    const mimeType = recorder.mimeType || pickAudioMimeType() || 'audio/webm'

    await new Promise<void>((resolve) => {
      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: mimeType })
        try {
          await db.dreams.update(id, {
            audioBlob: blob,
            audioMime: blob.type || mimeType,
            durationMs,
            transcript: finalTranscriptRef.current.trim(),
            status: 'saved',
          })
        } finally {
          resolve()
        }
      }
      try {
        recorder.stop()
      } catch {
        resolve()
      }
    })

    cleanupStreams()
    recorderRef.current = null
    setLiveActive(false)
    setState('idle')
    return id
  }, [cleanupStreams])

  // Aufräumen, falls die Komponente während der Aufnahme verschwindet.
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      wantStopRef.current = true
      try {
        recognitionRef.current?.stop()
      } catch {
        /* noop */
      }
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  const clearError = useCallback(() => {
    setError(null)
    setState('idle')
  }, [])

  return {
    state,
    error,
    liveTranscript,
    liveActive,
    elapsedMs,
    currentId,
    start,
    stop,
    clearError,
  }
}
