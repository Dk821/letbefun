// The picture: a wooden frame and a little paper character who is drawn in one part per mistake.
const PARTS = [
  null, // the head is drawn separately, with its face
  'M168 99V140',
  'M168 108Q154 114 146 128',
  'M168 108Q182 114 190 128',
  'M168 140Q158 154 152 170',
  'M168 140Q178 154 184 170',
]

function Face({ mood }) {
  if (mood === 'lost') {
    return <path className="hm-ink" d="M159 75l6 6M165 75l-6 6M171 75l6 6M177 75l-6 6M161 91q7-6 14 0" />
  }
  return (
    <>
      <g fill="#1f2937" className={mood === 'free' ? undefined : 'hm-blink'}>
        <circle cx="162" cy="79" r="2.6" />
        <circle cx="174" cy="79" r="2.6" />
      </g>
      <path className="hm-ink" d={mood === 'free' ? 'M159 86q9 11 18 0' : mood === 'worried' ? 'M161 91q3-4 7 0t7 0' : 'M161 88q7 5 14 0'} />
      {mood === 'worried' && <path d="M186 70q5 8 0 11q-5-3 0-11Z" fill="#7dd3fc" />}
    </>
  )
}

function Character({ shown, mood }) {
  return (
    <>
      {PARTS.slice(1, shown).map((d) => (
        <path key={d} d={d} pathLength="1" className="hm-part" />
      ))}
      {shown > 0 && (
        <g className="hm-head">
          <circle cx="168" cy="82" r="17" fill="#ffe3b8" stroke="#1f2937" strokeWidth="4" />
          <Face mood={mood} />
        </g>
      )}
    </>
  )
}

export default function Scene({ wrong, lives, won, lost }) {
  const mood = lost ? 'lost' : won ? 'free' : wrong >= lives - 2 ? 'worried' : 'calm'
  return (
    <svg viewBox="0 0 260 220" className="block h-full w-full" role="img" aria-label={won ? 'The character is free' : `${wrong} of ${lives} parts drawn`}>
      <circle cx="222" cy="36" r="16" fill="#fde68a" />
      <g fill="#fff" opacity="0.85" className="hm-cloud">
        <ellipse cx="40" cy="42" rx="24" ry="10" />
        <ellipse cx="56" cy="36" rx="16" ry="11" />
      </g>
      <path d="M0 196Q70 180 130 192T260 188V220H0Z" fill="#65a30d" />
      <path d="M0 207Q90 196 170 206T260 202V220H0Z" fill="#4d7c0f" />
      {/* Frame */}
      <g stroke="#5b3416" strokeWidth="3" strokeLinejoin="round" fill="#a0672f">
        <rect x="48" y="22" width="14" height="170" rx="3" />
        <rect x="40" y="18" width="142" height="14" rx="4" />
        <path d="M62 70L100 32H116L62 86Z" />
        <rect x="24" y="186" width="66" height="13" rx="4" />
      </g>
      <path d="M168 32V64" stroke="#d6a65a" strokeWidth="4" strokeDasharray={won ? '10 8' : undefined} />
      {won ? (
        // Saved: the whole character hops about beside the frame.
        <g transform="translate(28 14)">
          <g className="hm-cheer">
            <Character shown={PARTS.length} mood="free" />
          </g>
        </g>
      ) : (
        <g className={lost ? 'hm-swing' : undefined}>
          <Character shown={wrong} mood={mood} />
        </g>
      )}
    </svg>
  )
}
