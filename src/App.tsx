import { useState } from 'react'
import { CaptureScreen } from './components/CaptureScreen'
import { RecentList } from './components/RecentList'
import { EntryEditor } from './components/EntryEditor'

export default function App() {
  // Id des geöffneten Eintrags (Detail-/Bearbeiten-Overlay) oder null.
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <div className="mx-auto min-h-full max-w-xl">
      {/* Erfassen-Modus (morgens, minimal) */}
      <CaptureScreen onOpenEntry={setOpenId} />

      <div className="mt-2 border-t border-white/5" />

      {/* Durchsehen (tagsüber) – in M1 noch schlank */}
      <RecentList onOpenEntry={setOpenId} />

      {/* Detail-/Bearbeiten-Overlay */}
      {openId && <EntryEditor id={openId} onClose={() => setOpenId(null)} />}
    </div>
  )
}
