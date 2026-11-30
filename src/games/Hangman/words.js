// Every word has a question that describes it, grouped by category.
export const CATEGORIES = {
  'Animals': {
    dragon: 'Which legendary beast breathes fire?',
    penguin: 'Which bird swims well but cannot fly?',
    giraffe: 'Which animal has the longest neck?',
    butterfly: 'Which insect starts life as a caterpillar?',
    dolphin: 'Which clever sea mammal is known for leaping and clicking?',
    octopus: 'Which sea creature has eight arms?',
    leopard: 'Which spotted big cat likes to rest in trees?',
    hamster: 'Which small pet stuffs food into its cheeks?',
    peacock: 'Which bird fans out a colourful tail?',
    kangaroo: 'Which animal hops and carries its baby in a pouch?',
  },
  'Places': {
    planet: 'What do we call a world that circles a star?',
    garden: 'Where do you grow flowers beside a house?',
    jungle: 'Which thick tropical forest is full of vines?',
    island: 'What is land surrounded by water called?',
    castle: 'Where did kings live behind walls and a moat?',
    volcano: 'Which mountain can erupt with lava?',
    mountain: 'What is a very high landform with a peak?',
    desert: 'Which dry land gets very little rain?',
    harbour: 'Where do ships shelter and dock?',
    village: 'What is a community smaller than a town?',
  },
  'Objects': {
    rocket: 'What blasts off to carry astronauts into space?',
    compass: 'Which tool points you north?',
    lantern: 'Which portable lamp has a case around its light?',
    diamond: 'Which gem is famous for being very hard?',
    blanket: 'What keeps you warm in bed?',
    telescope: 'What do you use to look at distant stars?',
    keyboard: 'What do you type on?',
    umbrella: 'What do you open to stay dry in the rain?',
    backpack: 'Which bag do you carry on your shoulders?',
    hourglass: 'Which timer uses falling sand?',
  },
  'Adventure': {
    puzzle: 'What is a game or problem you solve piece by piece?',
    wizard: 'Who casts spells, often with a staff?',
    pirate: 'Who sails the seas looking for loot?',
    mystery: 'What is something unexplained that begs to be solved?',
    monster: 'Which scary creature might hide under the bed?',
    journey: 'What is a long trip from one place to another?',
    adventure: 'What is an exciting and daring experience called?',
    treasure: 'What lies where X marks the spot?',
    voyage: 'What is a long trip by sea or through space?',
    knight: 'Who wears armour and serves a king or queen?',
  },
  'Everyday things': {
    harvest: 'What is the gathering of ripe crops called?',
    thunder: 'What rumbles after a flash of lightning?',
    whisper: 'What is a very quiet way of speaking?',
    orchestra: 'Which large group of musicians follows a conductor?',
    chocolate: 'Which sweet treat is made from cocoa?',
    breakfast: 'What is the first meal of the day?',
    weekend: 'What do we call Saturday and Sunday together?',
    rainbow: 'What arc of colours appears after rain?',
    birthday: 'Which day do you celebrate with candles on a cake?',
    holiday: 'What is a day or trip off from work or school?',
  },
}

const ALL = Object.entries(CATEGORIES).flatMap(([category, words]) => Object.entries(words).map(([word, question]) => ({ word, question, category })))

/** A random word with its category and question, never the same word twice in a row. */
export function pickWord(previous) {
  const choices = ALL.filter((entry) => entry.word !== previous)
  return choices[Math.floor(Math.random() * choices.length)]
}
