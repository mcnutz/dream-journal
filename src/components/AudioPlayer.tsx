import { useEffect, useState } from 'react'

interface AudioPlayerProps {
  blob: Blob
}

/**
 * Schlanke Wiedergabe der Originalaufnahme. Nutzt die nativen Audio-Controls
 * (zuverlässig & barrierearm) und erzeugt die Object-URL nur bei Bedarf.
 */
export function AudioPlayer({ blob }: AudioPlayerProps) {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [blob])

  if (!url) return null

  return (
    <audio
      src={url}
      controls
      preload="metadata"
      className="w-full"
      style={{ colorScheme: 'dark' }}
    />
  )
}
