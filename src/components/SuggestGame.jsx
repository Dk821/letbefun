import { useRef, useState } from 'react'
import { ExternalLink, MessageSquarePlus, X } from 'lucide-react'
import { Loader } from './ui.jsx'

const FORM_URL = 'https://forms.gle/27cRQdS9e6JRxDii7'
// Google only allows framing the long URL, not the forms.gle short link.
const EMBED_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdFlBqmWuYashtQVMGoFFmhfWlcDNbtKYg837ipBLHkuoEEKw/viewform?embedded=true'

export default function SuggestGame() {
  const ref = useRef(null)
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const show = () => {
    setOpen(true)
    ref.current.showModal()
    document.body.style.overflow = 'hidden'
  }
  // Runs for the close button, the backdrop and the Escape key.
  const onClose = () => {
    setOpen(false)
    setLoaded(false)
    document.body.style.overflow = ''
  }

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        className="inline-flex items-center gap-2 rounded-full bg-[#7c4dff] px-6 py-3 text-sm font-bold text-white shadow-[0_0_24px_-6px_var(--violet)] transition hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_0_32px_-4px_var(--violet)] motion-reduce:hover:translate-y-0"
      >
        <MessageSquarePlus size={16} aria-hidden /> Missing Your Favorite Game?
      </button>
      <dialog
        ref={ref}
        onClose={onClose}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        aria-labelledby="suggest-game-title"
        className="m-auto h-[85dvh] max-h-[85dvh] w-[min(40rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-card p-0 text-ink shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h2 id="suggest-game-title" className="text-left font-display text-lg font-black">Missing Your Favorite Game?</h2>
            <button
              type="button"
              onClick={() => ref.current.close()}
              aria-label="Close"
              className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-soft"
            >
              <X size={18} />
            </button>
          </div>
          {/* Mounted only while open, so Google isn't contacted on every page view. */}
          <div className="relative min-h-0 flex-1">
            {open && (
              <>
                <iframe src={EMBED_URL} title="Suggest a game form" onLoad={() => setLoaded(true)} className="size-full bg-white" />
                {!loaded && <Loader label="Loading the form…" className="absolute inset-0 bg-card px-4" />}
              </>
            )}
          </div>
          <a
            href={FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 border-t border-line px-4 py-3 text-xs text-muted hover:text-ink"
          >
            Open the form in a new tab <ExternalLink size={13} aria-hidden />
          </a>
        </div>
      </dialog>
    </>
  )
}
