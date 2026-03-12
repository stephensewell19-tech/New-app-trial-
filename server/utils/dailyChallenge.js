const { v4: uuidv4 } = require('uuid');

// Daily Challenge generates a unique puzzle each day
// Players get a fixed set of letters and must form the highest-scoring words

const CHALLENGE_TYPES = [
  {
    type: 'word_cascade',
    name: 'Word Cascade',
    description: 'Form as many words as possible from the given letters. Longer words score exponentially more!',
    generate: () => {
      const vowels = 'AEIOU';
      const consonants = 'BCDFGHJKLMNPQRSTVWXYZ';
      const letters = [];
      // 4 vowels, 6 consonants
      for (let i = 0; i < 4; i++) {
        letters.push(vowels[Math.floor(Math.random() * vowels.length)]);
      }
      for (let i = 0; i < 6; i++) {
        letters.push(consonants[Math.floor(Math.random() * consonants.length)]);
      }
      return {
        letters: letters.sort(() => Math.random() - 0.5),
        timeLimit: 180, // 3 minutes
        minWordLength: 3
      };
    }
  },
  {
    type: 'golden_word',
    name: 'Golden Word',
    description: 'Find the longest possible word using the given letters. The golden word uses all letters!',
    generate: () => {
      const seeds = [
        'SPRINGTIME', 'ADVENTURE', 'CHOCOLATE', 'TELEPHONE', 'LANDSCAPE',
        'BEAUTIFUL', 'DANGEROUS', 'ELABORATE', 'FIREWORKS', 'GENERATOR',
        'HIGHLIGHT', 'IMPORTANT', 'JELLYFISH', 'KNOWLEDGE', 'LIBRARIAN',
        'MOONLIGHT', 'NIGHTMARE', 'OPERATING', 'PAINTING', 'QUESTIONS',
        'REASONING', 'SENSATION', 'TRANSFORM', 'UNIVERSAL', 'WATERFALL'
      ];
      const seed = seeds[Math.floor(Math.random() * seeds.length)];
      return {
        letters: seed.split('').sort(() => Math.random() - 0.5),
        timeLimit: 300, // 5 minutes
        minWordLength: 3,
        goldenWord: seed
      };
    }
  },
  {
    type: 'speed_forge',
    name: 'Speed Forge',
    description: 'Race against the clock! Form words as fast as possible. Each word adds time!',
    generate: () => {
      const vowels = 'AEIOU';
      const consonants = 'BCDFGHLMNPRST';
      const letters = [];
      for (let i = 0; i < 5; i++) {
        letters.push(vowels[Math.floor(Math.random() * vowels.length)]);
      }
      for (let i = 0; i < 8; i++) {
        letters.push(consonants[Math.floor(Math.random() * consonants.length)]);
      }
      return {
        letters: letters.sort(() => Math.random() - 0.5),
        timeLimit: 60, // Start with 60 seconds
        bonusTimePerWord: 10, // +10 seconds per valid word
        minWordLength: 3
      };
    }
  }
];

function generateDailyChallenge() {
  // Use date as seed for consistent daily challenge
  const today = new Date();
  const dayIndex = today.getDate() % CHALLENGE_TYPES.length;
  const challengeType = CHALLENGE_TYPES[dayIndex];

  const challenge = challengeType.generate();

  return {
    id: uuidv4(),
    date: today.toISOString().split('T')[0],
    type: challengeType.type,
    name: challengeType.name,
    description: challengeType.description,
    ...challenge,
    submissions: []
  };
}

module.exports = { generateDailyChallenge };
