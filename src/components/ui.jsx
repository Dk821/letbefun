import { Component, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Share2, Check, Play, Clock } from 'lucide-react'
import { favoritesStore, toggleFavorite, useStore } from '../services/storage/index.js'
import { getMeta, iconSrc } from '../data/games.meta.js'

export function Loader({ label = 'Loading…', className = 'py-24' }) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div role="status" className={`flex flex-col items-center justify-center gap-4 text-center text-muted ${className}`}>
      <span className="loader-dots" aria-hidden="true"><i /><i /><i /></span>
      <span className="text-sm font-semibold">{label}</span>
      {slow && <span className="text-xs">This is taking longer than usual. Please wait a moment.</span>}
    </div>
  )
}

export class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return (
        this.props.fallback || (
          <div className="card p-6 text-center" role="alert">
            <p className="font-display text-xl font-bold">Something went sideways.</p>
            <p className="mt-1 text-sm text-muted">This experiment hit an error. Your saved data is safe.</p>
            <button className="btn mt-4" onClick={() => this.setState({ error: null })}>Try again</button>
          </div>
        )
      )
    }
    return this.props.children
  }
}

export function FavoriteButton({ slug, className = '' }) {
  const favs = useStore(favoritesStore)
  const on = favs.includes(slug)
  return (
    <button
      type="button"
      className={`btn btn-ghost btn-sm ${className}`}
      aria-pressed={on}
      aria-label={on ? 'Remove from favorites' : 'Add to favorites'}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleFavorite(slug)
      }}
    >
      <Heart size={15} fill={on ? 'currentColor' : 'none'} className={on ? 'text-accent' : ''} aria-hidden />
      <span className="hidden sm:inline">{on ? 'Saved' : 'Save'}</span>
    </button>
  )
}

export function ShareButton({ title, text, path, iconOnly = false, className = 'btn btn-ghost btn-sm', label = 'Share', copyText = false }) {
  const [done, setDone] = useState(false)
  async function share() {
    const url = window.location.origin + path
    // With copyText, the clipboard fallback keeps the message (e.g. a score) along with the link.
    const copy = copyText ? `${text} ${url}` : url
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url })
        return
      }
      await navigator.clipboard.writeText(copy)
    } catch (e) {
      if (e?.name === 'AbortError') return
      try {
        const ta = document.createElement('textarea')
        ta.value = copy
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        ta.remove()
      } catch {
        return
      }
    }
    setDone(true)
    setTimeout(() => setDone(false), 1800)
  }
  const copied = copyText ? 'Score copied' : 'Link copied'
  return (
    <button type="button" className={className} onClick={share} aria-label={iconOnly ? label : undefined} title={iconOnly ? (done ? copied : label) : undefined}>
      {done ? <Check size={15} aria-hidden /> : <Share2 size={15} aria-hidden />}
      <span className={iconOnly ? 'sr-only' : undefined} aria-live="polite">{done ? copied : iconOnly ? '' : label}</span>
    </button>
  )
}

/** Share button for end-of-game screens. `result` is a sentence such as "I scored 120". */
export function ShareScore({ slug, result, challenge = 'Can you beat it?', className = 'btn', label = 'Share score' }) {
  const { title } = getMeta(slug)
  return <ShareButton copyText className={className} label={label} title={`${title} — letbe.fun`} text={`${result} in ${title} on letbe.fun! ${challenge}`} path={`/games/${slug}`} />
}

// Decorative: the game title is always written next to the icon.
export function GameIcon({ game, className = '' }) {
  return <img src={iconSrc(game)} alt="" width={512} height={512} loading="lazy" decoding="async" draggable={false} className={`shrink-0 ${className}`} />
}

export function GameCard({ game, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
      className="h-full"
      style={{ '--game': game.color }}
    >
      {/* The share button sits beside the link, not inside it: buttons cannot be nested in links. */}
      <div className="feat-card group relative flex h-full flex-col overflow-hidden rounded-[1.6rem]">
        <Link
          to={`/games/${game.slug}`}
          className="flex flex-1 flex-col rounded-[inherit] focus-visible:-outline-offset-4"
          aria-label={`${game.title}: ${game.tagline}`}
        >
          <div className="feat-banner relative grid h-28 place-items-center sm:h-40 overflow-hidden">
            <GameIcon game={game} className="feat-emoji size-16 sm:size-24 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
            <span className="game-chip feat-chip absolute left-2 top-2 sm:left-4 sm:top-4">{game.category}</span>
            <span className="feat-time absolute bottom-3 right-4 inline-flex max-sm:hidden items-center gap-1.5"><Clock size={13} aria-hidden /> {game.minutes} min</span>
          </div>
          <div className="flex flex-1 flex-col p-3 sm:p-5">
            <h3 id={`game-card-${game.slug}`} className="text-base font-extrabold leading-tight sm:text-xl">{game.title}</h3>
            <p className="mt-1.5 flex-1 text-[0.8rem] text-muted sm:text-[0.92rem]">{game.tagline}</p>
            <span className="feat-cta mt-3 sm:mt-5 inline-flex items-center justify-center gap-2 self-stretch"><Play size={14} className="fill-current" aria-hidden /> Play now</span>
          </div>
        </Link>
        <ShareButton
          iconOnly
          className="feat-share absolute right-2 top-2 sm:right-4 sm:top-4"
          label={`Share ${game.title}`}
          title={`${game.title} — letbe.fun`}
          text={game.tagline}
          path={`/games/${game.slug}`}
        />
      </div>
    </motion.div>
  )
}

export function Stat({ label, value, hint }) {
  return (
    <div className="rounded-xl border border-line bg-soft/60 px-3 py-2">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</div>
      <div className="font-mono text-lg font-medium leading-tight" aria-live="polite">{value}</div>
      {hint && <div className="text-xs text-muted">{hint}</div>}
    </div>
  )
}

function slugId(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export function Section({ title, action, children }) {
  const id = slugId(title)
  return (
    <section className="mt-16" aria-labelledby={id}>
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 id={id} className="text-2xl font-bold sm:text-3xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}
