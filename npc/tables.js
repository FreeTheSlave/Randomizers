// NPC configuration: races, demographics, ability modifiers and descriptive tables.
// Height tuples are [number of dice, die size, fixed inches].
export const DEFAULT_YEAR = 1525;
export const ABILITIES = ['Str', 'Dex', 'Con', 'Int', 'Wis', 'Chr', 'Pcp'];
export const RACES = {
  human:    { name: 'Human',    ageFactor: 1,      weightFactor: 1,    height: { male: [2,10,59], female: [2,10,53] }, modifiers: [0,0,0,0,0,0,0] },
  dwarf:    { name: 'Dwarf',    ageFactor: 3.125,  weightFactor: 1.3,  height: { male: [2,4,46],  female: [2,4,46] },  modifiers: [0,0,1,0,0,-1,0] },
  halfling: { name: 'Halfling', ageFactor: 1.5,    weightFactor: 1.1,  height: { male: [1,6,34],  female: [1,6,32] },  modifiers: [-1,1,0,0,0,0,0] },
  gnome:    { name: 'Gnome',    ageFactor: 1.875,  weightFactor: 1,    height: { male: [1,4,30],  female: [1,4,29] },  modifiers: [0,0,0,1,-1,0,0] },
  halfelf:  { name: 'Half-elf', ageFactor: 3.5,    weightFactor: .94,  height: { male: [2,8,56],  female: [2,8,51] },  modifiers: [0,0,0,0,0,0,0] },
  elf:      { name: 'Elf',      ageFactor: 10.625, weightFactor: .9,   height: { male: [2,6,53],  female: [2,6,49] },  modifiers: [0,1,-1,0,0,0,0] }
};

// Human-equivalent age brackets: [weight, [die size, offset]].
export const AGES = [
  [3,[4,13]], [8,[10,17]], [7,[10,27]], [6,[10,37]], [5,[10,47]],
  [4,[10,57]], [3,[10,67]], [2,[10,77]], [1,[14,87]]
];

export const AGE_MODIFIERS = [
  { minAge: 90, modifiers: [-4,-3,-3,2,3,0,0] },
  { minAge: 60, modifiers: [-3,-2,-2,1,2,0,0] },
  { minAge: 45, modifiers: [-1,0,-1,1,1,0,0] },
  { minAge: 0, modifiers: [0,0,0,0,0,0,0] }
];

export const STRENGTH_WEIGHT = {
  3: .766, 4: .822, 5: .870, 6: .910, 7: .942, 8: .966, 9: .982,
  10: .990, 11: 1.010, 12: 1.028, 13: 1.064, 14: 1.118,
  15: 1.190, 16: 1.280, 17: 1.388, 18: 1.514
};

export const GENDERS = ['female', 'male'];
export const HANDEDNESS = [[80,'Right'],[10,'Left'],[10,'Ambidextrous']];
export const BACKGROUNDS = [
  [6,'Enslaved'], [15,'Villager'], [15,'Servant'], [20,'Professional'],
  [6,'Scholar'], [15,'Merchant'], [15,'Warrior'], [8,'Minor nobility']
];

// Setting-neutral faiths; replace these with campaign-specific deities when desired.
export const FAITHS = [
  [15,'God of harvests'], [12,'Goddess of healing'], [11,'God of craftsmanship'],
  [10,'Goddess of hearth and home'], [9,'God of roads and trade'], [8,'God of justice'],
  [7,'Goddess of knowledge'], [6,'God of war'], [5,'Goddess of the moon'],
  [4,'God of storms'], [4,'Goddess of fate'], [3,'God of the dead'],
  [6,'No particular deity']
];

export const TRAITS = [
  'Adventurous','Affable','Aloof','Ambitious','Anxious','Argumentative','Arrogant','Artistic',
  'Attentive','Blunt','Boastful','Bold','Brash','Brave','Calculating','Calm','Careful','Careless',
  'Charitable','Cheerful','Compassionate','Competitive','Conceited','Confident','Conscientious',
  'Contrary','Courageous','Courteous','Cowardly','Crafty','Curious','Cynical','Decisive','Deferential',
  'Dependable','Diplomatic','Distractible','Distrustful','Dreamy','Easygoing','Eccentric','Envious',
  'Exacting','Excitable','Faithful','Fatalistic','Fidgety','Flamboyant','Forgiving','Frank',
  'Frugal','Generous','Gentle','Gloomy','Greedy','Grim','Guarded','Gullible','Hardworking',
  'Haughty','Headstrong','Honest','Hospitable','Humble','Imaginative','Impatient','Impulsive',
  'Indecisive','Inquisitive','Intense','Inventive','Irate','Irreverent','Jovial','Judgmental',
  'Kindhearted','Levelheaded','Loyal','Melancholic','Meticulous','Mischievous','Modest','Moody',
  'Narrow-minded','Neat','Nervous','Observant','Opinionated','Optimistic','Orderly','Outspoken',
  'Paranoid','Patient','Perceptive','Pessimistic','Playful','Pompous','Practical','Proud','Quiet',
  'Reckless','Reserved','Resourceful','Restless','Righteous','Sarcastic','Secretive','Sentimental',
  'Sincere','Skeptical','Soft-spoken','Stern','Stingy','Stoic','Stubborn','Suspicious','Thoughtful',
  'Trusting','Vain','Vindictive'
];

export const LEVELS = {
  any: [[25,1],[20,2],[15,3],[10,4],[8,5],[7,6],[6,7],[5,8],[3,9],[1,10]],
  low: [[8,1],[7,2],[5,3]],
  mid: [[8,4],[7,5],[5,6]],
  high: [[8,7],[7,8],[5,9]]
};
