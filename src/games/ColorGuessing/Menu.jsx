import { motion } from 'framer-motion'
import { ArrowRight, Gauge, Hash, LayoutGrid, Play, Shuffle, Trophy } from 'lucide-react'

const SAMPLE = '#E4572E'
const MODES = {
  code: { label: 'Guess the code', hint: 'See a color, pick its code' },
  color: { label: 'Guess the color', hint: 'See a code, pick its color' },
}
const FORMATS = { hex: { label: 'HEX', hint: SAMPLE }, rgb: { label: 'RGB', hint: 'rgb(228, 87, 46)' } }
const GRID_COLS = { 4: 2, 6: 3, 8: 4 }
// Swatches that sit closer together as the difficulty rises (illustration only).
const LEVELS = {
  easy: { label: 'Easy', swatches: ['#E4572E', '#E4B52E', '#8F57C4'] },
  medium: { label: 'Medium', swatches: ['#E4572E', '#E4842E', '#BC575A'] },
  hard: { label: 'Hard', swatches: ['#E4572E', '#E46A2E', '#D15741'] },
  expert: { label: 'Expert', swatches: ['#E4572E', '#E45F2E', '#DC5736'] },
}

/** A row of selectable tiles that behaves like a set of tabs. */
function Group({ icon: Icon, label, items, value, onChange, columns, children }) {
  return (
    <fieldset className="flex min-w-0 flex-col">
      <legend className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
        <Icon size={15} className="text-game" aria-hidden /> {label}
      </legend>
      <div className={`grid flex-1 gap-1.5 rounded-2xl border border-line bg-soft/50 p-1.5 ${columns}`}>
        {items.map(([key, item]) => (
          <button
            key={key}
            type="button"
            aria-pressed={value === key}
            onClick={() => onChange(key)}
            className={`flex min-h-16 min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 px-1.5 py-2.5 text-center transition active:scale-95 ${
              value === key ? 'border-game bg-game/15' : 'border-transparent hover:border-line hover:bg-card'
            }`}
          >
            {children(item, key)}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

const Title = ({ children }) => <span className="text-sm font-bold leading-tight">{children}</span>
const Hint = ({ children, mono }) => <span className={`max-w-full text-[11px] leading-tight text-muted ${mono ? 'font-mono' : ''}`}>{children}</span>
const Chip = () => <span className="size-5 rounded-md" style={{ background: SAMPLE }} />
const Code = () => <span className="rounded-md border border-line bg-card px-1.5 font-mono text-[11px] leading-5">#</span>

/** Options screen shown before a game. */
export default function Menu({ mode, setMode, fmt, setFmt, choiceCount, setChoiceCount, choices, diff, setDiff, rounds, best, onStart }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card mx-auto max-w-3xl overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-gradient-to-br from-game/25 to-transparent px-5 py-4">
        <div>
          <h2 id="color-guess-options" className="text-2xl font-black">Game options</h2>
          <p className="text-sm text-muted">{rounds} rounds per game</p>
        </div>
        <div className="rounded-2xl border border-line bg-card px-4 py-2 text-center">
          <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted">
            <Trophy size={12} className="text-yellow-500" aria-hidden /> Best
          </p>
          <p className="font-mono text-2xl font-bold leading-tight">{best ?? '—'}<span className="text-sm text-muted">/{rounds}</span></p>
        </div>
      </div>

      {/* Two columns from tablet width up: Mode and Format left, Choices and Difficulty right. */}
      <div className="grid gap-5 p-4 sm:p-5 md:grid-flow-col md:grid-cols-2 md:grid-rows-[auto_auto]">
        <Group icon={Shuffle} label="Mode" items={Object.entries(MODES)} value={mode} onChange={setMode} columns="grid-cols-2">
          {(item, key) => (
            <>
              <span className="flex items-center gap-1.5" aria-hidden>
                {key === 'code' ? <Chip /> : <Code />}
                <ArrowRight size={14} className="text-muted" />
                {key === 'code' ? <Code /> : <Chip />}
              </span>
              <Title>{item.label}</Title>
              <Hint>{item.hint}</Hint>
            </>
          )}
        </Group>

        <Group icon={Hash} label="Code format" items={Object.entries(FORMATS)} value={fmt} onChange={setFmt} columns="grid-cols-2">
          {(item) => (
            <>
              <Title>{item.label}</Title>
              <Hint mono>{item.hint}</Hint>
            </>
          )}
        </Group>

        <Group icon={LayoutGrid} label="Choices per round" items={choices.map((n) => [n, n])} value={choiceCount} onChange={setChoiceCount} columns="grid-cols-3">
          {(n) => (
            <>
              <span className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${GRID_COLS[n]}, 0.5rem)` }} aria-hidden>
                {Array.from({ length: n }, (_, i) => <span key={i} className={`size-2 rounded-sm ${choiceCount === n ? 'bg-game' : 'bg-muted/50'}`} />)}
              </span>
              <Title>{n} options</Title>
            </>
          )}
        </Group>

        <Group icon={Gauge} label="Difficulty" items={Object.entries(LEVELS)} value={diff} onChange={setDiff} columns="grid-cols-4">
          {(level) => (
            <>
              <span className="flex gap-0.5" aria-hidden>
                {level.swatches.map((c) => <span key={c} className="size-3 rounded-sm sm:size-4" style={{ background: c }} />)}
              </span>
              <Title>{level.label}</Title>
            </>
          )}
        </Group>

      </div>
      <div className="grid gap-3 border-t border-line p-4 sm:p-5">
        <button type="button" className="btn btn-primary w-full max-w-md justify-self-center !shadow-none !py-3 !text-base font-bold" onClick={onStart}>
          <Play size={18} className="fill-current" aria-hidden /> Start {rounds} rounds
        </button>
        <p className="text-center text-xs text-muted">Higher difficulty means closer look-alike colors.</p>
      </div>
    </motion.div>
  )
}
