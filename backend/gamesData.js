const WORD_BANK = [
  // Easy-ish (tricky spelling or uncommon)
  { id: 1, word: "CIPHER" },
  { id: 2, word: "ENIGMA" },
  { id: 3, word: "BINARY" },
  { id: 4, word: "MATRIX" },
  { id: 5, word: "DECODE" },
  { id: 6, word: "ANCHOR" },
  { id: 7, word: "PRISM" },
  { id: 8, word: "QUARTZ" },
  { id: 9, word: "VORTEX" },
  { id: 10, word: "SPHINX" },
  // Medium
  { id: 11, word: "NEBULA" },
  { id: 12, word: "ZENITH" },
  { id: 13, word: "DRAGON" },
  { id: 14, word: "RIDDLE" },
  { id: 15, word: "SHADOW" },
  { id: 16, word: "KNIGHT" },
  { id: 17, word: "PUZZLE" },
  { id: 18, word: "RAVEN" },
  { id: 19, word: "STORM" },
  { id: 20, word: "FLAME" },
  // Harder
  { id: 21, word: "WRAITH" },
  { id: 22, word: "GLYPH" },
  { id: 23, word: "CRYPT" },
  { id: 24, word: "SIGIL" },
  { id: 25, word: "RUNE" },
  { id: 26, word: "HELIX" },
  { id: 27, word: "MYSTIC" },
  { id: 28, word: "ORACLE" },
  { id: 29, word: "ARCANE" },
  { id: 30, word: "ABYSS" },
  // Tricky
  { id: 31, word: "LABYRINTH" },
  { id: 32, word: "ALCHEMY" },
  { id: 33, word: "PARADOX" },
  { id: 34, word: "ECLIPSE" },
  { id: 35, word: "PHANTOM" },
  { id: 36, word: "GARGOYLE" },
  { id: 37, word: "SCEPTER" },
  { id: 38, word: "SERPENT" },
  { id: 39, word: "MIRAGE" },
  { id: 40, word: "CHIMERA" },
  // Very hard (long or uncommon words)
  { id: 41, word: "OBELISK" },
  { id: 42, word: "HIERARCH" },
  { id: 43, word: "CRUCIBLE" },
  { id: 44, word: "TALISMAN" },
  { id: 45, word: "MONOLITH" },
  { id: 46, word: "SENTINEL" },
  { id: 47, word: "OBSIDIAN" },
  { id: 48, word: "CHRYSALIS" },
  { id: 49, word: "SPECTRE" },
  { id: 50, word: "REVENANT" },
  { id: 51, word: "CATALYST" },
  { id: 52, word: "PINNACLE" },
  { id: 53, word: "SOLSTICE" },
  { id: 54, word: "THEOREM" },
  { id: 55, word: "NEXUS" },
  { id: 56, word: "BEACON" },
  { id: 57, word: "TEMPEST" },
  { id: 58, word: "BASTION" },
  { id: 59, word: "VERTEX" },
  { id: 60, word: "ZENITH" },
];

const CIPHER_MESSAGES = [
  { id: 1, plain: "ATTACK AT DAWN", shift: 3 },
  { id: 2, plain: "HIDDEN TREASURE", shift: 7 },
  { id: 3, plain: "SECRET CODE", shift: 5 },
  { id: 4, plain: "ESCAPE ROOM", shift: 13 },
  { id: 5, plain: "PUZZLE MASTER", shift: 4 },
  { id: 6, plain: "ANCIENT CIPHER", shift: 9 },
  { id: 7, plain: "CRYPTIC HUNT", shift: 11 },
  { id: 8, plain: "DIGITAL REALM", shift: 6 },
  { id: 9, plain: "QUANTUM LEAP", shift: 8 },
  { id: 10, plain: "SHADOW AGENT", shift: 2 },
  // New messages - varying difficulty
  { id: 11, plain: "BREAK THE WALL", shift: 14 },
  { id: 12, plain: "DARK KNIGHT RISES", shift: 17 },
  { id: 13, plain: "FIND THE KEY", shift: 22 },
  { id: 14, plain: "SILENT WITNESS", shift: 19 },
  { id: 15, plain: "CODE BREAKER", shift: 10 },
  { id: 16, plain: "GHOST PROTOCOL", shift: 15 },
  { id: 17, plain: "MISSION COMPLETE", shift: 12 },
  { id: 18, plain: "NIGHT WATCH", shift: 21 },
  { id: 19, plain: "OPEN SESAME", shift: 1 },
  { id: 20, plain: "ZERO HOUR", shift: 25 },
  { id: 21, plain: "RED HERRING", shift: 16 },
  { id: 22, plain: "FINAL ANSWER", shift: 20 },
  { id: 23, plain: "DEEP STATE", shift: 18 },
  { id: 24, plain: "IRON CURTAIN", shift: 23 },
  { id: 25, plain: "BLIND SPOT", shift: 24 },
  { id: 26, plain: "DOUBLE CROSS", shift: 7 },
  { id: 27, plain: "SILVER BULLET", shift: 11 },
  { id: 28, plain: "SMOKE SCREEN", shift: 4 },
  { id: 29, plain: "TROJAN HORSE", shift: 9 },
  { id: 30, plain: "WILD GOOSE CHASE", shift: 13 },
];

const PATTERNS = {
  INFINITY: {
    id: "INFINITY",
    coords: ["J10", "B10", "E5", "I1", "B1", "J9"],
    riddleText:
      "I am the product of the smallest two prime numbers that add up to 10, multiplied by the number of sides in a heptagon. What two-digit number am I?",
    answer: "63",
    patternNumber: "444",
    displayName: "Question 1",
    hints: [
      "Start from the end, then reduce.",
      "Small letter, big move.",
      "Halfway point — consider doubling.",
      "Almost maximum — shift backward.",
      "Keep it minimal.",
      "Near the edge — subtract one."
    ]
  },
  LIGHTNING_BOLT: {
    id: "LIGHTNING_BOLT",
    coords: ["A6", "E1", "F5", "J3", "E9", "D6"],
    riddleText:
      "I am the product of the first four Fibonacci numbers, divided by the sum of all single-digit prime numbers. What two-digit number am I?",
    answer: "42",
    patternNumber: "222",
    displayName: "Question 2",
    hints: [
      "Beginning stretched forward.",
      "Tiny shift only.",
      "Middle — square it.",
      "End compressed.",
      "Jump close to boundary.",
      "Balanced move."
    ]
  },
  S: {
    id: "S",
    coords: ["A7", "B2", "D3", "F8", "H9", "J1"],
    riddleText:
      "I am the sum of all faces on a die, reduced to a single digit, then multiplied by a perfect square that is half of the smallest two-digit perfect square. What two-digit number am I?",
    answer: "36",
    patternNumber: "111",
    displayName: "Question 3",
    hints: [
      "Start high.",
      "Double the small.",
      "Add and move.",
      "Large leap.",
      "Almost full scale.",
      "Maximum with minimal shift."
    ]
  },
  M: {
    id: "M",
    coords: ["J2", "B2", "E5", "B8", "J8", "J3"],
    riddleText:
      "I am the number of degrees in a regular hexagon, minus the atomic number of carbon. What two-digit number am I?",
    answer: "54",
    patternNumber: "333",
    displayName: "Question 4",
    hints: [
      "Top reduced slightly.",
      "Small doubled.",
      "Center — mirror it.",
      "Small with big stretch.",
      "Near maximum.",
      "End trimmed."
    ]
  },
};

// Secret Puzzle: Chain of clues where each answer leads to the next
// These are designed to require contextual/physical knowledge - not AI-solvable
const SECRET_PUZZLE_CHAINS = [
  // Chain A: The Alchemist's Trail
  {
    id: "chain_a",
    steps: [
      {
        id: "a1",
        clue: "I am the metal that matches the color of anger, but I rust in the rain. What element am I?",
        answer: "IRON",
        type: "text",
      },
      {
        id: "a2",
        clue: "If you take IRON and combine it with the mythical stone that grants immortal life, you might try to create gold. Whose stone is this? (First name only)",
        answer: "NICOLAS",
        type: "text",
      },
      {
        id: "a3",
        clue: "NICOLAS left a legacy in Paris, but let's look to the stars. The 'Red Planet' shares the rusty nature of Iron. By what Roman god's name is it known?",
        answer: "MARS",
        type: "text",
      },
      {
        id: "a4",
        clue: "MARS was the roman god of war. His Greek counterpart gave his name to a phobia of panic and fear. What is the name of this Greek god?",
        answer: "ARES",
        type: "text",
      },
      {
        id: "a5",
        clue: "ARES fought in many battles, but the zodiac sign that bears his symbol rules the first house. Which astrological sign is this?",
        answer: "ARIES",
        type: "text",
      },
    ],
  },
  // Chain B: The Cipher's Shadow
  {
    id: "chain_b",
    steps: [
      {
        id: "b1",
        clue: "I am the language of computers, speaking only in two distinct tones. What am I?",
        answer: "BINARY",
        type: "text",
      },
      {
        id: "b2",
        clue: "Translate '01001000' from BINARY to ASCII. You get a single uppercase letter. Which letter?",
        answer: "H",
        type: "text",
      },
      {
        id: "b3",
        clue: "A is the first letter of a famous cryptographer who broke the Enigma. What is his last name?",
        answer: "TURING",
        type: "text",
      },
      {
        id: "b4",
        clue: "The TURING test measures machine intelligence. But humans measure their own intelligence using an acronym that begins with 'I'. What is the two-letter acronym?",
        answer: "IQ",
        type: "text",
      },
      {
        id: "b5",
        clue: "An average IQ is typically defined as what exact 3-digit number?",
        answer: "100",
        type: "number",
      },
    ],
  },
  // Chain C: The Time Weaver
  {
    id: "chain_c",
    steps: [
      {
        id: "c1",
        clue: "I run but never walk, I have a mouth but never talk, I have a bed but never sleep. What am I?",
        answer: "RIVER",
        type: "text",
      },
      {
        id: "c2",
        clue: "The longest RIVER on Earth flows north through Africa. What is its name?",
        answer: "NILE",
        type: "text",
      },
      {
        id: "c3",
        clue: "The ancient civilization that thrived along the NILE built massive structures for their pharaohs. What are these structures called?",
        answer: "PYRAMIDS",
        type: "text",
      },
      {
        id: "c4",
        clue: "The design of PYRAMIDS converges at a single point at the top. In geometry, what is the term for the highest singular point of a shape?",
        answer: "APEX",
        type: "text",
      },
      {
        id: "c5",
        clue: "An APEX predator has no natural enemies. Which apex predator of the ocean is known as the 'Great White'?",
        answer: "SHARK",
        type: "text",
      },
    ],
  },
  // Chain D: The Master's Painting
  {
    id: "chain_d",
    steps: [
      {
        id: "d1",
        clue: "I am a famous painting stolen from the Louvre in 1911. What is my name? (Two words)",
        answer: "MONA LISA",
        type: "text",
      },
      {
        id: "d2",
        clue: "The creator of the MONA LISA was a true Renaissance man. What was his first name?",
        answer: "LEONARDO",
        type: "text",
      },
      {
        id: "d3",
        clue: "LEONARDO is also the name of a hero in a half-shell who leads a group of teenage mutants. What weapon does he wield?",
        answer: "KATANA",
        type: "text",
      },
      {
        id: "d4",
        clue: "A KATANA is traditionally forged in which Asian country?",
        answer: "JAPAN",
        type: "text",
      },
      {
        id: "d5",
        clue: "JAPAN is known as the Land of the Rising [blank]. Complete the phrase.",
        answer: "SUN",
        type: "text",
      },
    ],
  },
];

module.exports = {
  WORD_BANK,
  CIPHER_MESSAGES,
  PATTERNS,
  SECRET_PUZZLE_CHAINS,
};
