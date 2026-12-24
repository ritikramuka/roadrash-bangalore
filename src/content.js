// All the jokes live here. Edit freely.
export const RIVALS = [
  { name: 'Meter-Illa Murthy', col: 0x0e6b3f, top: 0xf0b400, slogan: 'METER? WHAT METER?', weapon: 'umbrella', skill: 0.97, rage: 0.7, shirt: 0xb59a62, kurta: 0x7a2f4a, lines: ['One and half!', 'Meter is for tourists, boss.', 'Return empty only I have to come!'] },
  { name: 'Silk Board Seenu', col: 0x14543a, top: 0xf6c21c, slogan: 'BORN IN TRAFFIC', weapon: 'coconut', skill: 1.0, rage: 0.9, shirt: 0xb08d55, kurta: 0x23405e, lines: ['Signal is only a suggestion!', 'I have waited 3 hours for this.', 'Swalpa side kodi!'] },
  { name: 'Pivot Prakash', col: 0x1b4f8f, top: 0xe8e4da, slogan: 'STEALTH MODE AUTO', weapon: 'laptop', skill: 0.95, rage: 0.45, shirt: 0x2b2b33, kurta: 0x55585f, lines: ['We are disrupting you!', 'Let us take this offline.', 'Circling back!'] },
  { name: 'Landlord Lokesh', col: 0x5a1f1a, top: 0xe7a21a, slogan: '10 MONTHS DEPOSIT', weapon: 'chappal', skill: 0.93, rage: 0.85, shirt: 0xe9e4d4, kurta: 0xd8d2c0, lines: ['No overtaking after 10 PM!', 'Painting charges extra!', 'Bachelors not allowed!'] },
  { name: 'Weekend Wilson', col: 0x0f5e58, top: 0xf0b400, slogan: 'NANDI HILLS OR NOTHING', weapon: 'newspaper', skill: 0.99, rage: 0.35, shirt: 0xa88a50, kurta: 0x8a5a1c, lines: ['Sunrise is waiting!', 'Leaving at 4 AM, reaching at noon.', 'One selfie, one second.'] },
  { name: 'Jayanagar Jayamma', col: 0x186a35, top: 0xf6c21c, slogan: 'ADJUST MAADI', weapon: 'umbrella', skill: 1.02, rage: 0.8, shirt: 0xb59a62, kurta: 0x9c2348, lines: ['In my days this was all lakes!', 'Is this how you drive?', 'Eat something first, then fight.'] },
  { name: 'Surge Suresh', col: 0x202225, top: 0xf0b400, slogan: '3.2x BECAUSE CLOUDS', weapon: 'jackfruit', skill: 1.04, rage: 0.6, shirt: 0xa98c54, kurta: 0x37503a, lines: ['One drop fell. Surge!', 'Cash or cash?', 'Cancel maadi, please.'] },
];
export const WEAPONS = {
  newspaper: { label: 'Rolled Newspaper', dmg: 11, reach: 1.35, time: 0.36 },
  chappal: { label: 'Hawai Chappal', dmg: 14, reach: 1.3, time: 0.34 },
  umbrella: { label: 'Office Umbrella', dmg: 17, reach: 1.9, time: 0.46 },
  laptop: { label: 'Laptop Bag (16 inch)', dmg: 21, reach: 1.45, time: 0.5 },
  coconut: { label: 'Tender Coconut', dmg: 25, reach: 1.4, time: 0.52 },
  jackfruit: { label: 'Whole Jackfruit', dmg: 38, reach: 1.45, time: 0.68 },
};
export const PASSENGER = {
  start: ['Bhaiya, app is showing 4 minutes.', 'I have a stand-up in 10 minutes. Go!', 'Koramangala? No? Okay, just drive.'],
  hit: ['Five stars for that!', 'Tell him to raise a ticket!', 'That one was for the deposit!', 'Sakkath!', 'Merged to main!'],
  hurt: ['Ayyo!', 'My laptop is under NDA!', 'This is going in the review!', 'Yen guru idu?!'],
  crash: ['Now I will join from phone.', 'Location sent. Location is upside down.', 'Can you hear me? I am under the auto.', 'Insurance? What insurance?'],
  pothole: ['That was a lake.', 'My spine just did a pull request.', 'Mind the crater.', 'I saw groundwater.'],
  wrong: ['Wrong side? Local shortcut.', 'Oncoming! They will adjust.', 'We are not wrong. The road is.'],
  footpath: ['Footpath is the fast lane.', 'Pedestrians hate this one trick.'],
  near: ['One coat of paint closer and...', 'Scratch only. Normal.', 'Too close, too good.'],
  coffee: ['Filter coffee! Everything is clear now.', 'Decoction hit. GO.', 'By-two? No. Full.'],
  bus: ['The bus has right of way. Spiritually.'],
  cow: ['Senior citizen on the road!', 'She pays more road tax than you.'],
  slow: ['Is this the ride or the parking?', 'I can see a snail in the mirror.', 'We are being overtaken by rent.'],
  cop: ['Mama is there! Look innocent!', 'Smile and keep UPI ready.'],
  lead: ['First place! Put it on LinkedIn.', 'We are the traffic now.'],
  last: ['Even the BESCOM bill came before us.', 'Last is also a rank, technically.'],
};
export const FINISH = {
  1: ['MEETING REACHED BEFORE THE HOST', 'You crossed Bengaluru before the podcast ended. Scientists are studying you.'],
  2: ['SO CLOSE, SO KORAMANGALA', 'One place off the top. Blame the signal. Everybody does.'],
  3: ['PODIUM, WITH PARKING ISSUES', 'Respectable. Your mother has told four relatives.'],
  mid: ['STUCK BEHIND A WATER TANKER', 'Mid-table. Like most of us at 6:30 PM.'],
  last: ['CUSTOMER HAS CANCELLED', 'They walked. They got there first.'],
};
export const TIPS = [
  'Metro pillars have right of way. They have never lost.',
  'Wrong-side driving pays bonus fare. It also contains buses.',
  'Hold the horn: scooters and pedestrians will actually move.',
  'Speed breakers are unmarked for your surprise and delight.',
  'Swing when a rival is mid-swing and you snatch their weapon.',
  'Filter coffee refills when you hit rivals and dodge traffic.',
  'The footpath is legal tender in this game only.',
];
// [english, kannada/sub, bg, fg]
export const SIGNS = [
  ['PIVOT DARSHINI', 'Idli · Vada · Series A', '#7a1414', '#ffd84a'], ['KUBERNETES KIRANA', 'ಅಂಗಡಿ · Orchestrated groceries', '#0d4d8c', '#ffffff'],
  ['AGILE BAR & RESTAURANT', 'Daily stand-up. Nightly fall-down.', '#1b1b1b', '#ff5a3c'], ['SERVERLESS DOSA', 'ಮಸಾಲೆ ದೋಸೆ · Self service only', '#0f6b3a', '#fff3c4'],
  ['UNFILTERED COFFEE BAR', 'ಕಾಫಿ · Opinions free', '#4a2a16', '#ffe2b0'], ['GANESH TYRES & THERAPY', 'Puncture · Balancing · Listening', '#e0a800', '#1a1a1a'],
  ['MERGE CONFLICT MARRIAGE HALL', 'ಕಲ್ಯಾಣ ಮಂಟಪ · 2000 seats, 4 parking', '#8a1c4a', '#ffe9a8'], ['LAKE VIEW RESIDENCY', '(Lake is seasonal)', '#1f6f7a', '#ffffff'],
  ['EXIT INTERVIEW TAILORS', 'Suits altered in one notice period', '#2b2b52', '#f4f4f4'], ['HOT CHIPS & HOT TAKES', 'ಬೇಕರಿ · Since 1987', '#d4420f', '#fff6d8'],
  ['P.G. FOR ENGINEERS', 'No smoking. No guests. No hope.', '#f3f0e4', '#b01818'], ['CLOUD NINE UMBRELLAS', '99.9% uptime till 4 PM', '#234f9a', '#ffe14a'],
  ['ROOT ACCESS VEGETABLES', 'Carrot · Beetroot · sudo', '#2f7a22', '#ffffff'], ['ONE & HALF ELECTRICALS', 'ಎಲೆಕ್ಟ್ರಿಕಲ್ಸ್ · Fixed rate, never fixed', '#ffcf1a', '#14141a'],
  ['POWER CUT CAFE', 'Candlelight dinner daily, unplanned', '#231a2e', '#ffc35c'], ['SRI VENTURE CAPITAL FINANCE', 'Gold loan · Seed loan · Seed oil', '#e8e2cf', '#0a5c36'],
  ['TRAFFIC JAM & PICKLES', 'Handmade while waiting', '#a31621', '#fff0c8'], ['NOTICE PERIOD GYM', '90 days transformation', '#111417', '#c7f000'],
  ['BETA VERSION BAKERY', 'Honey cake v0.9', '#f0c4c8', '#6b1430'], ['TWO FACTOR OPTICALS', 'We see you. Twice.', '#ffffff', '#0b4ea2'],
  ['BUG FIXED PEST CONTROL', 'Works on our machine', '#3a6b1a', '#fff'], ['NAMMA BENNE CORNER', 'ನಮ್ಮ ಬೆಂಗಳೂರು · Butter first', '#f7d774', '#6b1d10'],
  ['EQUITY SAREE CENTRE', '4 year vesting, 6 yard cliff', '#6b0f5c', '#ffd9f0'], ['OFFER LETTER XEROX', 'Xerox · Lamination · Regret', '#f6f6f2', '#1432a0'],
];
export const HOARDINGS = [
  ['YOUR CAB IS 2 MINUTES AWAY', 'Since 6:10 PM', '#10131a', '#ffcf1a'], ['POTHOLE AHEAD', 'Also behind. Also here.', '#f5b800', '#15120a'],
  ['3 BHK. GATED. SERENE.', 'Only 47 km from this sign', '#0e5a4b', '#f4ecd0'], ['TODAY: 4 SEASONS', 'Carry sweater, umbrella, sunscreen, hope', '#2a5fa8', '#ffffff'],
  ['WE HIRED YOUR HOUSEMATE', 'And his landlord. Apply now.', '#e4472b', '#fff4e0'], ['ಸ್ವಲ್ಪ ಅಡ್ಜಸ್ಟ್ ಮಾಡಿ', 'Swalpa adjust maadi', '#c8102e', '#ffd400'],
  ['ROAD WORK IN PROGRESS', 'Work: no. Progress: no. Road: also no.', '#ff7a00', '#111'], ['FLYOVER COMING SOON', 'Foundation stone turns 11 this year', '#e9e5d8', '#7a1414'],
];
export const PLATES = ['KA 01 LATE', 'KA 05 1.5X', 'KA 03 OTP', 'KA 53 EMI', 'KA 51 WFH', 'KA 02 2BHK', 'KA 04 ILLA', 'KA 01 GURU'];
export const LEGS = [
  { id: 'mg', name: 'MG Road Sprint', from: 'Mahatma Gandhi Road', to: 'Halasuru', s0: 70, s1: 2700, blurb: 'Boulevard, metro pillars, and everyone late for brunch.' },
  { id: 'cmh', name: 'CMH Squeeze', from: 'Halasuru', to: 'Indiranagar 100 Feet Road', s0: 2620, s1: 4900, blurb: 'Bends, shopfronts, and one very sharp left.' },
  { id: 'omr', name: 'Old Madras Dash', from: 'Indiranagar', to: 'Tin Factory', s0: 4980, s1: 8130, blurb: 'Long, fast, and full of buses with opinions.' },
  { id: 'full', name: 'The Full Commute', from: 'MG Road', to: 'Tin Factory', s0: 70, s1: 8130, blurb: 'All 8 kilometres. Bring snacks.' },
];
export const MOODS = [
  { id: 'eve', name: '6:30 PM', sub: 'Peak hour, golden light' }, { id: 'rain', name: 'Monsoon', sub: 'One drop. Total collapse.' }, { id: 'night', name: '2 AM', sub: 'Airport drop energy' },
];

export const MODELS = [["Autorickshaw1", "IanWhittaker", "51e82b5a013e4eb182a5ba69cef13b5a"], ["Generic passenger car pack", "comrade1280", "20f9af9b8a404d5cb022ac6fe87f21f5"], ["Generic Town Bus", "own.guest", "14fe03d792914d51b6c6250b393c44fd"], ["Old Scooter", "ribitis", "5e9b5072b2224ba982366490ad5f31d9"], ["Cafe Racer", "milinam2002", "c02dec85ac0541b8ab6dd56098706b50"], ["Old Fruit Cart", "borcore", "d77e57b59be34c3ea0ee30b0b8fec82f"], ["Generic civil service vehicles pack", "comrade1280", "8ff2a13f30914932a70c7950cfa58465"]];
