// A standard 52-card deck drawn as SVG: sharp at any size, with no image files to download.
import { useId } from 'react'

export const SUITS = ['spades', 'hearts', 'diamonds', 'clubs']
export const RANKS = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }
const NAMES = { 1: 'Ace', 11: 'Jack', 12: 'Queen', 13: 'King' }
export const cardName = ({ v, s }) => `${NAMES[v] || v} of ${s}`

const RED = '#c8102e'
const BLACK = '#17181d'
const GOLD = '#f2b82e'
const BLUE = '#2b4c9b'
const SKIN = '#f6d3ae'
const SERIF = 'Georgia, "Times New Roman", serif'

// Suit shapes on a 100 x 100 grid.
const SHAPES = {
  hearts: 'M50 89C21 67 6 49 6 31C6 17 17 8 29 8C39 8 47 14 50 24C53 14 61 8 71 8C83 8 94 17 94 31C94 49 79 67 50 89Z',
  diamonds: 'M50 3C61 21 74 36 89 50C74 64 61 79 50 97C39 79 26 64 11 50C26 36 39 21 50 3Z',
  spades: 'M50 5C59 25 94 40 94 63C94 76 84 84 73 84C64 84 57 80 53 73C54 83 58 90 67 95H33C42 90 46 83 47 73C43 80 36 84 27 84C16 84 6 76 6 63C6 40 41 25 50 5Z',
  clubs: 'M50 5a21 21 0 0 1 14 36.700A21 21 0 1 1 54 75C55 85 59 91 67 95H33C41 91 45 85 46 75A21 21 0 1 1 36 41.700A21 21 0 0 1 50 5Z',
}

function Suit({ suit, x, y, size, flip = false }) {
  return <path d={SHAPES[suit]} transform={`translate(${x} ${y}) rotate(${flip ? 180 : 0}) scale(${size / 100}) translate(-50 -50)`} />
}

// Pip positions of the number cards, as on a printed deck.
const L = 80, C = 125, R = 170
const FOUR = [[L, 72], [R, 72], [L, 278], [R, 278]]
const SIX = [...FOUR, [L, 175], [R, 175]]
const EIGHT = [[L, 72], [R, 72], [L, 141], [R, 141], [L, 209], [R, 209], [L, 278], [R, 278]]
const PIPS = {
  2: [[C, 72], [C, 278]],
  3: [[C, 72], [C, 175], [C, 278]],
  4: FOUR,
  5: [...FOUR, [C, 175]],
  6: SIX,
  7: [...SIX, [C, 123]],
  8: [...SIX, [C, 123], [C, 227]],
  9: [...EIGHT, [C, 175]],
  10: [...EIGHT, [C, 106], [C, 244]],
}

/** Half of a court card; the other half is this one turned upside down. */
function Court({ rank, suit }) {
  const red = suit === 'hearts' || suit === 'diamonds'
  const robe = red ? RED : BLUE
  const trim = red ? BLUE : RED
  return (
    <g stroke={BLACK} strokeWidth="1.6" strokeLinejoin="round">
      {/* Robe, sash and collar */}
      <path d="M52 175V160C58 132 86 122 105 120H145C164 122 192 132 198 160V175Z" fill={robe} />
      <path d="M62 175L110 124L125 142L78 175Z" fill={GOLD} />
      <path d="M188 175L140 124L125 142L172 175Z" fill={trim} />
      <path d="M104 119L125 150L146 119L136 112H114Z" fill="#fff" />
      {[148, 162].map((y) => (
        <circle key={y} cx="125" cy={y} r="4" fill={GOLD} />
      ))}
      {/* Hair, face and features */}
      <path d={rank === 12 ? 'M96 82C90 108 92 126 104 132L146 132C158 126 160 108 154 82Z' : 'M99 82C95 98 97 112 106 118H144C153 112 155 98 151 82Z'} fill={rank === 11 ? '#c97b2a' : rank === 12 ? '#7a3f1d' : '#d9dbe3'} />
      <path d="M107 78H143V99C143 112 135 120 125 120C115 120 107 112 107 99Z" fill={SKIN} />
      <g fill={BLACK} stroke="none">
        <circle cx="117" cy="92" r="2.2" />
        <circle cx="133" cy="92" r="2.2" />
      </g>
      <path d="M112 86Q117 83 122 86M128 86Q133 83 138 86M125 92V101H129" fill="none" />
      {rank === 13 ? (
        <path d="M110 104Q125 99 140 104Q137 126 125 130Q113 126 110 104ZM119 109Q125 113 131 109" fill="#eef0f5" />
      ) : (
        <path d="M118 108Q125 113 132 108" fill="none" stroke={RED} strokeWidth="2.4" />
      )}
      {/* Headwear */}
      {rank === 13 && (
        <>
          <path d="M101 80L97 50L111 64L125 44L139 64L153 50L149 80Z" fill={GOLD} />
          <path d="M101 72H149V80H101Z" fill={robe} />
          {[[97, 49], [125, 43], [153, 49]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="4" fill={trim} />
          ))}
        </>
      )}
      {rank === 12 && (
        <>
          <path d="M104 79C104 66 106 58 110 56Q114 68 118 66Q121 52 125 50Q129 52 132 66Q136 68 140 56C144 58 146 66 146 79Z" fill={GOLD} />
          <path d="M104 74H146V80H104Z" fill={trim} />
          <circle cx="125" cy="66" r="4" fill={RED} />
        </>
      )}
      {rank === 11 && (
        <>
          <path d="M102 80C100 62 112 54 128 54C146 54 154 66 150 80Z" fill={robe} />
          <path d="M99 75H153V82H99Z" fill={GOLD} />
          <path d="M146 68C160 58 166 46 164 36C154 44 144 54 142 66Z" fill={trim} />
        </>
      )}
      {/* The item each one holds */}
      {rank === 13 && (
        <g>
          <path d="M76 56L82 66V140H70V66Z" fill="#cfd6e0" />
          <path d="M62 138H90V146H62ZM72 146H80V164H72Z" fill={GOLD} />
        </g>
      )}
      {rank === 12 && (
        <g>
          <path d="M77 100Q70 130 78 162" fill="none" stroke="#2f7d32" strokeWidth="3" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="77" cy="84" rx="6" ry="11" transform={`rotate(${a} 77 94)`} fill={RED} />
          ))}
          <circle cx="77" cy="94" r="6" fill={GOLD} />
        </g>
      )}
      {rank === 11 && (
        <g>
          <path d="M73 70H79V166H73Z" fill="#8a5a2b" />
          <path d="M76 44L88 66L76 76L64 66Z" fill="#cfd6e0" />
        </g>
      )}
    </g>
  )
}

function Face({ card }) {
  const { v, s } = card
  const color = s === 'hearts' || s === 'diamonds' ? RED : BLACK
  const rank = RANKS[v] || v
  const corner = (
    <g fill={color}>
      <text x="27" y="46" textAnchor="middle" fontFamily={SERIF} fontWeight="700" fontSize="38" letterSpacing={v === 10 ? -4 : 0}>
        {rank}
      </text>
      <Suit suit={s} x={27} y={67} size={28} />
    </g>
  )
  return (
    <>
      <rect x="1.5" y="1.5" width="247" height="347" rx="16" fill="#fffdf8" stroke="#c9c6bd" strokeWidth="3" />
      {corner}
      <g transform="rotate(180 125 175)">{corner}</g>
      <g fill={color}>
        {v === 1 && <Suit suit={s} x={125} y={175} size={s === 'spades' ? 130 : 105} />}
        {PIPS[v]?.map(([x, y]) => <Suit key={`${x}-${y}`} suit={s} x={x} y={y} size={42} flip={y > 175} />)}
      </g>
      {v > 10 && (
        <>
          <rect x="49" y="34" width="152" height="282" rx="6" fill="#fdf1d3" stroke={color} strokeWidth="2.5" />
          <Court rank={v} suit={s} />
          <g transform="rotate(180 125 175)">
            <Court rank={v} suit={s} />
          </g>
          <path d="M49 175H201" stroke={BLACK} strokeWidth="2" />
          <g fill={color}>
            <Suit suit={s} x={180} y={55} size={24} />
            <Suit suit={s} x={70} y={295} size={24} flip />
          </g>
        </>
      )}
    </>
  )
}

function Back() {
  const id = useId()
  return (
    <>
      <defs>
        <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="22" height="22" fill="#8f1230" />
          <path d="M0 11H22M11 0V22" stroke="#d9a441" strokeWidth="1.4" />
          <circle cx="11" cy="11" r="3.2" fill="#f4d58d" />
        </pattern>
      </defs>
      <rect x="1.5" y="1.5" width="247" height="347" rx="16" fill="#fffdf8" stroke="#c9c6bd" strokeWidth="3" />
      <rect x="14" y="14" width="222" height="322" rx="9" fill={`url(#${id})`} stroke="#d9a441" strokeWidth="3" />
      <circle cx="125" cy="175" r="48" fill="#8f1230" stroke="#f4d58d" strokeWidth="4" />
      <circle cx="125" cy="175" r="39" fill="none" stroke="#d9a441" strokeWidth="1.5" />
      <g fill="#f4d58d">
        {SUITS.map((s, i) => (
          <Suit key={s} suit={s} x={125 + [0, 21, 0, -21][i]} y={175 + [-21, 0, 21, 0][i]} size={20} />
        ))}
      </g>
    </>
  )
}

/** Shows the face of `card`, or the back of the deck when there is none. */
export default function PlayingCard({ card, className = '' }) {
  return (
    <svg viewBox="0 0 250 350" className={`block h-full w-full ${className}`} role="img" aria-label={card ? cardName(card) : 'Face-down card'}>
      {card ? <Face card={card} /> : <Back />}
    </svg>
  )
}
