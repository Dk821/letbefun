import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Play, Search, Star, X, Zap } from 'lucide-react'
import { CATEGORIES, GAMES, matchesQuery } from '../data/games.meta.js'
import { GameCard, Section } from '../components/ui.jsx'
import HeroBackground from '../components/HeroBackground.jsx'
import { HOME_H1, HOME_SUBHEADING, PAGES } from '../data/seo.js'
import { useSeo } from '../hooks/index.js'

const MotionLink = motion.create(Link)

export default function Home() {
  useSeo(PAGES.home)
  const reduce = useReducedMotion()
  const featured = GAMES.filter((g) => g.featured).sort((a, b) => b.added.localeCompare(a.added))
  const latest = [...GAMES].sort((a, b) => b.added.localeCompare(a.added)).slice(0, 4)

  // With no search or category the featured picks show; otherwise every game is searched.
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const navigate = useNavigate()
  const needle = query.trim()
  const filtering = Boolean(needle || category)
  const shown = filtering ? GAMES.filter((g) => (!category || g.category === category) && matchesQuery(g, needle)) : featured
  const clearFilters = () => { setQuery(''); setCategory('') }
  const submitSearch = (e) => {
    e.preventDefault()
    if (!filtering) return
    const params = new URLSearchParams()
    if (needle) params.set('q', needle)
    if (category) params.set('category', category)
    navigate(`/explore?${params}`)
  }

  const container = { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.12, delayChildren: 0.05 } } }
  const item = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1 } }
    : { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } } }
  const tap = reduce ? {} : { whileHover: { y: -2 }, whileTap: { scale: 0.97 } }

  return (
    <>
      <section className="relative isolate flex flex-col items-center gap-8 pb-10 pt-12 text-center sm:pt-20">
        <HeroBackground />
        <motion.div variants={container} initial="hidden" animate="show" className="flex max-w-3xl flex-col items-center">
          <motion.p variants={item} className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-card/60 px-4 py-2 text-xs font-bold uppercase tracking-widest">
            {!reduce && (
              <motion.span animate={{ rotate: [0, -12, 12, 0] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }} className="inline-flex">
                <Zap size={16} className="fill-[var(--brand)] text-[var(--brand)]" aria-hidden />
              </motion.span>
            )}
            {reduce && <Zap size={16} className="fill-[var(--brand)] text-[var(--brand)]" aria-hidden />} A small box of curious things
          </motion.p>
          <motion.h1 id="home-hero-title" variants={item} className="text-5xl font-black leading-[1.02] sm:text-7xl">
            {HOME_H1.before}
            <span className="relative inline-block italic text-[var(--brand)]">
              {HOME_H1.highlight}
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden>
                <motion.path d="M2 7 Q 40 1 118 4" stroke="var(--brand)" strokeWidth="3" fill="none" strokeLinecap="round" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 0.5, ease: 'easeOut' }} />
              </svg>
            </span>
            {HOME_H1.after}
          </motion.h1>
          <motion.p variants={item} className="mt-6 max-w-xl text-lg text-muted">
            {HOME_SUBHEADING}
          </motion.p>
         
          <motion.div variants={item} className="mt-8 flex flex-wrap justify-center gap-3">
            <MotionLink to="/explore" className="btn btn-primary !px-6 !py-3" {...tap}><Play size={16} className="fill-current" aria-hidden /> Explore all games <ArrowRight size={16} aria-hidden /></MotionLink>
            <MotionLink to="/games/reaction-test" className="btn !px-6 !py-3" {...tap}><Zap size={16} className="fill-[var(--brand)] text-[var(--brand)]" aria-hidden /> Quick Reaction test</MotionLink>
          </motion.div>
        </motion.div>
      </section>

      <section className="mt-16" aria-labelledby="featured-h">
        <motion.div className="mb-10 flex flex-col items-center text-center" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.5, ease: 'easeOut' }}>
          <p className="spotlight-tag"><Star size={13} className="fill-current" aria-hidden /> Editor’s picks</p>
          <h2 id="featured-h" className="mt-4 text-4xl font-black sm:text-5xl">Featured <span className="spotlight-word">games</span></h2>
          <p className="mt-2 text-muted">Handpicked games for your endless fun</p>
          <form role="search" onSubmit={submitSearch} className="spotlight-search">
            <Search size={20} className="shrink-0 text-muted" aria-hidden />
            <input type="search" aria-label="Search games" placeholder={`Search ${GAMES.length} games…`} value={query} onChange={(e) => setQuery(e.target.value)} />
            <button type="submit" className="btn btn-primary shrink-0 max-sm:!px-3" aria-label="Search all games"><span className="max-sm:hidden">Search</span><ArrowRight size={16} aria-hidden /></button>
          </form>
          <div className="mt-4 flex max-w-full gap-2 overflow-x-auto p-1 [scrollbar-width:none] sm:flex-wrap sm:justify-center" role="group" aria-label="Filter by category">
            {['', ...CATEGORIES].map((c) => (
              <button key={c} type="button" className="spotlight-tab" aria-pressed={category === c} onClick={() => setCategory(c)}>
                {category === c && <motion.span layoutId="spotlight-tab" className="spotlight-tab-bg" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                <span className="relative">{c || 'All picks'}</span>
              </button>
            ))}
          </div>
          <div role="status">
            {filtering && (
              <p className="mt-4 inline-flex items-center gap-3 text-sm text-muted">
                {shown.length} {shown.length === 1 ? 'game' : 'games'} found
                <button type="button" className="inline-flex items-center gap-1 font-semibold text-accent" onClick={clearFilters}><X size={14} aria-hidden /> Clear</button>
              </p>
            )}
          </div>
        </motion.div>
        {shown.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {shown.map((g, i) => <GameCard key={g.slug} game={g} index={i} />)}
          </div>
        ) : (
          <div className="card p-10 text-center text-muted">
            No games match your search. <button type="button" className="font-semibold text-accent underline" onClick={clearFilters}>Clear filters</button>
          </div>
        )}
        <div className="mt-8 flex justify-center">
          <Link to="/explore" className="btn btn-outline-violet !px-5">See all <ArrowRight size={16} aria-hidden /></Link>
        </div>
      </section>

      <Section title="Latest experiments">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {latest.map((g, i) => <GameCard key={g.slug} game={g} index={i} />)}
        </div>
      </Section>

      <Section title="Browse by mood">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Link key={c} to={`/explore?category=${encodeURIComponent(c)}`} className="chip !px-4 !py-2 text-sm hover:bg-soft">
              {c} <span className="text-muted">{GAMES.filter((g) => g.category === c).length}</span>
            </Link>
          ))}
        </div>
      </Section>
    </>
  )
}
