export const MAX_DEPTH = 10935 // Challenger Deep, approx. metres

// All figures are rounded, approximate values for education.
export const ZONES = [
  { from: 0, to: 200, name: 'Sunlight zone', science: 'Epipelagic', text: 'Enough light for photosynthesis. Most marine life lives here.', temp: 'About 15–28 °C in warm seas', life: 'Plankton, corals, turtles, dolphins, tuna' },
  { from: 200, to: 1000, name: 'Twilight zone', science: 'Mesopelagic', text: 'Faint blue light remains, but too little for plants to grow.', temp: 'Falls quickly to about 4–5 °C', life: 'Lanternfish, squid, nautiluses, huge nightly migrations' },
  { from: 1000, to: 4000, name: 'Midnight zone', science: 'Bathypelagic', text: 'No usable sunlight. Many animals make their own light.', temp: 'A steady 1–4 °C', life: 'Anglerfish, gulper eels, vent communities' },
  { from: 4000, to: 6000, name: 'Abyssal zone', science: 'Abyssopelagic', text: 'Near-freezing water under crushing pressure, above vast muddy plains.', temp: 'About 1–2 °C', life: 'Sea cucumbers, tripod fish, brittle stars' },
  { from: 6000, to: MAX_DEPTH, name: 'Hadal zone', science: 'Hadopelagic', text: 'The deep ocean trenches, named after Hades.', temp: 'About 1–2.5 °C, warming slightly under pressure', life: 'Snailfish, amphipods, giant single-celled organisms' },
]

export const KINDS = { life: 'Creature', human: 'Human record', wreck: 'History', earth: 'Earth science', ocean: 'Ocean science' }

// Keep entries in depth order and at least 60 m apart so their cards never overlap.
export const FACTS = [
  { depth: 10, kind: 'ocean', emoji: '🪸', title: 'Coral reefs', text: 'Red light is already mostly gone here. Reef corals rely on algae living inside them that need sunlight.', detail: 'Reefs shelter about a quarter of known marine species' },
  { depth: 70, kind: 'human', emoji: '🤿', title: 'Past the scuba limit', text: 'Recreational scuba training usually stops at 40 m. Going deeper needs special gas mixes and long decompression stops.', detail: 'Pressure has already multiplied about 8 times' },
  { depth: 140, kind: 'life', emoji: '🐬', title: 'Dolphins', text: 'Bottlenose dolphins typically stay shallow, yet can dive hundreds of meters.', detail: 'They find prey with echolocation clicks' },
  { depth: 214, kind: 'human', emoji: '🫁', title: 'One-breath record', text: 'In 2007 freediver Herbert Nitsch rode a weighted sled to 214 m on a single breath.', detail: 'Discipline: “no limits” freediving' },
  { depth: 280, kind: 'life', emoji: '🐠', title: 'Coelacanth', text: 'Known only from fossils and presumed extinct for millions of years, until a living one was caught in 1938.', detail: 'Rests in rocky caves by day' },
  { depth: 350, kind: 'human', emoji: '⚓', title: 'Deepest scuba dive', text: 'In 2014 Ahmed Gabr reached about 332 m in the Red Sea. The descent took minutes; the ascent took over 13 hours.', detail: 'Slow ascents help avoid decompression sickness' },
  { depth: 450, kind: 'life', emoji: '🐚', title: 'Chambered nautilus', text: 'It controls buoyancy by adjusting fluid in its shell chambers. Go much deeper and the shell can implode.', detail: 'Its lineage is hundreds of millions of years old' },
  { depth: 564, kind: 'life', emoji: '🐧', title: 'Emperor penguin', text: 'The deepest recorded penguin dive reached about 564 m in icy Antarctic water.', detail: 'Dives can last more than 20 minutes' },
  { depth: 650, kind: 'life', emoji: '🏮', title: 'Lanternfish', text: 'Small glowing fish that swim toward the surface at night to feed, then sink back by day.', detail: 'Among the most abundant fish on Earth' },
  { depth: 730, kind: 'life', emoji: '👀', title: 'Barreleye', text: 'It has a transparent, fluid-filled head, and tube-shaped eyes that can swivel to look up through it.', detail: 'Size: roughly 15 cm' },
  { depth: 820, kind: 'life', emoji: '🐋', title: 'Sperm whales', text: 'Champion divers that hunt squid and can descend beyond 1,000 m on a single breath.', detail: 'Their clicks are among the loudest animal sounds' },
  { depth: 900, kind: 'life', emoji: '🦇', title: 'Vampire squid', text: 'Neither a true squid nor an octopus. It thrives where oxygen is very scarce and eats drifting debris.', detail: 'Turns its webbed arms inside out when threatened' },
  { depth: 1000, kind: 'ocean', emoji: '🔊', title: 'The sound channel', text: 'Around this depth, in much of the ocean, sound gets trapped in a layer and can travel thousands of kilometers.', detail: 'Called the SOFAR channel; its depth varies with latitude' },
  { depth: 1100, kind: 'life', emoji: '🦑', title: 'Giant squid', text: 'Eyes as large as dinner plates help it spot faint glows in the dark.', detail: 'First filmed alive in its deep habitat in 2012' },
  { depth: 1280, kind: 'life', emoji: '🐢', title: 'Leatherback turtle', text: 'The largest living turtle has been tracked diving to around 1,280 m, though it breathes air at the surface.', detail: 'A flexible shell helps it cope with pressure' },
  { depth: 1400, kind: 'life', emoji: '🦈', title: 'Goblin shark', text: 'A rarely seen pink shark whose jaws shoot forward to snatch prey.', detail: 'Its long snout carries electricity-sensing pores' },
  { depth: 1600, kind: 'ocean', emoji: '❄️', title: 'Marine snow', text: 'A constant drift of dead plankton, droppings and mucus from above. It feeds much of the deep sea.', detail: 'Some flakes take weeks to reach the floor' },
  { depth: 1800, kind: 'life', emoji: '🪳', title: 'Giant isopod', text: 'A relative of woodlice that can grow longer than 30 cm and survive months or even years between meals.', detail: 'An example of deep-sea gigantism' },
  { depth: 2000, kind: 'life', emoji: '🐙', title: 'Dumbo octopus', text: 'Flaps ear-like fins to glide above the seafloor, and usually swallows its prey whole.', detail: 'Some species live far deeper than this' },
  { depth: 2250, kind: 'life', emoji: '〰️', title: 'Gulper eel', text: 'An enormous loose mouth balloons open to engulf prey. A glowing organ tips its whip-like tail.', detail: 'Also called the pelican eel' },
  { depth: 2500, kind: 'life', emoji: '🪱', title: 'Giant tube worms', text: 'They have no mouth or gut. Bacteria inside them turn vent chemicals into food.', detail: 'Vent life was discovered near the Galápagos in 1977' },
  { depth: 2750, kind: 'life', emoji: '🎣', title: 'Anglerfish', text: 'A glowing lure on its head attracts prey in total darkness.', detail: 'In some species the tiny male fuses to the female' },
  { depth: 2992, kind: 'life', emoji: '🐳', title: 'Deepest mammal dive', text: 'A Cuvier’s beaked whale was recorded diving to about 2,992 m.', detail: 'Reported from satellite tag data in 2014' },
  { depth: 3400, kind: 'life', emoji: '🪼', title: 'Bioluminescent jellies', text: 'Many flash or glow to startle predators or to attract a bigger hunter to attack their attacker.', detail: 'Most deep light is blue-green' },
  { depth: 3690, kind: 'earth', emoji: '📏', title: 'Average ocean depth', text: 'This is roughly the mean depth of the global ocean. Most of Earth’s living space is down in this darkness.', detail: 'The ocean covers about 71% of the planet' },
  { depth: 3800, kind: 'wreck', emoji: '🚢', title: 'Wreck of the Titanic', text: 'The liner sank in April 1912. Its wreck lay undiscovered on the North Atlantic floor until 1985.', detail: 'Iron-eating bacteria are slowly consuming it' },
  { depth: 4300, kind: 'life', emoji: '📐', title: 'Tripod fish', text: 'Stands on three stilt-like fin rays and waits, facing the current, for food to drift into reach.', detail: 'Each fish has both male and female organs' },
  { depth: 4600, kind: 'earth', emoji: '🟤', title: 'Abyssal plains', text: 'Some of the flattest places on Earth, blanketed in fine sediment that builds up extremely slowly.', detail: 'Often only millimeters to centimeters per thousand years' },
  { depth: 4960, kind: 'earth', emoji: '🌋', title: 'Deepest known vents', text: 'In the Cayman Trough, the Beebe vent field blasts out mineral-rich fluid at around 400 °C.', detail: 'Pressure keeps the water from boiling normally' },
  { depth: 5200, kind: 'life', emoji: '🥒', title: 'Sea cucumbers', text: 'Often the most conspicuous animals on the deep seafloor, swallowing mud and digesting the food in it.', detail: 'Deep-sea “sea pigs” walk on tube-like legs' },
  { depth: 5500, kind: 'earth', emoji: '🪨', title: 'Metal nodules', text: 'Potato-sized lumps rich in manganese, nickel and cobalt litter parts of the abyss.', detail: 'They grow only millimeters per million years' },
  { depth: 6500, kind: 'human', emoji: '🔦', title: 'Alvin’s depth rating', text: 'The research submersible Alvin, in service since 1964, is now certified to carry three people to 6,500 m.', detail: 'It explored the Titanic wreck in 1986' },
  { depth: 7190, kind: 'earth', emoji: '🗺️', title: 'Java Trench', text: 'About the deepest point of the Indian Ocean, where one tectonic plate dives beneath another.', detail: 'Also called the Sunda Trench' },
  { depth: 7500, kind: 'life', emoji: '🦐', title: 'Amphipods', text: 'Shrimp-like scavengers that swarm over any food that sinks into a trench.', detail: 'Some are found at the very bottom of the ocean' },
  { depth: 8000, kind: 'life', emoji: '🐟', title: 'Mariana snailfish', text: 'A soft, pale, scaleless fish and a top predator of the trench around this depth.', detail: 'Molecules in its cells help proteins resist pressure' },
  { depth: 8336, kind: 'life', emoji: '🎥', title: 'Deepest fish filmed', text: 'A young snailfish was recorded at about 8,336 m in the Izu–Ogasawara Trench off Japan.', detail: 'Filmed in 2022 by a baited camera lander' },
  { depth: 8400, kind: 'earth', emoji: '🌎', title: 'Puerto Rico Trench', text: 'Its floor is around this depth, the deepest region of the Atlantic Ocean.', detail: 'Lies at a boundary between two tectonic plates' },
  { depth: 8849, kind: 'earth', emoji: '🏔️', title: 'An Everest deep', text: 'Set Mount Everest on the seafloor here and its summit would just reach the surface.', detail: 'Everest stands about 8,849 m above sea level' },
  { depth: 10600, kind: 'life', emoji: '🦠', title: 'Xenophyophores', text: 'Giant single-celled organisms, some visible to the naked eye, live in the Mariana Trench.', detail: 'Reported from about this depth in 2011' },
  { depth: 10800, kind: 'earth', emoji: '🌐', title: 'Horizon Deep', text: 'The bottom of the Tonga Trench, about this deep, is the second-deepest known point in the ocean.', detail: 'The deepest point in the Southern Hemisphere' },
  { depth: 10900, kind: 'human', emoji: '🧭', title: 'Challenger Deep', text: 'In 1960 Jacques Piccard and Don Walsh first reached it in the Trieste. James Cameron dove there solo in 2012.', detail: 'Deepest known point: roughly 10,935 m' },
]

// Piecewise-linear interpolation over [depth, value] pairs.
function between(stops, d) {
  for (let i = 1; i < stops.length; i++) {
    if (d <= stops[i][0]) {
      const [d0, v0] = stops[i - 1]
      const [d1, v1] = stops[i]
      return v0 + (v1 - v0) * ((d - d0) / (d1 - d0))
    }
  }
  return stops.at(-1)[1]
}

// Typical tropical western Pacific profile; real water varies by place and season.
const TEMPS = [[0, 28], [100, 24], [200, 16], [500, 8], [1000, 4.5], [2000, 2.3], [4000, 1.5], [6000, 1.6], [MAX_DEPTH, 2.5]]
export const temperatureAt = (d) => between(TEMPS, d)

/** Total pressure in atmospheres: about one more for every 10 m of seawater. */
export const pressureAt = (d) => 1 + d / 10.06

/** Share of surface sunlight in very clear water (about 1% remains at 200 m). */
export function sunlightAt(d) {
  if (d >= 1000) return 'None'
  const pct = 100 * Math.exp(-d / 43.4)
  if (pct >= 1) return `${Math.round(pct)}%`
  return pct >= 0.01 ? `${pct.toFixed(2)}%` : '<0.01%'
}

const STOPS = [[0, [86, 190, 235]], [200, [34, 120, 190]], [1000, [14, 48, 110]], [4000, [8, 20, 55]], [MAX_DEPTH, [2, 4, 16]]]
export function colorAt(d) {
  for (let i = 1; i < STOPS.length; i++) {
    if (d <= STOPS[i][0]) {
      const [d0, c0] = STOPS[i - 1]
      const [d1, c1] = STOPS[i]
      const t = (d - d0) / (d1 - d0)
      return `rgb(${c0.map((v, k) => Math.round(v + (c1[k] - v) * t)).join(',')})`
    }
  }
  return 'rgb(2,4,16)'
}
