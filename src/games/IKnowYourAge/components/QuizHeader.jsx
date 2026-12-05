import { ChevronLeft, CircleQuestionMark, Globe, Volume2, VolumeX } from 'lucide-react'

export default function QuizHeader({ onExit, sound, onSound, panel, onPanel }) {
  return (
    <header className="ik-header">
      <button type="button" className="ik-back" onClick={onExit}>
        <ChevronLeft size={14} strokeWidth={3} aria-hidden /> Modes
      </button>
      <h2 id="ik-title" className="ik-title"><span className="ik-mark">I know your age</span></h2>
      <div className="ik-tools">
        <button type="button" className="ik-icon-btn" aria-label="Help" aria-haspopup="dialog" aria-expanded={panel === 'help'} onClick={() => onPanel('help')}>
          <CircleQuestionMark size={17} strokeWidth={2.4} aria-hidden />
        </button>
        <button type="button" className="ik-icon-btn" aria-label="Language" aria-haspopup="dialog" aria-expanded={panel === 'language'} onClick={() => onPanel('language')}>
          <Globe size={17} strokeWidth={2.4} aria-hidden />
        </button>
        <button type="button" className="ik-icon-btn" aria-label="Sound" aria-pressed={sound} onClick={onSound}>
          {sound ? <Volume2 size={17} strokeWidth={2.4} aria-hidden /> : <VolumeX size={17} strokeWidth={2.4} aria-hidden />}
        </button>
      </div>
    </header>
  )
}
