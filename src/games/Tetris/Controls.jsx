// On-screen buttons for touch play.
import { useRef, useState } from 'react'
import { ArrowDown, ArrowDownToLine, ArrowLeft, ArrowRight, Pause, Repeat2, RotateCcw, RotateCw } from 'lucide-react'

/**
 * Acts the moment it is touched (not on release) and reports when the finger lifts.
 * Each button tracks its own pointer, so two thumbs can press two buttons at once.
 */
function PadButton({ label, caption, icon: Icon, onPress, onRelease, tone = '', disabled = false }) {
  const [down, setDown] = useState(false)
  const pointer = useRef(null)
  const release = (e) => {
    if (pointer.current !== e.pointerId) return
    pointer.current = null
    setDown(false)
    onRelease?.()
  }
  return (
    <button
      type="button"
      className={`tetris-pad ${tone}`}
      data-down={down || undefined}
      aria-label={label}
      aria-disabled={disabled || undefined}
      onPointerDown={(e) => {
        if (e.button > 0) return
        e.preventDefault() // keeps keyboard focus on the game
        pointer.current = e.pointerId
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          /* the pointer is already gone */
        }
        setDown(true)
        onPress()
        navigator.vibrate?.(8)
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onClick={(e) => {
        // Keyboard and screen-reader activation (no pointer involved).
        if (e.detail !== 0) return
        onPress()
        onRelease?.()
      }}
    >
      <Icon aria-hidden />
      <span>{caption}</span>
    </button>
  )
}

/** Not a component: returns the button groups for the current arrangement, to be placed around the board. */
export default function buildControls({ engine, onPause, layout, canHold }) {
  const side = layout.mode === 'landscape'
  const style = { '--pad': `${layout.button}px` }
  const hold = <PadButton key="hold" label="Hold piece" caption="Hold" icon={Repeat2} tone="tetris-pad-alt" disabled={!canHold} onPress={() => engine.holdPiece()} />
  const pause = <PadButton key="pause" label="Pause" caption="Pause" icon={Pause} tone="tetris-pad-alt" onPress={onPause} />
  const ccw = <PadButton key="ccw" label="Rotate counterclockwise" caption="Turn L" icon={RotateCcw} tone="tetris-pad-turn" onPress={() => engine.rotate(-1)} />
  const cw = <PadButton key="cw" label="Rotate clockwise" caption="Rotate" icon={RotateCw} tone="tetris-pad-turn" onPress={() => engine.rotate(1)} />
  const left = <PadButton key="left" label="Move left" caption="Left" icon={ArrowLeft} onPress={() => engine.press(-1)} onRelease={() => engine.release(-1)} />
  const right = <PadButton key="right" label="Move right" caption="Right" icon={ArrowRight} onPress={() => engine.press(1)} onRelease={() => engine.release(1)} />
  const soft = <PadButton key="soft" label="Soft drop" caption="Soft" icon={ArrowDown} onPress={() => engine.softDrop(true)} onRelease={() => engine.softDrop(false)} />
  const hard = <PadButton key="hard" label="Hard drop" caption="Drop" icon={ArrowDownToLine} tone="tetris-pad-drop" onPress={() => engine.hardDrop()} />

  if (side) {
    // Two clusters either side of the board: moving under the left thumb, turning and dropping under the right.
    return {
      left: <div className="tetris-pads tetris-pads-side" style={style}>{[hold, pause, left, right]}</div>,
      right: <div className="tetris-pads tetris-pads-side" style={style}>{[ccw, cw, soft, hard]}</div>,
    }
  }
  return {
    bottom: <div className="tetris-pads tetris-pads-bottom" style={style}>{[hold, pause, ccw, cw, left, right, soft, hard]}</div>,
  }
}
