export type Card = {
  id: number;
  name: string;
  year: number;
  note: string;
  era: string;
  kymUrl: string;
};

type Raw = [string, string, string, string];

const RAW: Raw[] = [
  ['Dancing Baby','1996','The looping 3D baby became an early viral email and web phenomenon.','90s web'],
  ['All Your Base Are Belong to Us','2000','A mistranslated line from Zero Wing spread across forums and Flash animations.','Early web'],
  ['Bert Is Evil','1999','A surreal Photoshop series placing Sesame Street’s Bert in ominous historical scenes.','Early web'],
  ['Hamster Dance','1998','A rapidly looping page of dancing hamsters set to a sped-up tune.','Early web'],
  ['The Star Wars Kid','2002','A homemade lightsaber video became one of the web’s first major viral clips.','Early web'],
  ['Badger Badger Badger','2003','Flash animation featuring looping badgers, mushrooms and a snake.','Flash era'],
  ['Numa Numa','2004','Gary Brolsma lip-syncing to “Dragostea Din Tei”.','Flash era'],
  ['Leeroy Jenkins','2005','A World of Warcraft raid charge became shorthand for glorious recklessness.','Flash era'],
  ['Chuck Norris Facts','2005','Hyperbolic one-liners about the unstoppable action star.','Forums'],
  ['Chocolate Rain','2007','Tay Zonday’s deep-voiced viral song and its unforgettable delivery.','YouTube'],
  ['Rickroll','2007','The bait-and-switch link that sends people to Rick Astley’s “Never Gonna Give You Up”.','YouTube'],
  ['Dramatic Chipmunk','2007','A prairie dog’s sudden dramatic turn, often paired with a sting.','YouTube'],
  ['Leave Britney Alone','2007','An emotional webcam plea became a landmark viral reaction video.','YouTube'],
  ['Charlie Bit My Finger','2007','A toddler bites his brother’s finger; the reaction became iconic.','YouTube'],
  ['Keyboard Cat','2007','A cat “playing” keyboard became the internet’s go-to outro gag.','YouTube'],
  ['I Can Has Cheezburger?','2007','A cat photo with deliberately broken English helped define LOLcats.','LOLcats'],
  ['Advice Dog','2008','A rainbow colour-wheel dog with absurd advice captions.','Image macros'],
  ['Fail / Epic Fail','2008','The FAIL stamp became a universal reaction to spectacular mistakes.','Image macros'],
  ['Rage Comics / Rage Guy','2008','MS Paint faces and four-panel comics about everyday frustrations.','Rage era'],
  ['Forever Alone','2009','A hand-drawn face expressing loneliness and social rejection.','Rage era'],
  ['Trollface','2008','The grinning face became the symbol of internet trolling.','Rage era'],
  ['Philosoraptor','2008','A velociraptor asks pseudo-deep questions.','Image macros'],
  ['Socially Awkward Penguin','2009','A penguin image macro about painfully awkward social moments.','Image macros'],
  ['Success Kid','2007','A toddler’s tiny fist pump became a template for small victories.','Image macros'],
  ['Bad Luck Brian','2012','A school portrait paired with increasingly unfortunate outcomes.','Image macros'],
  ['Scumbag Steve','2011','A sideways cap and a selfish, inconsiderate punchline.','Image macros'],
  ['Overly Attached Girlfriend','2012','A wide-eyed parody of an intensely clingy partner.','Image macros'],
  ['Grumpy Cat','2012','A permanently displeased-looking cat became a reaction icon.','Animals'],
  ['Doge','2013','A Shiba Inu surrounded by colourful Comic Sans phrases like “such wow”.','Animals'],
  ['What People Think I Do / What I Really Do','2012','A six-panel format contrasting perceptions of a job or identity.','Image macros'],
  ['One Does Not Simply','2011','Boromir explains that a task is not as easy as it sounds.','Reaction macros'],
  ['Y U NO Guy','2010','A furious stick figure demands an explanation.','Rage era'],
  ['Me Gusta','2010','A strange smiling face for oddly satisfying or embarrassing situations.','Rage era'],
  ['The Most Interesting Man in the World','2006','“I don’t always…” became a versatile ironic boast.','Image macros'],
  ['Ermahgerd','2012','An excited reaction to books, nostalgia or anything delightful.','Image macros'],
  ['Condescending Wonka','2011','Willy Wonka delivers a smug, sarcastic response.','Image macros'],
  ['Ancient Aliens','2010','Giorgio Tsoukalos gestures at an outlandish explanation.','Image macros'],
  ['Gangnam Style','2012','The horse-riding dance and music video became a global viral event.','YouTube'],
  ['Harlem Shake','2013','A quiet scene erupts into chaotic dancing after a beat drop.','YouTube'],
  ['Damn Daniel','2016','A friend repeatedly praises Daniel’s white Vans.','Viral video'],
  ['What Are Those?','2015','A Vine callout mocking someone’s shoes.','Vine'],
  ['Deez Nuts','2015','A prank punchline that unexpectedly became a viral catchphrase.','Vine'],
  ['Why You Always Lyin’','2015','A Vine song parody calling out someone’s obvious lie.','Vine'],
  ['Cash Me Ousside','2016','A Dr. Phil appearance became a catchphrase and reaction format.','TV / viral'],
  ['Arthur Fist','2016','Arthur’s clenched fist became a compact image of restrained anger.','Reaction image'],
  ['Dat Boi','2016','A frog riding a unicycle, announced with “here come dat boi”.','Weird web'],
  ['Pepe the Frog','2008','A comic character evolved into a huge and varied reaction-image language.','Reaction image'],
  ['Rare Pepe','2015','Scarce or surreal Pepe image variants traded as collectible internet art.','Weird web'],
  ['This Is Fine','2013','A calm dog sits in a burning room insisting everything is fine.','Webcomic'],
  ['Distracted Boyfriend','2017','A stock photo became a template for competing priorities.','Image macros'],
  ['Roll Safe','2016','A man taps his temple to illustrate questionable “logic”.','Reaction image'],
  ['Mocking SpongeBob','2017','Alternating capitalisation conveys a mocking imitation.','TV reaction'],
  ['Expanding Brain','2017','A sequence of increasingly cosmic brains ranks ideas by absurdity.','Image macros'],
  ['Is This a Pigeon?','2011','An anime character mistakes a butterfly for a pigeon.','Anime reaction'],
  ['Surprised Pikachu','2018','Pikachu’s shocked face reacts to an entirely predictable outcome.','Gaming'],
  ['Change My Mind','2018','A man at a folding table invites people to challenge a hot take.','Image macros'],
  ['Big Chungus','2018','A chubby Bugs Bunny screenshot became an intentionally absurd meme.','Gaming / absurd'],
  ['Ugandan Knuckles','2018','A low-poly game avatar repeated catchphrases in VRChat.','Gaming'],
  ['Wojak / Feels Guy','2010','A simple line-drawn face became a broad language for internet emotions.','Forums'],
  ['Doomer','2018','A bleak, cigarette-smoking Wojak archetype.','Wojak era'],
  ['Yes Chad','2019','A stoic, hyper-masculine face used as an approving counterpoint.','Wojak era'],
  ['Stonks','2019','A suited figure and a misspelled stock-market pun.','Deep-fried / absurd'],
  ['Woman Yelling at Cat','2019','A reality-TV argument juxtaposed with a confused cat at dinner.','Image macros'],
  ['Nobody: Absolutely Nobody:','2018','A setup for something hilariously unsolicited or unnecessary.','Caption format'],
  ['Ight Imma Head Out','2018','SpongeBob prepares to leave an uncomfortable situation.','TV reaction'],
  ['The Rock Eyebrow Raise','2019','A raised eyebrow reaction image for suspicion or disbelief.','Reaction image'],
  [' coffin dance','2020','Ghanaian pallbearers dancing became a punchline for impending failure.','Pandemic era'],
  ['Among Us Sus','2020','“Sus” and the crewmate silhouette spread far beyond the game.','Gaming'],
  ['Amogus','2021','A deliberately mangled, surreal mutation of Among Us imagery.','Surreal'],
  ['Trade Offer','2021','A character proposes an obviously lopsided exchange.','Gaming'],
  ['Bernie Sanders Mittens','2021','A bundled-up Bernie at the inauguration became a Photoshop staple.','Current events'],
  ['Sheesh','2021','A drawn-out exclamation used to hype something impressive.','TikTok'],
  ['Tell me without telling me','2021','A prompt to reveal something without explicitly stating it.','TikTok'],
  ['NPC livestreams','2023','Creators repeat robotic gestures and phrases in response to gifts.','TikTok'],
  ['Girl Dinner','2023','A playful label for an improvised snack-based meal.','TikTok'],
  ['Roman Empire','2023','A trend asking how often someone thinks about the Roman Empire.','TikTok'],
  ['Barbenheimer','2023','The simultaneous release of Barbie and Oppenheimer inspired a mash-up phenomenon.','Film / internet'],
  ['Skibidi Toilet','2023','A surreal animated YouTube series became a Gen Alpha reference point.','YouTube'],
  ['Ohio','2022','“Only in Ohio” became shorthand for bizarre, cursed situations.','Gen Z'],
  ['Rizz','2022','A shortened form of charisma became a viral term for romantic charm.','Gen Z'],
  ['Fanum Tax','2023','A streamer catchphrase for taking a friend’s food entered meme vocabulary.','Streaming'],
  ['Mewing','2023','A jawline pose and silent gesture spread through short-form video.','TikTok'],
  ['Gigachad','2017','A hyper-idealised edited portrait became an archetype of confidence.','Wojak era'],
  ['Chill Guy','2023','A relaxed cartoon dog-man became shorthand for unbothered energy.','TikTok'],
  ['Hawk Tuah','2024','A street-interview soundbite became a viral catchphrase.','Viral video'],
  ['Very Demure, Very Mindful','2024','A TikTok phrase parodying understated, self-aware presentation.','TikTok'],
  ['Brat Summer','2024','A lime-green album aesthetic and attitude became a cultural meme.','Music / internet'],
  ['Italian Brainrot','2025','AI-generated surreal animal-object hybrids with pseudo-Italian names.','AI absurdism'],
  ['Tralalero Tralala','2025','A shark in sneakers became a defining Italian brainrot character.','AI absurdism'],
  ['Tung Tung Tung Sahur','2025','A wooden humanoid character from the Italian brainrot wave.','AI absurdism'],
  ['67 / Six Seven','2025','A cryptic number chant spread through basketball edits and short-form video.','Short-form video'],
  ['Low Taper Fade','2024','A streamer’s haircut meme became an endlessly repeated in-joke.','Streaming'],
  ['Aura Farming','2024','A performance or pose is judged by its ability to project effortless cool.','Short-form video'],
  ['Man in Finance','2024','A catchy TikTok song lists an aspirational finance-bro dating profile.','TikTok'],
  ['Corecore','2022','A style of emotionally charged, collage-like short-form edits.','TikTok'],
  ['Deep-fried memes','2015','Over-saturated, compressed, distorted images pushed to absurd extremes.','Deep-fried'],
  ['360 no-scope','2010','A gaming trick shot became a shorthand for over-the-top gamer culture.','Gaming'],
  ['MLG montage parody','2013','Quickscopes, energy drinks, air horns and absurd gamer edits.','Gaming'],
  ['420 blaze it','2010','A stoner/gamer catchphrase used in deliberately excessive edits.','Gaming'],
  ['Dorito Mountain & Dew','2012','A parody of energy-drink-fuelled gamer stereotypes.','Gaming'],
];

const SLUG_OVERRIDES: Record<string, string> = {
  'All Your Base Are Belong to Us': 'all-your-base-are-belong-to-us',
  'Bert Is Evil': 'bert-is-evil',
  'The Star Wars Kid': 'star-wars-kid',
  'I Can Has Cheezburger?': 'i-can-has-cheezburger',
  'Fail / Epic Fail': 'fail',
  'Rage Comics / Rage Guy': 'rage-guy',
  'What People Think I Do / What I Really Do': 'what-people-think-i-do-what-i-really-do',
  'One Does Not Simply': 'one-does-not-simply',
  'Y U NO Guy': 'y-u-no',
  'The Most Interesting Man in the World': 'the-most-interesting-man-in-the-world',
  'Why You Always Lyin’': 'why-you-always-lyin',
  'Cash Me Ousside': 'cash-me-ousside',
  'Is This a Pigeon?': 'is-this-a-pigeon',
  'Ugandan Knuckles': 'ugandan-knuckles',
  'Wojak / Feels Guy': 'wojak',
  'Nobody: Absolutely Nobody:': 'nobody-absolutely-nobody',
  'Ight Imma Head Out': 'ight-imma-head-out',
  'The Rock Eyebrow Raise': 'the-rock-eyebrow-raise',
  'coffin dance': 'coffin-dance',
  'Among Us Sus': 'among-us',
  'Bernie Sanders Mittens': 'bernie-sanders-mittens',
  'NPC livestreams': 'npc-streams',
  'Girl Dinner': 'girl-dinner',
  'Roman Empire': 'roman-empire',
  'Skibidi Toilet': 'skibidi-toilet',
  '67 / Six Seven': 'six-seven',
  '360 no-scope': '360-no-scope',
  '420 blaze it': '420-blaze-it',
  'Dorito Mountain & Dew': 'dorito-mountain-dew',
  'MLG montage parody': 'mlg-montage-parody',
  'Deep-fried memes': 'deep-fried-memes',
  'Chill Guy': 'my-new-character',
  'Dancing Baby': 'dancing-baby',
  'Badger Badger Badger': 'badger-badger-badger',
  'Charlie Bit My Finger': 'charlie-bit-my-finger',
  'Woman Yelling at Cat': 'woman-yelling-at-a-cat',
  'Very Demure, Very Mindful': 'very-demure-very-mindful',
  'Hawk Tuah': 'hawk-tuah',
  'Low Taper Fade': 'low-taper-fade',
  'Man in Finance': 'man-in-finance',
  'Tung Tung Tung Sahur': 'tung-tung-tung-sahur',
  'Tralalero Tralala': 'tralalero-tralala',
};

const slugify = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const DECK: Card[] = RAW.map(([rawName, year, note, era], id) => {
  const name = rawName.trim();
  const slug = SLUG_OVERRIDES[name] ?? slugify(name);
  return { id, name, year: +year, note, era, kymUrl: `https://knowyourmeme.com/memes/${slug}` };
});

export const MIN_YEAR = 1990;
export const MAX_YEAR = 2026;

export function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function canPlace(cards: Card[], c: Card, y: number): boolean {
  const older = cards.filter((x) => x.year < y);
  const newer = cards.filter((x) => x.year > y);
  const min = older.length ? Math.max(...older.map((x) => x.year)) : -Infinity;
  const max = newer.length ? Math.min(...newer.map((x) => x.year)) : Infinity;
  return c.year >= min && c.year <= max;
}
