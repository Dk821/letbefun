// Black-and-white line art that shows each dilemma and then plays out the chosen option.
import { motion, useReducedMotion } from 'framer-motion'

/**
 * Who stands where, and where each option sends events: 'main' and 'side' are the two tracks,
 * 'drop' means one person is put in the way, and 'chance' is a switch that works half the time.
 */
const SCENES = {
  classic: { main: 5, side: 1, a: 'side', b: 'main' },
  bridge: { main: 5, drop: 'big', from: 'bridge', a: 'drop', b: 'main' },
  loop: { main: 5, side: 1, sideKind: 'big', loop: true, a: 'side', b: 'main' },
  self: { main: 5, drop: 'you', a: 'drop', b: 'main' },
  loved: { main: 5, side: 1, sideKind: 'friend', a: 'side', b: 'main' },
  doctor: { ward: true, main: 5, side: 1, a: 'side', b: 'main' },
  child: { main: 5, mainKind: 'elder', side: 1, sideKind: 'child', a: 'side', b: 'main' },
  robot: { main: 5, mainKind: 'robot', side: 1, a: 'main', b: 'side' },
  lottery: { main: 5, side: 1, mystery: true, a: 'side', b: 'main' },
  promise: { main: 5, side: 1, a: 'side', b: 'main' },
  many: { main: 5, crowd: true, side: 1, a: 'side', b: 'main' },
  delay: { main: 5, side: 1, a: 'chance', b: 'main' },
  villain: { main: 5, side: 1, sideKind: 'villain', a: 'side', b: 'main' },
  trespass: { main: 5, side: 1, sign: true, a: 'side', b: 'main' },
  volunteer: { main: 5, drop: 'big', from: 'bridge', says: 'push me', a: 'drop', b: 'main' },
  genius: { main: 5, side: 1, sideKind: 'genius', a: 'side', b: 'main' },
  dogs: { main: 5, mainKind: 'dog', side: 1, a: 'side', b: 'main' },
  programmer: { main: 5, side: 1, mystery: true, a: 'side', b: 'main' },
}

/** Where the choice ends up. `luck` (0 to 1) decides the uncertain switch. */
export function outcomeOf(id, option, luck) {
  const result = SCENES[id][option]
  if (result !== 'chance') return result
  return luck < 0.5 ? 'side' : 'main'
}

const SIDE_TRACK = 'M150 150C190 150 200 78 252 78H420'

// The trolley's route as keyframes; x and y are the point on the rails under its middle.
const ROUTES = {
  main: { x: [74, 150, 205, 262], y: [150, 150, 150, 150], rotate: [0, 0, 0, 0] },
  side: { x: [74, 150, 174, 197, 222, 262], y: [150, 150, 138, 114, 90, 78], rotate: [0, 0, -34, -48, -28, 0] },
  drop: { x: [74, 120, 150, 168], y: [150, 150, 150, 150], rotate: [0, 0, 0, 0] },
}

function Person({ kind = 'adult' }) {
  const scale = kind === 'child' ? 0.68 : kind === 'big' ? 1.25 : 1
  return (
    <g transform={`scale(${scale})`}>
      {kind === 'dog' ? (
        <path d="M-8-11H3L4-19L5-23L7-19L11-16L10-13H6L3-9H-8ZM-8-11L-11-18M-7-9V0M-4-9V0M0-9V0M3-9V0" strokeWidth="2" />
      ) : kind === 'robot' ? (
        <>
          <rect x="-6" y="-38" width="12" height="11" rx="1.5" />
          <path d="M0-38V-43M-3-33H-2M2-33H3M-5-27H5V-12H-5ZM-5-24L-10-15M5-24L10-15M-3-12V0M3-12V0" />
        </>
      ) : (
        <>
          <circle cx="0" cy="-32" r="5.5" fill={kind === 'you' ? 'currentColor' : 'var(--tp-paper)'} />
          <path d="M0-26V-11M-8-18L0-23L8-18M0-11L-6 0M0-11L6 0" strokeWidth={kind === 'big' ? 3.6 : undefined} />
          {kind === 'elder' && <path d="M8-18L11 0" />}
        </>
      )}
      {kind === 'friend' && <path d="M0-45C-9-51-5-58 0-53C5-58 9-51 0-45Z" fill="currentColor" />}
      {kind === 'villain' && <path d="M-10-37H10M-6-37V-49H6V-37Z" fill="currentColor" />}
      {kind === 'genius' && <path d="M0-57A5 5 0 0 1 3-48V-45H-3V-48A5 5 0 0 1 0-57ZM-11-52H-8M8-52H11M-8-60L-6-58M8-60L6-58" />}
    </g>
  )
}

/** A figure that tips over and fades when the outcome reaches it. */
function Victim({ x, y, hit, delay, kind }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g
        initial={false}
        animate={hit ? { rotate: 88, opacity: 0.22, x: 8 } : { rotate: 0, opacity: 1, x: 0 }}
        transition={{ delay: hit ? delay : 0, duration: 0.35, ease: 'easeIn' }}
        style={{ originX: 0.5, originY: 1 }}
      >
        <Person kind={kind} />
      </motion.g>
    </g>
  )
}

function Label({ x, y, children }) {
  return (
    <text x={x} y={y} textAnchor="middle" stroke="none" fill="currentColor" fontSize="12" fontWeight="700" fontFamily="Georgia, serif">
      {children}
    </text>
  )
}

export default function Scene({ id, result }) {
  const still = useReducedMotion()
  const cfg = SCENES[id]
  const t = (seconds) => (still ? 0 : seconds)
  const arrive = t(1.05) // when the trolley reaches the people
  const row = (count) => Array.from({ length: count }, (_, i) => 292 + i * 23)
  const route = result && ROUTES[result]

  return (
    <svg viewBox="0 0 420 180" className="block w-full" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={result ? 'The choice plays out' : 'Illustration of the dilemma'}>
      {cfg.ward ? (
        <>
          <path d="M12 158H408" />
          <path d="M196 26H224V52H250V80H224V106H196V80H170V52H196Z" />
          {[34, 62, 90, 118, 146].map((x, i) => (
            <Victim key={x} x={x} y={156} hit={result === 'main'} delay={t(0.25 + i * 0.12)} />
          ))}
          <Victim x={346} y={156} hit={result === 'side'} delay={t(0.4)} kind="adult" />
          <Label x={90} y={174}>5 patients</Label>
          <Label x={346} y={174}>1 visitor</Label>
        </>
      ) : (
        <>
          {/* Sleepers and rails */}
          <path d="M6 156H414" strokeWidth="7" strokeDasharray="2.5 13" opacity="0.45" />
          <path d="M0 150H420" />
          {cfg.side && <path d={SIDE_TRACK} />}
          {cfg.loop && <path d="M392 78C424 90 424 140 392 150" strokeDasharray="6 6" />}
          {/* The chosen route is drawn over the rails */}
          {result && result !== 'drop' && (
            <motion.path d={result === 'side' ? SIDE_TRACK : 'M150 150H420'} strokeWidth="6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: t(0.5) }} />
          )}
          {cfg.side && (
            <g transform="translate(136 172)">
              <path d="M-11 0H11" />
              <motion.g initial={false} animate={{ rotate: result === 'side' ? 38 : -38 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} style={{ originX: 0.5, originY: 1 }}>
                {/* The invisible box keeps the pivot at the foot of the handle. */}
                <rect x="-16" y="-20" width="32" height="20" stroke="none" />
                <path d="M0 0V-16" />
                <circle cx="0" cy="-17" r="3.5" fill="currentColor" />
              </motion.g>
            </g>
          )}
          {cfg.from === 'bridge' && <path d="M182 62H258M190 62V150M250 62V150M182 50H258M196 50V62M244 50V62" opacity="0.8" />}

          {row(cfg.main).map((x, i) => (
            <Victim key={x} x={x} y={148} hit={result === 'main'} delay={arrive + t(i * 0.07)} kind={cfg.mainKind} />
          ))}
          {cfg.crowd && <Label x={338} y={101}>× 1,000,000</Label>}
          {cfg.side && <Victim x={326} y={76} hit={result === 'side'} delay={arrive} kind={cfg.sideKind} />}
          {cfg.mystery && !result && <Label x={348} y={52}>?</Label>}
          {cfg.sign && (
            <g>
              <path d="M272 150V112M272 82L288 112H256ZM272 93V101M272 106V107" />
            </g>
          )}

          {cfg.drop && (
            <motion.g
              initial={false}
              animate={
                result === 'drop'
                  ? { x: 220, y: [cfg.from === 'bridge' ? 50 : 108, cfg.from === 'bridge' ? 30 : 82, 148], rotate: [0, -20, 86], opacity: [1, 1, 0.3] }
                  : { x: 220, y: cfg.from === 'bridge' ? 50 : 108, rotate: 0, opacity: 1 }
              }
              transition={{ duration: t(1.15), times: result === 'drop' ? [0, 0.35, 1] : undefined }}
            >
              <Person kind={cfg.drop} />
              {cfg.drop === 'you' && !result && <Label x={0} y={-46}>you</Label>}
              {cfg.says && !result && <Label x={58} y={-30}>“{cfg.says}”</Label>}
            </motion.g>
          )}

          {/* The trolley rolls in, waits, then follows the chosen route. */}
          <motion.g
            initial={{ x: -70, y: 150, rotate: 0 }}
            animate={route || { x: 74, y: 150, rotate: 0 }}
            transition={{ duration: t(route ? 1.35 : 0.9), ease: route ? 'easeInOut' : 'easeOut' }}
          >
            <g className={result || still ? undefined : 'tp-rumble'}>
              <rect x="-34" y="-46" width="68" height="36" rx="6" fill="var(--tp-paper)" />
              <path d="M-34-20H34M-24-39H-9V-27H-24ZM-4-39H11V-27H-4ZM16-39H27V-27H16ZM-18-46L-6-58H10" />
              <circle cx="-20" cy="-7" r="7" fill="currentColor" />
              <circle cx="20" cy="-7" r="7" fill="currentColor" />
            </g>
          </motion.g>
          {!result && (
            <g className="tp-speed" opacity="0.6">
              <path d="M8 112H28M2 124H26M12 136H30" />
            </g>
          )}
        </>
      )}
    </svg>
  )
}
