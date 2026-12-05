// Pure data: no JSX, so the age calculator can be run and tested in plain Node.
// `era` is the generation whose childhood the memory belongs to most. It is never shown to players.
// Memory questions: answers run from most familiar to least familiar (3, 2, 1, 0 dots).
// Choice questions ("which one?") have no era. Instead each answer says how typical it is of each
// generation, from 0 to 1, in the order [Gen Alpha, Gen Z, Millennials, Gen X, Baby Boomers].

export const CATEGORIES = {
  tech: 'Old Technology',
  music: 'Music & Entertainment',
  toys: 'Childhood Toys',
  tv: 'Television & Cartoons',
  net: 'Internet Culture',
  school: 'School Memories',
  food: 'Food & Snacks',
  gaming: 'Gaming',
  comms: 'Communication',
  life: 'Everyday Life',
}

export const DEFAULT_HINT = 'If it never crossed your life, pick “No idea.”'

// A second sentence and three quick memory clues for each question.
const DETAILS = {
  'first-mobile': { detail: 'Most people remember its ringtone, its color and exactly how it felt in the hand.', clues: ['Ringtones', 'Phone charm', 'Prepaid credit'] },
  'phone-age': { detail: 'It usually came with a long list of rules about the bill.', clues: ['First number', 'First contact', 'House rules'] },
  'first-social': { detail: 'Choosing that first profile photo took far longer than anyone would admit.', clues: ['Friend requests', 'Profile photo', 'Username'] },
  'most-used': { detail: 'Your screen time report knows the answer, even if you would rather not check.', clues: ['Notifications', 'Endless scroll', 'Group chats'] },
  'new-songs': { detail: 'The way a song reached you often says a lot about when you grew up.', clues: ['Chart countdown', 'Mix folder', 'Viral clip'] },
  'status': { detail: 'Years later, the memories feature brings them back to haunt you.', clues: ['Likes', 'Pokes', 'Wall posts'] },
  'stories': { detail: 'Checking who had viewed it was half of the fun.', clues: ['Polls', 'Close friends', '24 hours'] },
  'challenges': { detail: 'The adults were not always as impressed as you hoped.', clues: ['Copy the moves', 'Hashtags', 'Retakes'] },
  'walkman': { detail: 'You knew exactly how long to hold the rewind button to find your song.', clues: ['Side A and B', 'Fresh batteries', 'Clipped to a belt'] },
  'rotary': { detail: 'One wrong digit near the end meant starting the whole number again.', clues: ['Curly cord', 'Heavy handset', 'Hallway table'] },
  'floppy': { detail: 'A sticker label, a crossed-out name, and the fear of a clicking drive.', clues: ['Disk labels', 'Write protect tab', 'Please insert disk'] },
  'film-camera': { detail: 'You thought twice before pressing the button, because every shot cost something.', clues: ['Film rolls', 'Photo lab', 'Red-eye'] },
  'vinyl': { detail: 'The cover art was big enough to study for the length of the whole album.', clues: ['Sleeve notes', 'Scratches', 'Turntable'] },
  'burn-cd': { detail: 'You named the disc with a marker and hoped it would not skip in the car.', clues: ['Blank discs', 'Marker pen', 'Skip protection'] },
  'mp3': { detail: 'Choosing which songs to delete to make room was a serious decision.', clues: ['Shuffle mode', 'Charging cable', 'Song limit'] },
  'dance-clips': { detail: 'The same few seconds played so often that your family knew them too.', clues: ['Phone tripod', 'Slow-motion practice', 'Duets'] },
  'yoyo-tops': { detail: 'A lucky favorite stayed in your pocket and was never wagered.', clues: ['Chalk circles', 'String wraps', 'Street rules'] },
  'virtual-pet': { detail: 'Someone at home sometimes had to babysit it while you were away.', clues: ['Three buttons', 'Pixel face', 'Hungry beeps'] },
  'spinner': { detail: 'Timing whose spun the longest was a perfectly normal way to spend a break.', clues: ['Metal bearings', 'Desk tricks', 'Confiscated'] },
  'pop-it': { detail: 'Flip it over and every bubble was ready to be pressed again.', clues: ['Rainbow colors', 'Backpack clip', 'Quiet clicks'] },
  'antenna': { detail: 'A slight turn could swap a snowy screen for a clear face, or the other way round.', clues: ['Static', 'Rooftop pole', 'Channel dial'] },
  'saturday': { detail: 'You woke earlier than on any school day and guarded the best seat.', clues: ['Cereal bowl', 'Theme songs', 'TV listings'] },
  'vhs': { detail: 'Tracking lines across the picture meant the tape had been loved a little too much.', clues: ['Late fees', 'Tracking', 'Taped over'] },
  'autoplay': { detail: 'Asking whether anyone was still watching was the only thing that ever stopped it.', clues: ['Kids profile', 'Skip intro', 'Next episode'] },
  'dialup': { detail: 'And if somebody picked up the phone, your download was gone.', clues: ['Screeching tones', 'Busy line', 'Slow images'] },
  'profile-song': { detail: 'Changing the order of your favorite people could start a real argument.', clues: ['Glitter text', 'Visitor counter', 'Custom layout'] },
  'disappearing': { detail: 'A dead battery or a weekend without signal felt like a small emergency.', clues: ['Face filters', 'Seen receipts', 'Countdown icon'] },
  'ai-homework': { detail: 'The hard part became knowing what to ask, and whether the answer was right.', clues: ['Follow-up questions', 'Voice mode', 'Study help'] },
  'chalk': { detail: 'It was a chore and an honor, and your clothes showed it all afternoon.', clues: ['Chalk dust', 'Squeaky board', 'Class monitor'] },
  'overhead': { detail: 'There was always one sheet placed upside down or back to front.', clues: ['Transparencies', 'Hot lamp', 'Pull-down screen'] },
  'computer-lab': { detail: 'You were told many times not to touch the screen or change the wallpaper.', clues: ['Ball mouse', 'Typing tutor', 'Shared seats'] },
  'online-class': { detail: 'A pet or a little brother walking past could end the lesson for everyone.', clues: ['You are muted', 'Camera off', 'Shared screen'] },
  'glass-bottle': { detail: 'A careful grip mattered, because a broken bottle was money lost.', clues: ['Crate', 'Bottle caps', 'Corner shop'] },
  'powder': { detail: 'The brave ones tipped in the whole packet at once.', clues: ['Tiny packet', 'Loud crackle', 'Schoolyard myth'] },
  'prize-snack': { detail: 'Duplicates were traded at break time like serious business.', clues: ['Swaps', 'Sticker album', 'Rare one'] },
  'viral-snack': { detail: 'Finding it in a shop felt like winning something, whatever it tasted like.', clues: ['Sold out', 'Taste test', 'Empty shelves'] },
  'arcade': { detail: 'A crowd gathered whenever someone got near the top of the score table.', clues: ['Tokens', 'High score initials', 'Sticky buttons'] },
  'cartridge': { detail: 'Wiggling it in the slot was the second secret technique.', clues: ['Save battery', 'Controller cable', 'Reset button'] },
  'keypad-games': { detail: 'The battery lasted for days, so there was always time for one more round.', clues: ['Tiny screen', 'Beep tones', 'Pass the phone'] },
  'block-worlds': { detail: 'Showing a friend around your build was as exciting as making it.', clues: ['Crafting table', 'Night monsters', 'Shared servers'] },
  'letters': { detail: 'A reply could carry a photo, a pressed flower or a stamp for your collection.', clues: ['Airmail', 'Neat handwriting', 'Stamp collection'] },
  'payphone': { detail: 'The warning beep meant you had seconds to find another coin.', clues: ['Coin slot', 'Phone cards', 'Queue outside'] },
  't9': { detail: 'Every character counted, so vowels were often the first to go.', clues: ['Character limit', 'Predictive text', 'Full inbox'] },
  'voice-notes': { detail: 'Muting a busy chat overnight meant hundreds of messages by morning.', clues: ['Stickers', 'Typing dots', 'Muted chats'] },
  'paper-map': { detail: 'Asking a stranger for directions was the backup plan.', clues: ['Road atlas', 'Pencil route', 'Wrong turn'] },
  'video-store': { detail: 'You judged films almost entirely by the picture on the box.', clues: ['Membership card', 'New releases', 'Return slot'] },
  'ride-app': { detail: 'Sharing the live trip with family was simply part of getting home.', clues: ['Live map', 'Star ratings', 'Pickup pin'] },
  'tablet': { detail: 'You could find your favorite video long before you could spell its name.', clues: ['Chunky case', 'Autoplay videos', 'Screen time'] },
}

const Q = (id, category, era, title, description, subtitle, answers, hint = DEFAULT_HINT) => ({
  id, category, era, title, description, subtitle, answers: [...answers, 'No idea'], hint,
  ...DETAILS[id],
})

const CHOICE_HINT = 'Pick the one closest to your own life.'

const C = (id, category, title, description, subtitle, options, extra = {}) => ({
  id, category, type: 'choice', title, description, subtitle,
  answers: options.map(([label]) => label), typical: options.map(([, row]) => row), hint: CHOICE_HINT,
  ...DETAILS[id], ...extra,
})

export const QUESTIONS = [
  // ---------- Which one? ----------
  C('first-mobile', 'comms', 'Your very first mobile phone', 'The first one that was really yours, not one borrowed from the family.', 'Keypad or touchscreen?', [
    ['A keypad phone with buttons', [0.05, 0.35, 1, 0.9, 0.8]],
    ['A flip or slider phone', [0.02, 0.3, 0.75, 1, 0.85]],
    ['A touchscreen smartphone', [0.5, 1, 0.3, 0.1, 0.2]],
    ['I do not have my own yet', [1, 0.08, 0.02, 0.05, 0.2]],
  ], { always: true }),
  C('phone-age', 'life', 'Getting your own phone', 'Think back to the day you could finally call someone from your own number.', 'How old were you?', [
    ['Under 13', [1, 0.75, 0.15, 0.02, 0.01]],
    ['13 to 17', [0.3, 1, 0.7, 0.08, 0.02]],
    ['18 to 29', [0.02, 0.2, 0.8, 0.7, 0.08]],
    ['30 or older', [0.01, 0.02, 0.15, 0.75, 1]],
  ]),
  C('first-social', 'net', 'Your first social network', 'The first place where you made a profile, picked a picture and waited for someone to notice.', 'Facebook, Instagram or something else?', [
    ['A site older than Facebook', [0.02, 0.1, 1, 0.55, 0.15]],
    ['Facebook', [0.05, 0.45, 0.8, 1, 1]],
    ['Instagram or Snapchat', [0.25, 1, 0.35, 0.2, 0.15]],
    ['TikTok, or none yet', [1, 0.4, 0.08, 0.2, 0.4]],
  ]),
  C('most-used', 'net', 'The app you open most', 'The icon your thumb finds before you have even decided what you want to do.', 'Which one wins?', [
    ['Facebook', [0.08, 0.15, 0.55, 0.9, 1]],
    ['Instagram', [0.2, 0.95, 1, 0.4, 0.15]],
    ['TikTok or YouTube Shorts', [1, 0.95, 0.35, 0.2, 0.15]],
    ['WhatsApp or another chat app', [0.15, 0.35, 0.75, 0.95, 0.9]],
  ]),
  C('new-songs', 'music', 'Finding a trending song', 'Everyone seems to be humming it, and you want to know what it is.', 'How did you find new music as a teenager?', [
    ['Radio or music television', [0.05, 0.1, 0.45, 0.9, 1]],
    ['Downloads, CDs or shared files', [0.03, 0.3, 1, 0.5, 0.1]],
    ['Streaming playlists', [0.5, 1, 0.4, 0.08, 0.05]],
    ['Short videos', [1, 0.8, 0.08, 0.03, 0.03]],
  ]),

  // ---------- Trending and social ----------
  Q('status', 'net', 'millennial', 'Posting what you are doing as a status', 'Telling everyone you were bored, eating, or listening to a very meaningful song lyric.', 'Did you post like this?', ['Several times a day', 'Now and then', 'Saw others do it']),
  Q('stories', 'net', 'genz', 'Sharing your day in stories', 'Quick clips with stickers and polls that disappeared by tomorrow.', 'Did you grow up posting these?', ['All through my teens', 'Started a bit later', 'Mostly just watched']),
  Q('challenges', 'tv', 'alpha', 'Copying a viral challenge as a little kid', 'Seeing something on a screen and trying it in the living room before dinner.', 'Was this part of your early childhood?', ['All the time', 'Once or twice', 'Only saw younger kids']),

  // ---------- Old Technology ----------
  Q('walkman', 'tech', 'genx', 'Walkman and a mixtape', 'Foam headphones, a pencil to rewind the tape, and one album you played to death.', 'Did you carry one?', ['Knew it well', 'Carried one', 'Only the name']),
  Q('rotary', 'tech', 'boomer', 'The rotary dial telephone', 'Put a finger in the hole, spin the wheel, wait for it to roll back, and repeat for every digit.', 'Did you ever dial on one?', ['Used it at home', 'Tried it a few times', 'Only seen it in films']),
  Q('floppy', 'tech', 'millennial', 'Saving to a floppy disk', 'A square of plastic that held one school project, if you were careful with it.', 'Did you save files on one?', ['All the time', 'A few times', 'Only know the save icon']),
  Q('film-camera', 'tech', 'genx', 'Waiting for photos to be developed', 'Twenty-four shots on a roll, and a week before you found out your thumb was in half of them.', 'Did you use film cameras?', ['Many rolls of it', 'Now and then', 'Heard stories']),

  // ---------- Music & Entertainment ----------
  Q('vinyl', 'music', 'boomer', 'Dropping the needle on a record', 'Lowering the arm gently, hearing the crackle, and getting up to flip to side two.', 'Was this how you first heard music?', ['It was the main way', 'We had a few', 'Only as a retro thing']),
  Q('burn-cd', 'music', 'millennial', 'Music CDs and CD players', 'Making playlists by burning your favorite songs onto a blank CD.', 'Did you do this?', ['Did it regularly', 'Did it sometimes', 'Only know about it']),
  Q('mp3', 'music', 'millennial', 'A tiny MP3 player', 'A few hundred songs, tangled earphones, and a computer cable you could never find.', 'Did you load one up?', ['Never left home without it', 'Had one for a while', 'Seen one around']),
  Q('dance-clips', 'music', 'genz', 'Learning a dance from a short video', 'Fifteen seconds of a song, a mirrored screen, and forty tries to get the arms right.', 'Did you learn these?', ['Knew all of them', 'Tried a few', 'Only watched others']),

  // ---------- Childhood Toys ----------
  Q('yoyo-tops', 'toys', 'boomer', 'Marbles and spinning tops', 'A scratched circle in the dirt, a pocket full of glass, and rules that changed on every street.', 'Was this your playground?', ['Played every day', 'Played sometimes', 'Heard about it']),
  Q('virtual-pet', 'toys', 'millennial', 'A pet on a keychain', 'An egg-shaped gadget that beeped for food right in the middle of class.', 'Did you keep one alive?', ['Raised several', 'Had one briefly', 'Know what it was']),
  Q('spinner', 'toys', 'genz', 'Fidget spinners everywhere', 'For one strange season, every desk had something small and whirring on it.', 'Were you part of it?', ['Had a collection', 'Had one', 'Saw the craze']),
  Q('pop-it', 'toys', 'alpha', 'Popping silicone bubble toys', 'A rainbow slab of bubbles that never ran out, clipped to backpacks everywhere.', 'Was this one of your toys?', ['One of my favorites', 'Played with one', 'Seen kids with them']),

  // ---------- Television & Cartoons ----------
  Q('antenna', 'tv', 'boomer', 'Adjusting the TV antenna', 'One person on the roof, another shouting from the sofa when the picture came back.', 'Did your home do this?', ['A regular chore', 'It happened sometimes', 'Only heard about it']),
  Q('saturday', 'tv', 'genx', 'Cartoons at one fixed time', 'Miss the slot and it was gone. No replay, no pause, just next week.', 'Did you plan your day around it?', ['Every single week', 'Quite often', 'Know the idea']),
  Q('vhs', 'tv', 'millennial', 'Rewinding the video tape', 'Renting a movie for the weekend and rewinding it before you took it back.', 'Does this sound familiar?', ['Very familiar', 'Did it a few times', 'Only seen the tapes']),
  Q('autoplay', 'tv', 'alpha', 'Picking your own profile with a cartoon face', 'Endless episodes on demand, and a countdown that started the next one for you.', 'Did you grow up this way?', ['Since I was tiny', 'Later in childhood', 'Only as a grown-up thing']),

  // ---------- Internet Culture ----------
  Q('dialup', 'net', 'millennial', 'Internet dial-up sounds', 'That strange connection sound before the internet finally started working.', 'Do you remember it?', ['Used it regularly', 'Remember it clearly', 'Heard about it']),
  Q('profile-song', 'net', 'millennial', 'Decorating your first social profile', 'Choosing a background, a song that autoplayed, and agonizing over your top friends.', 'Did you build one?', ['Spent hours on it', 'Made a simple one', 'Heard about it']),
  Q('disappearing', 'net', 'genz', 'Photos that vanish and streaks to keep', 'Sending a blurry ceiling picture just so a number would not reset to zero.', 'Did you keep streaks going?', ['Guarded them closely', 'Had a few', 'Know what they are']),
  Q('ai-homework', 'net', 'alpha', 'Asking an AI to explain your homework', 'Typing or speaking a question and getting a patient answer at any hour of the day.', 'Was this part of your school years?', ['Part of daily school life', 'Only near the end', 'Only used it as an adult']),

  // ---------- School Memories ----------
  Q('chalk', 'school', 'boomer', 'Cleaning the blackboard dusters', 'Banging two erasers together outside until you disappeared in a white cloud.', 'Was this your job at school?', ['Did it many times', 'Once or twice', 'Only heard of it']),
  Q('overhead', 'school', 'genx', 'The overhead projector', 'A humming lamp, see-through sheets, and a teacher with marker all over one hand.', 'Did you learn this way?', ['In most classes', 'In some classes', 'Saw one in a corner']),
  Q('computer-lab', 'school', 'millennial', 'Computer lab day', 'Beige monitors, a typing tutor, and the thrill of finishing early to play a game.', 'Did you have this?', ['A weekly highlight', 'A few lessons', 'Heard about it']),
  Q('online-class', 'school', 'alpha', 'Primary school through a webcam', 'A grid of tiny faces, someone forgetting to unmute, and pajamas under the desk.', 'Were you a young pupil online?', ['Yes, as a young child', 'As a teenager', 'Only watched others do it']),

  // ---------- Food & Snacks ----------
  Q('glass-bottle', 'food', 'boomer', 'Returning glass bottles for coins', 'Carrying the empties back to the shop and spending the refund before you got home.', 'Did you do the bottle run?', ['Many times', 'A few times', 'Heard about it']),
  Q('powder', 'food', 'genx', 'Fizzy candy that crackled on your tongue', 'A tiny packet, a loud mouth, and a rumor that mixing it with soda was dangerous.', 'Did you try it back then?', ['A childhood staple', 'Had it sometimes', 'Know of it']),
  Q('prize-snack', 'food', 'millennial', 'Collecting the toy inside the snack', 'Choosing the packet by feel, hoping for the one card or figure you were missing.', 'Did you collect them?', ['Chased the full set', 'Kept a few', 'Saw others do it']),
  Q('viral-snack', 'food', 'alpha', 'Begging for a snack seen in a video', 'A drink or candy that sold out everywhere because a creator held it up on camera.', 'Did you want it badly as a kid?', ['Many times', 'Once or twice', 'Only saw the fuss']),

  // ---------- Gaming ----------
  Q('arcade', 'gaming', 'genx', 'A coin on the arcade cabinet', 'Placing your coin on the edge of the screen to claim the next turn.', 'Did you queue like this?', ['A true regular', 'Went a few times', 'Seen it in films']),
  Q('cartridge', 'gaming', 'genx', 'Video game cartridges', 'Blowing into cartridges and hoping the game would finally start.', 'Does this sound familiar?', ['Absolutely', 'Used to play them', 'Know what they are']),
  Q('keypad-games', 'gaming', 'millennial', 'Playing games on a keypad phone', 'Small screens, physical buttons, and hours of playing simple mobile games.', 'Did you play them?', ['Played all the time', 'Played sometimes', 'Only remember seeing them']),
  Q('block-worlds', 'gaming', 'genz', 'Building worlds out of blocks', 'Punching a tree, hiding from the first night, and a dirt house you were proud of.', 'Did you grow up building?', ['Thousands of hours', 'Played for a while', 'Watched others play']),

  // ---------- Communication ----------
  Q('letters', 'comms', 'boomer', 'Writing letters to a pen friend', 'A thin sheet of paper, a careful stamp, and weeks of checking the mailbox.', 'Did you write like this?', ['Kept it up for years', 'Wrote a few', 'Only know the idea']),
  Q('payphone', 'comms', 'genx', 'Calling home from a payphone', 'Counting coins, talking fast, and memorizing every important number by heart.', 'Did you use payphones?', ['Often', 'A few times', 'Only seen the booths']),
  Q('t9', 'comms', 'millennial', 'Texting by tapping number keys', 'Pressing 7 four times for one letter and fitting a whole story into one message.', 'Could you type without looking?', ['With my eyes closed', 'Slowly but surely', 'Heard about it']),
  Q('voice-notes', 'comms', 'genz', 'Group chats full of voice notes and reactions', 'Planning an entire weekend in memes, stickers and three-minute audio clips.', 'Was this how you grew up chatting?', ['Since my school days', 'Picked it up young', 'Only as an adult']),

  // ---------- Everyday Life ----------
  Q('paper-map', 'life', 'boomer', 'Navigating with a folding paper map', 'Arguing in the front seat about which way is up, then never folding it back correctly.', 'Did you travel this way?', ['Always did', 'Sometimes', 'Seen one used']),
  Q('video-store', 'life', 'millennial', 'Friday night at the rental store', 'Walking the aisles for an hour and finding the one film you wanted already gone.', 'Was this your weekend?', ['A weekly ritual', 'Went now and then', 'Heard about it']),
  Q('ride-app', 'life', 'genz', 'Tracking your ride on a phone', 'Watching a little car crawl across the map instead of standing at the roadside waving.', 'Was this normal when you were growing up?', ['Normal for my teens', 'Started in my late teens', 'Arrived when I was grown']),
  Q('tablet', 'life', 'alpha', 'A tablet before you could read', 'Swiping through games and videos while the adults finished their dinner.', 'Was this your early childhood?', ['Definitely', 'A little', 'Only saw younger kids']),
]
