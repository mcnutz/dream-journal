# Traumtagebuch 🌙

Ein ruhiges, **voice-first** Werkzeug, um Träume direkt nach dem Aufwachen festzuhalten,
zu dokumentieren und über die Zeit auszuwerten. Aufwachen → eine Taste → drauflosreden → fertig.

**Lokal-first & privat:** Alle Daten liegen ausschließlich auf deinem Gerät (IndexedDB).
Ohne deine ausdrückliche Aktion verlässt nichts das Gerät. Keine Tracker, keine Analytics.

---

## 🌐 Live (GitHub Pages)

Dauerhaft erreichbar, installierbar, offline-fähig:
**<https://mcnutz.github.io/dream-journal/>**

Auf dem iPhone in **Safari** öffnen → **Teilen → „Zum Home-Bildschirm"**. Danach läuft sie
im Vollbild wie eine echte App; das Mikrofon funktioniert, weil Pages über HTTPS ausliefert.
Jeder Push auf `main` baut & deployed automatisch (`.github/workflows/deploy.yml`).

> Veröffentlicht wird nur die App – **deine Träume bleiben lokal auf dem iPhone** (IndexedDB)
> und landen nie im Repo oder auf einem Server.

---

## Schnellstart

```bash
npm install
npm run dev
```

Dann die angezeigte URL öffnen (i. d. R. <http://localhost:5173>). Mikrofon-Zugriff
erlauben, großen Button tippen, losreden, nochmal tippen zum Speichern.

Weitere Befehle:

```bash
npm run build      # Produktions-Build (echte, installierbare PWA inkl. Service Worker)
npm run preview    # Production-Build lokal testen
npm run typecheck  # TypeScript prüfen
```

---

## Auf dem iPhone testen (wichtig)

Der Mikrofon-Zugriff (`getUserMedia`) funktioniert nur in einem **sicheren Kontext**:
`localhost` **oder** HTTPS. Rufst du den Dev-Server über die LAN-IP des Macs auf
(`http://192.168.x.x:5173`), blockiert iOS das Mikrofon.

**Empfohlen** für den Test auf dem echten iPhone – ein HTTPS-Tunnel auf den laufenden Dev-Server:

```bash
# in einem zweiten Terminal, während `npm run dev` läuft
npx cloudflared tunnel --url http://localhost:5173
# alternativ: npx localtunnel --port 5173   oder   ngrok http 5173
```

Den ausgegebenen `https://…`-Link am iPhone in Safari öffnen. Über **Teilen → Zum
Home-Bildschirm** lässt sich die App als PWA installieren (Vollbild, dunkle Statusleiste).

> Hinweis: Live-Transkription ist auf iOS/Safari unzuverlässig und daher dort **bewusst
> deaktiviert** (Audio-first). Das Transkript ergänzt/korrigierst du nach dem Stoppen –
> am bequemsten über die **Mikrofon-Taste der iOS-Tastatur** (System-Diktat). Auf dem
> Desktop (Chrome/Safari) läuft die Live-Transkription direkt mit.

---

## Architektur (Kurzüberblick)

- **PWA** mit React 19 + TypeScript + Vite, Tailwind CSS v4, `vite-plugin-pwa`.
- **Spracheingabe:** `MediaRecorder` (Audio = verlässliche Quelle) + Web Speech API
  (Live-Transkript, Progressive Enhancement). Siehe `src/lib/audio.ts`, `src/lib/speech.ts`.
- **Datenhaltung:** IndexedDB via Dexie (`src/db/db.ts`), reaktive Listen via
  `dexie-react-hooks` (`useLiveQuery`).
- **Auto-Save:** Beim Aufnahmestart wird sofort ein Entwurf angelegt; das Transkript wird
  laufend, das Audio beim Stoppen gespeichert. Kein Datenverlust beim Schließen.

```
src/
  db/db.ts                 IndexedDB-Schema (Dexie) + Id-Generator
  lib/audio.ts             MediaRecorder-Format-Auswahl
  lib/speech.ts            Web-Speech-Verfügbarkeit (iOS-Gate)
  lib/format.ts            de-DE-Formatierung
  hooks/useRecorder.ts     Aufnahme + Live-Transkript + Auto-Save (Kern)
  hooks/useDebouncedCallback.ts
  components/
    CaptureScreen.tsx      Erfassen-Modus (Hero)
    RecordButton.tsx       großer Aufnahme-/Stop-Button
    RecentList.tsx         chronologische Liste (Persistenz-Nachweis)
    EntryEditor.tsx        Detail/Bearbeiten (Transkript, Notizen, Stimmung, Klartraum)
    AudioPlayer.tsx        Wiedergabe der Originalaufnahme
    Icons.tsx              Inline-SVG-Icons
  types.ts                 DreamEntry, Tag, Mood …
```

---

## Meilensteine

- [x] **M1 – Erfassen:** Aufnahme-Button, (Live-)Transkription, Audio + Transkript lokal,
      Auto-Save, Bearbeiten, minimale Liste. ← *aktueller Stand*
- [ ] **M2 – Dokumentieren:** vollständige Metadaten (Schlafqualität, Schlafens-/Aufwachzeit),
      reichere Detailansicht.
- [ ] **M3 – Auswerten:** Volltextsuche, Filter, Kalender-/Heatmap-Ansicht.
- [ ] **M4 – Analysieren:** Auto-Verschlagwortung, Muster & Visualisierungen (Wortwolke,
      Stimmungs-Zeitreihe).
- [ ] **M5 – Ausbau:** optionale KI-Tiefenanalyse (Anthropic API, nur auf Knopfdruck,
      mit Einwilligung), Export (Markdown/JSON/PDF), Reminder.

---

## Datenschutz

Standardmäßig bleibt alles lokal. Eine spätere KI-Tiefenanalyse (M5) wird ausschließlich
auf ausdrückliche Aktion ausgeführt und zeigt vorher transparent, welche Daten gesendet
würden. Sie ist als **nicht-klinische, spekulative Reflexionshilfe** zu verstehen – keine
psychologische Diagnose.
