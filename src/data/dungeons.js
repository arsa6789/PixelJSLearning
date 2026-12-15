/* ============================================================
   Dungeon content — one delve per world, plus the rune-lock
   coding trials that open each treasure vault. All original
   prose and puzzles written for JavaScript Adventure.
   ============================================================ */

const RUNE_META = {
  'rune-starter-village': { difficulty: 'beginner', topics: ['variables'] },
  'rune-number-mountains': { difficulty: 'beginner', topics: ['numbers'] },
  'rune-logic-forest': { difficulty: 'beginner', topics: ['conditions'] },
  'rune-array-ocean': { difficulty: 'beginner', topics: ['arrays'] },
  'rune-looping-desert': { difficulty: 'intermediate', topics: ['loops'] },
  'rune-function-kingdom': { difficulty: 'intermediate', topics: ['functions'] },
  'rune-event-city': { difficulty: 'intermediate', topics: ['functions', 'events'] },
  'rune-dom-castle': { difficulty: 'beginner', topics: ['strings'] },
  'rune-object-academy': { difficulty: 'intermediate', topics: ['objects'] },
  'rune-final-realm': { difficulty: 'advanced', topics: ['errors', 'validation'] },
};

function rune(config) {
  const meta = RUNE_META[config.id] || {};
  return {
    kind: 'challenge',
    difficulty: meta.difficulty || 'beginner',
    topics: meta.topics || ['variables'],
    xp: 25,
    coins: 12,
    ...config,
  };
}

export const DUNGEONS = {
  'starter-village': {
    id: 'dungeon-starter-village',
    name: 'The Bellroot Cellar',
    theme: 'cellar',
    art: '/assets/environments/dungeon-cellar.png',
    entrance: { x: 150, y: 610 },
    lore: 'Under the well, old bell ropes coil around the roots. Something small has been ringing the wrong notes down here, and the village would like its quiet back.',
    monsterType: 'slime',
    monsters: ['slime', 'bat', 'slime', 'bat'],
    reward: { xp: 70, coins: 35 },
    relic: { id: 'relic-bellroot', name: 'Bellroot Clapper' },
    rune: rune({
      id: 'rune-starter-village',
      worldId: 'starter-village',
      title: 'The Bellroot Rune',
      brief: 'Wake the cellar bell by storing its state in a variable and logging it.',
      story: 'A stone bell hangs above the vault. Its rune asks for one honest word: awake.',
      instructions: ['Create a variable called ring.', 'Set ring to the string "awake".', 'Log ring to the console.'],
      expected: 'ring equals "awake" and the console shows awake.',
      starter: '// Wake the cellar bell\n',
      tests: [
        { type: 'expr', expr: 'ring', equals: 'awake', label: 'ring is the word "awake"' },
        { type: 'log', equals: 'awake', label: 'The console shows awake' },
        { type: 'sourceIncludes', includes: ['console.log'], label: 'The value is logged' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: ['Use let (or const) followed by a name.', 'let ring = "awake";', 'Then console.log(ring);'],
    }),
  },
  'number-mountains': {
    id: 'dungeon-number-mountains',
    name: 'The Ledger Cavern',
    theme: 'cavern',
    art: '/assets/environments/dungeon-cavern.png',
    entrance: { x: 185, y: 600 },
    lore: 'An old counting house fell into the mountain centuries ago. Its ledger stones still demand perfect arithmetic before they turn.',
    monsterType: 'wisp',
    monsters: ['wisp', 'bat', 'wisp', 'slime'],
    reward: { xp: 80, coins: 38 },
    relic: { id: 'relic-ledger', name: 'Ledger of Small Sums' },
    rune: rune({
      id: 'rune-number-mountains',
      worldId: 'number-mountains',
      title: 'The Ledger Rune',
      brief: 'The ledger wants the product of seven and six, stored in a variable called steps.',
      story: 'Seven switches, six lamps each. The mountain likes its sums folded neatly.',
      instructions: ['Store a multiplication in a variable called steps.', 'The result must be 42.', 'Log steps to the console.'],
      expected: 'steps equals 42 and the console shows 42.',
      starter: '// Count the switches\n',
      tests: [
        { type: 'expr', expr: 'steps', equals: 42, label: 'steps equals 42' },
        { type: 'log', equals: '42', label: 'The console shows 42' },
        { type: 'sourceIncludes', includes: ['*'], label: 'Multiplication is written in code' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: ['The multiplication operator is *.', 'let steps = 7 * 6;', 'Then console.log(steps);'],
    }),
  },
  'logic-forest': {
    id: 'dungeon-logic-forest',
    name: 'The Forked Burrow',
    theme: 'cavern',
    art: '/assets/environments/dungeon-cavern.png',
    entrance: { x: 165, y: 610 },
    lore: 'Two tunnels, one lantern, and a door that refuses to open for guesswork. The burrow only listens to a clear condition.',
    monsterType: 'slime',
    monsters: ['slime', 'wisp', 'slime', 'bat'],
    reward: { xp: 80, coins: 38 },
    relic: { id: 'relic-fork', name: 'Forked Lantern' },
    rune: rune({
      id: 'rune-logic-forest',
      worldId: 'logic-forest',
      title: 'The Forked Rune',
      brief: 'Light the lantern only when three is greater than two.',
      story: 'The burrow’s door is a question. Answer it with an if statement, not a shrug.',
      instructions: ['Compare 3 and 2 and store the result in a variable called torch.', 'Use an if statement to log "lit" when torch is true.'],
      expected: 'torch is true and the console shows lit.',
      starter: '// Ask the burrow a question\n',
      tests: [
        { type: 'expr', expr: 'torch', equals: true, label: 'torch is true' },
        { type: 'log', equals: 'lit', label: 'The console shows lit' },
        { type: 'sourceIncludes', includes: ['if'], label: 'An if statement chooses the path' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: ['Start with const torch = 3 > 2;', 'Then write if (torch) { ... }', 'Inside the braces, console.log("lit");'],
    }),
  },
  'array-ocean': {
    id: 'dungeon-array-ocean',
    name: 'The Tidehold Grotto',
    theme: 'grotto',
    art: '/assets/environments/dungeon-grotto.png',
    entrance: { x: 110, y: 640 },
    lore: 'At low tide a cargo hold appears beneath the cliffs. Every crate is numbered by position, and the tide will not wait for a guess.',
    monsterType: 'crab',
    monsters: ['crab', 'slime', 'crab', 'bat'],
    reward: { xp: 85, coins: 42 },
    relic: { id: 'relic-tidekey', name: 'Tidehold Key' },
    rune: rune({
      id: 'rune-array-ocean',
      worldId: 'array-ocean',
      title: 'The Tidehold Rune',
      brief: 'Fetch the second crate from a list of three and prove the hold is intact.',
      story: 'The grotto keeps its cargo in a strict order. The rune asks for the item at index 1.',
      instructions: ['Create an array called hold with the items "rope", "lantern" and "map".', 'Log hold[1] to the console.'],
      expected: 'hold has 3 items, hold[1] is "lantern", and lantern is logged.',
      starter: '// Load the cargo hold\n',
      tests: [
        { type: 'expr', expr: 'hold[1]', equals: 'lantern', label: 'The second crate is a lantern' },
        { type: 'expr', expr: 'hold.length', equals: 3, label: 'The hold has three crates' },
        { type: 'log', equals: 'lantern', label: 'The console shows lantern' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: ['Arrays are written inside square brackets.', 'const hold = ["rope", "lantern", "map"];', 'Counting starts at 0, so log hold[1].'],
    }),
  },
  'looping-desert': {
    id: 'dungeon-looping-desert',
    name: 'The Sunken Archive',
    theme: 'tomb',
    art: '/assets/environments/dungeon-tomb.png',
    entrance: { x: 245, y: 610 },
    lore: 'A library swallowed by dunes still hums below the sand. Its archivists copied the same line four times — and the rune wants a loop instead.',
    monsterType: 'scarab',
    monsters: ['scarab', 'scarab', 'bat', 'wisp'],
    reward: { xp: 90, coins: 45 },
    relic: { id: 'relic-sunarchive', name: 'Sun Archive Seal' },
    rune: rune({
      id: 'rune-looping-desert',
      worldId: 'looping-desert',
      title: 'The Archive Rune',
      brief: 'Add every number from 1 to 4 with a loop and print the total.',
      story: 'Four archive steps. One repeated instruction. The sand respects a for loop.',
      instructions: ['Create total starting at 0.', 'Use a for loop from 1 to 4, adding each number to total.', 'Log total.'],
      expected: 'total is 10 and the console shows 10.',
      starter: 'let total = 0;\n// Repeat the addition\n',
      tests: [
        { type: 'expr', expr: 'total', equals: 10, label: 'total is 10' },
        { type: 'log', equals: '10', label: 'The console shows 10' },
        { type: 'sourceIncludes', includes: ['for'], label: 'A for loop repeats the work' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: ['for (let i = 1; i <= 4; i++) { ... }', 'Inside the loop write total += i;', 'Log total after the loop finishes.'],
    }),
  },
  'function-kingdom': {
    id: 'dungeon-function-kingdom',
    name: 'The Spell Foundry',
    theme: 'keep',
    art: '/assets/environments/dungeon-keep.png',
    entrance: { x: 185, y: 610 },
    lore: 'Beneath the castle, old spells are still bottled on a production line. The vault rune wants one reusable spell, not two copied ones.',
    monsterType: 'imp',
    monsters: ['imp', 'bat', 'imp', 'golem'],
    reward: { xp: 90, coins: 45 },
    relic: { id: 'relic-foundry', name: 'Foundry Bottle' },
    rune: rune({
      id: 'rune-function-kingdom',
      worldId: 'function-kingdom',
      title: 'The Foundry Rune',
      brief: 'Write a reusable double() spell and prove it works on seven.',
      story: 'The foundry will lend its vault key to anyone who can bottle a calculation.',
      instructions: ['Define a function called double that returns its argument multiplied by 2.', 'Log double(7).'],
      expected: 'double(7) returns 14 and the console shows 14.',
      starter: '// Bottle the doubling spell\n',
      tests: [
        { type: 'expr', expr: 'double(7)', equals: 14, label: 'double(7) returns 14' },
        { type: 'log', equals: '14', label: 'The console shows 14' },
        { type: 'sourceIncludes', includes: ['function', 'return'], label: 'A function returns a value' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: ['function double(n) { ... }', 'Inside, return n * 2;', 'Then console.log(double(7));'],
    }),
  },
  'event-city': {
    id: 'dungeon-event-city',
    name: 'The Signal Undercroft',
    theme: 'cellar',
    art: '/assets/environments/dungeon-cellar.png',
    entrance: { x: 165, y: 610 },
    lore: 'The city’s first switchboard is buried under the square. Its brass bells still ring when a message is assembled properly.',
    monsterType: 'imp',
    monsters: ['imp', 'slime', 'imp', 'bat'],
    reward: { xp: 95, coins: 48 },
    relic: { id: 'relic-switchboard', name: 'First Switchboard Bell' },
    rune: rune({
      id: 'rune-event-city',
      worldId: 'event-city',
      title: 'The Signal Rune',
      brief: 'Build a reusable greeting for the switchboard operator.',
      story: 'A signal is only useful if it can carry a name. Bottle the greeting.',
      instructions: ['Write a function called announce that accepts a name.', 'It should return "Hello, " + name + "!".', 'Log announce("Mira").'],
      expected: 'announce("Mira") returns "Hello, Mira!" and that greeting is logged.',
      starter: '// Wire the greeting bell\n',
      tests: [
        { type: 'expr', expr: 'announce("Mira")', equals: 'Hello, Mira!', label: 'announce("Mira") returns the greeting' },
        { type: 'log', equals: 'Hello, Mira!', label: 'The console shows the greeting' },
        { type: 'sourceIncludes', includes: ['function'], label: 'A function carries the signal' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: ['Use function announce(name) { ... }', 'Return a string built with +.', 'Then log announce("Mira").'],
    }),
  },
  'dom-castle': {
    id: 'dungeon-dom-castle',
    name: 'The Banner Vault',
    theme: 'keep',
    art: '/assets/environments/dungeon-keep.png',
    entrance: { x: 185, y: 610 },
    lore: 'The castle keeps its oldest banner rolled in a stone vault. The rune remembers the exact words the castle must speak again.',
    monsterType: 'bat',
    monsters: ['bat', 'golem', 'bat', 'imp'],
    reward: { xp: 100, coins: 52 },
    relic: { id: 'relic-banner', name: 'Thread of the First Banner' },
    rune: rune({
      id: 'rune-dom-castle',
      worldId: 'dom-castle',
      title: 'The Banner Rune',
      brief: 'Store the vault inscription in a variable and log it word for word.',
      story: 'A banner is a page with a memory. Give the vault its sentence back.',
      instructions: ['Create a variable called banner.', 'Set it to "The Vault Remembers".', 'Log banner.'],
      expected: 'banner is exactly "The Vault Remembers" and is logged.',
      starter: '// Restore the vault banner\n',
      tests: [
        { type: 'expr', expr: 'banner', equals: 'The Vault Remembers', label: 'The banner text is restored' },
        { type: 'log', equals: 'The Vault Remembers', label: 'The console shows the restored banner' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: ['Use const banner = "...";', 'Mind the capital letters and the space.', 'Then console.log(banner);'],
    }),
  },
  'object-academy': {
    id: 'dungeon-object-academy',
    name: 'The Property Athenaeum',
    theme: 'keep',
    art: '/assets/environments/dungeon-keep.png',
    entrance: { x: 185, y: 610 },
    lore: 'The academy’s oldest reading room catalogues ideas instead of books. Each relic is described by properties, and the vault wants a proper character sheet.',
    monsterType: 'wisp',
    monsters: ['wisp', 'golem', 'wisp', 'imp'],
    reward: { xp: 105, coins: 55 },
    relic: { id: 'relic-athenaeum', name: 'Athenaeum Bookmark' },
    rune: rune({
      id: 'rune-object-academy',
      worldId: 'object-academy',
      title: 'The Athenaeum Rune',
      brief: 'Describe the Moon Key as an object with a name and a power, then read its properties.',
      story: 'An object is a character sheet. The vault will not open for a nameless thing.',
      instructions: ['Create an object called relic.', 'Give it name "Moon Key" and power 12.', 'Log relic.name and relic.power together.'],
      expected: 'relic.name is "Moon Key", relic.power is 12, and the console shows Moon Key 12.',
      starter: '// Write the relic’s character sheet\n',
      tests: [
        { type: 'expr', expr: 'relic.name', equals: 'Moon Key', label: 'The relic is named Moon Key' },
        { type: 'expr', expr: 'relic.power', equals: 12, label: 'The relic has power 12' },
        { type: 'log', equals: 'Moon Key 12', label: 'The console reads the properties' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: ['Objects use braces and key: value pairs.', 'const relic = { name: "Moon Key", power: 12 };', 'Log relic.name + " " + relic.power;'],
    }),
  },
  'final-realm': {
    id: 'dungeon-final-realm',
    name: 'The Last Ledger',
    theme: 'tomb',
    art: '/assets/environments/dungeon-tomb.png',
    entrance: { x: 185, y: 605 },
    lore: 'Beyond the last gate is a ledger of every error ever thrown. It keeps one final page for a hero who can catch what goes wrong.',
    monsterType: 'golem',
    monsters: ['golem', 'golem', 'imp', 'wisp'],
    reward: { xp: 120, coins: 65 },
    relic: { id: 'relic-lastledger', name: 'Last Ledger Page' },
    rune: rune({
      id: 'rune-final-realm',
      worldId: 'final-realm',
      title: 'The Last Rune',
      brief: 'Guard the gate: reject an empty name with a thrown error and welcome a real one.',
      story: 'The ledger is not afraid of mistakes. It is afraid of mistakes nobody catches.',
      instructions: ['Write a function openGate(name).', 'If name is empty, throw new Error("Name too short").', 'Otherwise return "Welcome, " + name.'],
      expected: 'openGate("Robin") returns "Welcome, Robin" and openGate("") throws "Name too short".',
      starter: '// Guard the last gate\n',
      tests: [
        { type: 'expr', expr: 'openGate("Robin")', equals: 'Welcome, Robin', label: 'A real name is welcomed' },
        { type: 'expr', expr: '(() => { try { openGate(""); return "no"; } catch (e) { return e.message; } })()', equals: 'Name too short', label: 'An empty name throws the right error' },
        { type: 'sourceIncludes', includes: ['throw'], label: 'throw guards the gate' },
        { type: 'noError', label: 'Normal calls run without errors' },
      ],
      hints: ['Check the name inside the function before returning.', 'if (!name) { throw new Error("Name too short"); }', 'Return "Welcome, " + name after the guard.'],
    }),
  },
};

export const MONSTER_TYPES = {
  slime: { name: 'Cellar Slime', hp: 2, xp: 10, coins: 4, speed: 52, aggro: 150, radius: 110 },
  bat: { name: 'Dust Bat', hp: 2, xp: 12, coins: 5, speed: 74, aggro: 175, radius: 135 },
  crab: { name: 'Cargo Crab', hp: 2, xp: 12, coins: 5, speed: 58, aggro: 145, radius: 105 },
  scarab: { name: 'Sand Scarab', hp: 2, xp: 12, coins: 5, speed: 64, aggro: 155, radius: 115 },
  wisp: { name: 'Rune Wisp', hp: 3, xp: 15, coins: 6, speed: 70, aggro: 190, radius: 145 },
  imp: { name: 'Signal Imp', hp: 3, xp: 16, coins: 6, speed: 78, aggro: 185, radius: 140 },
  golem: { name: 'Ledger Golem', hp: 4, xp: 22, coins: 8, speed: 42, aggro: 165, radius: 135 },
};

/* Roaming monster camps per world. The engine nudges any camp that lands on a
   painted solid into open ground, so these are start points rather than exact
   collision contracts. */
export const ROAMERS = {
  'starter-village': [
    { type: 'slime', x: 225, y: 640 },
    { type: 'bat', x: 1000, y: 558 },
    { type: 'slime', x: 762, y: 616 },
  ],
  'number-mountains': [
    { type: 'wisp', x: 300, y: 650 },
    { type: 'bat', x: 882, y: 620 },
    { type: 'slime', x: 1040, y: 528 },
  ],
  'logic-forest': [
    { type: 'slime', x: 250, y: 640 },
    { type: 'wisp', x: 980, y: 600 },
    { type: 'bat', x: 620, y: 520 },
  ],
  'array-ocean': [
    { type: 'crab', x: 240, y: 640 },
    { type: 'slime', x: 950, y: 612 },
    { type: 'crab', x: 700, y: 545 },
  ],
  'looping-desert': [
    { type: 'scarab', x: 255, y: 642 },
    { type: 'wisp', x: 980, y: 600 },
    { type: 'scarab', x: 700, y: 548 },
  ],
  'function-kingdom': [
    { type: 'imp', x: 220, y: 642 },
    { type: 'bat', x: 982, y: 610 },
    { type: 'imp', x: 700, y: 548 },
  ],
  'event-city': [
    { type: 'imp', x: 245, y: 640 },
    { type: 'slime', x: 960, y: 612 },
    { type: 'imp', x: 700, y: 548 },
  ],
  'dom-castle': [
    { type: 'bat', x: 225, y: 640 },
    { type: 'golem', x: 980, y: 610 },
    { type: 'bat', x: 700, y: 548 },
  ],
  'object-academy': [
    { type: 'wisp', x: 245, y: 642 },
    { type: 'golem', x: 960, y: 610 },
    { type: 'wisp', x: 700, y: 550 },
  ],
  'final-realm': [
    { type: 'golem', x: 230, y: 642 },
    { type: 'imp', x: 980, y: 600 },
    { type: 'wisp', x: 700, y: 548 },
  ],
};

export function dungeonForWorld(worldId) {
  return DUNGEONS[worldId] || null;
}

export function runeChallengeForWorld(worldId) {
  return DUNGEONS[worldId]?.rune || null;
}

export function roamersForWorld(worldId) {
  return ROAMERS[worldId] || [];
}

/* Shared dungeon room. Walls are engine collision; the painted background is
   atmosphere only. The gate sits in the opening at y=330. */
export const DUNGEON_ROOM = {
  bounds: { left: 92, right: 1188, top: 132, bottom: 690 },
  start: { x: 640, y: 650 },
  exit: { x: 1120, y: 646 },
  gate: { x: 640, y: 356, w: 112, h: 74 },
  chest: { x: 640, y: 218 },
  monsterSpots: [
    { x: 300, y: 602 },
    { x: 980, y: 602 },
    { x: 420, y: 470 },
    { x: 860, y: 470 },
  ],
  walls: [
    { x: 0, y: 0, w: 1280, h: 132 },
    { x: 0, y: 0, w: 92, h: 720 },
    { x: 1188, y: 0, w: 92, h: 720 },
    { x: 92, y: 330, w: 470, h: 54 },
    { x: 718, y: 330, w: 470, h: 54 },
    { x: 210, y: 132, w: 70, h: 200 },
    { x: 1000, y: 132, w: 70, h: 200 },
    { x: 340, y: 520, w: 96, h: 54 },
    { x: 844, y: 520, w: 96, h: 54 },
  ],
};
