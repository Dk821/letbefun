// Single source of truth for SEO. Pure JS (no JSX) because it is used both by the
// app at runtime (useSeo) and by the build scripts (sitemap + prerender).
import { GAMES } from './games.meta.js'

export const SITE = 'https://www.letbe.fun'
export const SITE_NAME = 'letbe.fun'
export const OG_IMAGE = `${SITE}/images/og.png`
export const OG_IMAGE_ALT = 'letbe.fun logo with a smiling game controller'

const HOME_DESCRIPTION = `Play ${GAMES.length} free online games instantly: Tetris, Snake, 2048, Minesweeper and more arcade and puzzle games. No download or sign-up, on phone or PC.`

// Homepage H1 and subheading, shared by Home.jsx and scripts/prerender.mjs.
// The H1 is split so the app can style the highlighted word.
export const HOME_H1 = { before: 'Tiny games for ', highlight: 'idle', after: ' minutes.' }
export const HOME_SUBHEADING = `free online games, from arcade classics to brain-teasing puzzles. Play instantly on phone or PC, with no download or sign-up.`

// Search-friendly <title> per game (the in-app headings keep the short names).
const GAME_TITLES = {
  'i-know-your-age': 'I Know Your Age: Free Nostalgia Age Guess Quiz',
  'infinite-craft': 'Element Alchemy: Free Element Combining Game',
  'password-challenge': 'Password Gauntlet: The Password Rules Game',
  'spend-the-fortune': 'Spend the Fortune: Spend $100 Billion Game',
  'perfect-circle': 'Draw a Perfect Circle: Free Online Test',
  'deep-sea': 'Deep Sea Descent: Scroll to the Ocean Floor',
  'trolley-dilemma': 'Trolley Problem Game: 18 Moral Dilemmas',
  'scale-of-the-universe': 'Scale of the Universe: Interactive Zoom',
  'money-clicker': 'Coin Clicker: Free Online Idle Game',
  'reaction-test': 'Reaction Time Test: How Fast Are You?',
  'color-guess': 'Color Guessing Game: HEX and RGB Quiz',
  'number-guess': 'Number Guessing Game Online',
  'memory-cards': 'Memory Match: Free Card Matching Game',
  'typing-test': 'Typing Speed Test: Check Your WPM',
  'decision-maker': 'Decision Spinner: Random Choice Picker',
  snake: 'Snake Game: Play Free Online',
  'game-2048': '2048: Play the Puzzle Game Free Online',
  minesweeper: 'Minesweeper: Play Free Online',
  'tic-tac-toe': 'Tic-Tac-Toe: Play Against the Computer',
  'whack-a-mole': 'Whack-a-Mole: Free Online Game',
  'simon-says': 'Simon Says: Online Memory Game',
  'sliding-puzzle': 'Sliding Puzzle: Free 8 and 15 Puzzle',
  hangman: 'Hangman: Free Online Word Game',
  'higher-lower': 'Higher or Lower: Free Card Game',
  'click-speed': 'Click Speed Test: Check Your CPS',
  'aim-trainer': 'Aim Trainer: Free Online Aim Test',
  'lights-out': 'Lights Out: Free Online Puzzle Game',
  'flappy-bird': 'Flappy Bird: Play Free in Your Browser',
  'tower-of-hanoi': 'Tower of Hanoi: Play the Puzzle Online',
  'dice-and-coin': 'Online Dice Roller and Coin Flip',
  'space-impact': 'Space Impact: Free Retro Space Shooter Game',
  'brick-breaker': 'Brick Breaker - Free Online Arcade Game',
  'doodle-jump': 'Doodle Jump Online: Play Free, No Download',
  'maze-muncher': 'Maze Muncher: Free Online Maze Chase Game',
  tetris: 'Tetris – Classic Block Puzzle',
  'dots-and-boxes': 'Dots and Boxes: Free Online Game vs Computer or Friend',
  'sticky-knife': 'Sticky Knife: Free Online Knife Throwing Game',
}

// Shorter search descriptions where tagline + description would run long.
const GAME_DESCRIPTIONS = {
  'i-know-your-age': 'Answer nostalgic questions about toys, gadgets, music and the early internet, and get a fun guess at your generation and age range. No sign-up.',
  'deep-sea': 'Scroll 11 km from sunlit shallows to the Challenger Deep. Meet 41 creatures and records, with live pressure, temperature and light readings.',
  'password-challenge': 'A password field with increasingly unreasonable rules. Type a password that satisfies every rule. Nothing you type ever leaves your device.',
  'trolley-dilemma': 'Eighteen fictional moral dilemmas. Pick a side, then see what your choices say about your leanings. Choices are saved only on this device.',
  'space-impact': 'Play a free retro space shooter in your browser. Blast enemy fleets, beat bosses and dodge asteroids on desktop or mobile. No download needed.',
  'brick-breaker': 'Play Brick Breaker online for free. Destroy colorful bricks, collect power-ups, complete levels and beat your highest score. No download required.',
  'doodle-jump': 'Play a free Doodle Jump style game online. Bounce up notebook-paper platforms, grab springs and jetpacks, and steer with keys or touch. No sign-up.',
  'maze-muncher': 'Play Maze Muncher, a free retro maze chase game. Eat pellets, turn the tables on four bugs and beat your high score on mobile or desktop.',
  tetris: 'Play a free classic block puzzle in your browser with hold, ghost piece and five-piece preview. Keyboard and touch controls, no download needed.',
  'dots-and-boxes': 'Play Dots and Boxes free online. Connect dots, close boxes and take extra turns against a friend or a computer on Easy, Medium or Hard. Four board sizes, no sign-up.',
  'sticky-knife': 'Play Sticky Knife free online. Throw knives into a spinning target, dodge the blades, collect apples and beat 30 stages on mobile or desktop.',
}

// Extra search keywords for individual games.
const GAME_KEYWORDS = {
  'i-know-your-age': ['guess my age quiz', 'age guessing game', 'nostalgia quiz', 'generation quiz', 'which generation am i', 'memory age test'],
  'space-impact': ['space shooter game', 'retro arcade shooter', 'side scrolling shooter', 'spaceship game'],
  'brick-breaker': ['brick breaker game', 'breakout game', 'arkanoid style game', 'paddle and ball game'],
  'doodle-jump': ['doodle jump game', 'jumping game', 'endless jumper', 'platform jumping game', 'vertical jump game', 'mobile browser game'],
  'maze-muncher': ['maze chase game', 'retro maze game', 'dot eating game', 'pellet eating game', 'classic arcade game', 'mobile maze game'],
  tetris: ['block puzzle game', 'falling blocks game', 'classic puzzle game', 'tetromino game', 'mobile puzzle game'],
  'dots-and-boxes': ['dots and boxes game', 'dots and boxes online', 'dots and boxes free', 'play dots and boxes', 'dots and boxes vs computer', 'dots and boxes 2 player', 'pen and paper game', 'paper and pencil game', 'two player game', 'connect the dots game', 'box game', 'classic strategy game', 'mobile puzzle game'],
  'sticky-knife': ['sticky knife game', 'knife throwing game', 'knife hit game online', 'throw the knife game', 'one tap arcade game', 'timing game', 'mobile knife game'],
}

const BASE_KEYWORDS = [
  'free online games', 'browser games', 'no download games', 'letbe.fun',
  'play online free', 'online games no sign up', 'mobile browser games', 'unblocked games', 'casual games', 'quick games to play', 'games to play when bored', 'two player games online', 'brain games', 'retro games online',
]

const absolute = (path) => `${SITE}${path === '/' ? '/' : path}`

const publisher = { '@type': 'Organization', name: SITE_NAME, url: `${SITE}/`, logo: `${SITE}/icon-512.png` }

const gameList = () => ({
  '@type': 'ItemList',
  numberOfItems: GAMES.length,
  itemListElement: GAMES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: absolute(`/games/${g.slug}`) })),
})

function page({ path, title, description, keywords = [], noindex = false, jsonLd = null }) {
  return {
    path,
    title,
    description,
    keywords: [...keywords, ...BASE_KEYWORDS].join(', '),
    noindex,
    url: absolute(path),
    jsonLd: jsonLd && { '@context': 'https://schema.org', '@graph': jsonLd },
  }
}

export const PAGES = {
  home: page({
    path: '/',
    title: `Free Online Games, No Download or Sign-Up | letbe.fun`,
    description: HOME_DESCRIPTION,
    keywords: ['mini games', 'puzzle games', 'arcade games', 'jumping games', 'maze games', 'fun websites', 'classic games online', 'strategy games', 'multiplayer games', 'games for kids and adults'],
    jsonLd: [
      { '@type': 'WebSite', '@id': `${SITE}/#website`, name: SITE_NAME, alternateName: 'letbe fun', url: `${SITE}/`, description: HOME_DESCRIPTION, inLanguage: 'en', publisher },
      gameList(),
    ],
  }),
  explore: page({
    path: '/explore',
    title: 'All Free Online Games | letbe.fun',
    description: `Browse, search and filter all ${GAMES.length} free browser games on letbe.fun: puzzle, arcade, simulation, thought experiments and tools.`,
    keywords: ['all games', 'game list', 'best free browser games', 'new games', 'popular games online'],
    jsonLd: [{ '@type': 'CollectionPage', name: 'All games', url: absolute('/explore'), mainEntity: gameList() }],
  }),
  about: page({ path: '/about', title: 'About Us | letbe.fun', description: 'What letbe.fun is, and why it exists: a small, hand-built collection of free browser games and interactive experiments.' }),
  privacy: page({ path: '/privacy', title: 'Privacy Policy | letbe.fun', description: 'letbe.fun stores your game data only in your browser. Here is exactly what is stored and why.' }),
  contact: page({ path: '/contact', title: 'Contact Us | letbe.fun', description: 'Contact the makers of letbe.fun with questions, feedback, bug reports or content concerns.' }),
  terms: page({ path: '/terms', title: 'Terms and Conditions | letbe.fun', description: 'The terms for using letbe.fun and its free browser games.' }),
  disclaimer: page({ path: '/disclaimer', title: 'Disclaimer | letbe.fun', description: 'letbe.fun is for entertainment. Read about its simplified simulations, fictional content and external links.' }),
  favorites: page({ path: '/favorites', title: 'Favorites | letbe.fun', description: 'Games you saved on this device.', noindex: true }),
  recent: page({ path: '/recent', title: 'Recently Played | letbe.fun', description: 'Games you played recently on this device.', noindex: true }),
  settings: page({ path: '/settings', title: 'Settings | letbe.fun', description: 'Theme, sound and local data controls for letbe.fun.', noindex: true }),
  notFound: page({ path: '/404', title: 'Page Not Found | letbe.fun', description: 'This page wandered off.', noindex: true }),
}

export function gameSeo(game) {
  const path = `/games/${game.slug}`
  const description = GAME_DESCRIPTIONS[game.slug] || `${game.tagline} ${game.description}`
  return page({
    path,
    keywords: [game.title.toLowerCase(), `${game.title.toLowerCase()} online`, `${game.category.toLowerCase()} games`, ...(GAME_KEYWORDS[game.slug] || [])],
    title: `${GAME_TITLES[game.slug] || game.title} | letbe.fun`,
    description,
    jsonLd: [
      {
        '@type': ['VideoGame', 'WebApplication'],
        name: game.title,
        url: absolute(path),
        description,
        image: OG_IMAGE,
        genre: game.category,
        applicationCategory: 'GameApplication',
        operatingSystem: 'Any',
        gamePlatform: 'Web browser',
        datePublished: game.added,
        inLanguage: 'en',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          ['Home', '/'],
          ['All games', '/explore'],
          [game.title, path],
        ].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absolute(p) })),
      },
    ],
  })
}
