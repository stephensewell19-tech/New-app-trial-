const { v4: uuidv4 } = require('uuid');
const { validateWord } = require('./dictionary');

// Tile distribution (different from Scrabble - unique to LexiClash)
const TILE_DISTRIBUTION = {
  'A': { count: 8, value: 1 }, 'B': { count: 2, value: 4 },
  'C': { count: 2, value: 3 }, 'D': { count: 4, value: 2 },
  'E': { count: 10, value: 1 }, 'F': { count: 2, value: 4 },
  'G': { count: 3, value: 3 }, 'H': { count: 2, value: 3 },
  'I': { count: 8, value: 1 }, 'J': { count: 1, value: 10 },
  'K': { count: 1, value: 6 }, 'L': { count: 4, value: 2 },
  'M': { count: 2, value: 4 }, 'N': { count: 5, value: 2 },
  'O': { count: 7, value: 1 }, 'P': { count: 2, value: 4 },
  'Q': { count: 1, value: 12 }, 'R': { count: 5, value: 1 },
  'S': { count: 5, value: 1 }, 'T': { count: 5, value: 1 },
  'U': { count: 4, value: 2 }, 'V': { count: 2, value: 5 },
  'W': { count: 2, value: 5 }, 'X': { count: 1, value: 9 },
  'Y': { count: 2, value: 3 }, 'Z': { count: 1, value: 11 },
  '*': { count: 2, value: 0 } // Wildcards
};

// LexiClash unique 15x15 board layout
// DW=Double Word, TW=Triple Word, DL=Double Letter, TL=Triple Letter
// PP=Power Play (unique!), SF=Score Freeze, TS=Tile Steal, BW=Bonus Word
const BOARD_LAYOUT = [
  ['TW','__','__','DL','__','__','__','TW','__','__','__','DL','__','__','TW'],
  ['__','DW','__','__','__','TL','__','__','__','TL','__','__','__','DW','__'],
  ['__','__','DW','__','__','__','DL','__','DL','__','__','__','DW','__','__'],
  ['DL','__','__','DW','__','__','__','PP','__','__','__','DW','__','__','DL'],
  ['__','__','__','__','DW','__','__','__','__','__','DW','__','__','__','__'],
  ['__','TL','__','__','__','TL','__','__','__','TL','__','__','__','TL','__'],
  ['__','__','DL','__','__','__','DL','__','DL','__','__','__','DL','__','__'],
  ['TW','__','__','PP','__','__','__','ST','__','__','__','PP','__','__','TW'],
  ['__','__','DL','__','__','__','DL','__','DL','__','__','__','DL','__','__'],
  ['__','TL','__','__','__','TL','__','__','__','TL','__','__','__','TL','__'],
  ['__','__','__','__','DW','__','__','__','__','__','DW','__','__','__','__'],
  ['DL','__','__','DW','__','__','__','PP','__','__','__','DW','__','__','DL'],
  ['__','__','DW','__','__','__','DL','__','DL','__','__','__','DW','__','__'],
  ['__','DW','__','__','__','TL','__','__','__','TL','__','__','__','DW','__'],
  ['TW','__','__','DL','__','__','__','TW','__','__','__','DL','__','__','TW']
];

function createBag() {
  const bag = [];
  for (const [letter, info] of Object.entries(TILE_DISTRIBUTION)) {
    for (let i = 0; i < info.count; i++) {
      bag.push({ letter, value: info.value, id: uuidv4().slice(0, 8) });
    }
  }
  // Fisher-Yates shuffle
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function createBoard() {
  const board = [];
  for (let r = 0; r < 15; r++) {
    board[r] = [];
    for (let c = 0; c < 15; c++) {
      board[r][c] = {
        tile: null,
        bonus: BOARD_LAYOUT[r][c],
        row: r,
        col: c
      };
    }
  }
  return board;
}

function drawTiles(bag, count) {
  const drawn = [];
  for (let i = 0; i < count && bag.length > 0; i++) {
    drawn.push(bag.pop());
  }
  return drawn;
}

function createGame(playerIds, settings = {}) {
  const bag = createBag();
  const racks = {};
  playerIds.forEach(id => {
    racks[id] = drawTiles(bag, 7);
  });

  const scores = {};
  playerIds.forEach(id => { scores[id] = 0; });

  return {
    id: uuidv4(),
    board: createBoard(),
    bag,
    racks,
    scores,
    turnOrder: [...playerIds],
    currentTurn: playerIds[0],
    moveHistory: [],
    consecutiveSkips: 0,
    isOver: false,
    winner: null,
    settings: {
      powerTiles: settings.powerTiles !== false,
      letterForge: settings.letterForge !== false,
      timeLimit: settings.timeLimit || 0
    },
    turnNumber: 0
  };
}

function placeTiles(game, playerId, placements) {
  // placements = [{ row, col, tileIndex, letter (for wildcards) }, ...]
  if (!placements || placements.length === 0) {
    return { error: 'No tiles placed' };
  }

  const rack = game.racks[playerId];
  const board = game.board;

  // Validate all placements are in a line
  const rows = placements.map(p => p.row);
  const cols = placements.map(p => p.col);
  const uniqueRows = [...new Set(rows)];
  const uniqueCols = [...new Set(cols)];

  const isHorizontal = uniqueRows.length === 1;
  const isVertical = uniqueCols.length === 1;

  if (!isHorizontal && !isVertical) {
    return { error: 'Tiles must be placed in a single row or column' };
  }

  // Check cells are empty
  for (const p of placements) {
    if (p.row < 0 || p.row > 14 || p.col < 0 || p.col > 14) {
      return { error: 'Placement out of bounds' };
    }
    if (board[p.row][p.col].tile) {
      return { error: 'Cell already occupied' };
    }
  }

  // First move must cover center (7,7)
  if (game.turnNumber === 0) {
    const coversCenter = placements.some(p => p.row === 7 && p.col === 7);
    if (!coversCenter) {
      return { error: 'First word must cover the center star' };
    }
  } else {
    // Must connect to existing tiles
    let connected = false;
    for (const p of placements) {
      const neighbors = [
        [p.row - 1, p.col], [p.row + 1, p.col],
        [p.row, p.col - 1], [p.row, p.col + 1]
      ];
      for (const [nr, nc] of neighbors) {
        if (nr >= 0 && nr < 15 && nc >= 0 && nc < 15 && board[nr][nc].tile) {
          connected = true;
          break;
        }
      }
      if (connected) break;
    }
    if (!connected) {
      return { error: 'Word must connect to existing tiles' };
    }
  }

  // Temporarily place tiles
  const placedTiles = [];
  const usedIndices = [];
  for (const p of placements) {
    const tile = rack[p.tileIndex];
    if (!tile) return { error: 'Invalid tile index' };
    usedIndices.push(p.tileIndex);

    const placedTile = {
      letter: tile.letter === '*' ? (p.letter || 'A').toUpperCase() : tile.letter,
      value: tile.letter === '*' ? 0 : tile.value,
      forged: tile.forged || false,
      rarity: tile.rarity || null,
      isWild: tile.letter === '*'
    };
    board[p.row][p.col].tile = placedTile;
    placedTiles.push({ ...placedTile, row: p.row, col: p.col });
  }

  // Find all words formed
  const words = findFormedWords(board, placements);

  // Validate all words
  for (const word of words) {
    const wordStr = word.tiles.map(t => t.letter).join('');
    if (wordStr.length < 2) {
      // Revert
      for (const p of placements) {
        board[p.row][p.col].tile = null;
      }
      return { error: `Word too short: ${wordStr}` };
    }
    if (!validateWord(wordStr)) {
      // Revert
      for (const p of placements) {
        board[p.row][p.col].tile = null;
      }
      return { error: `Invalid word: ${wordStr}` };
    }
  }

  if (words.length === 0) {
    for (const p of placements) {
      board[p.row][p.col].tile = null;
    }
    return { error: 'No valid words formed' };
  }

  // Calculate score
  let totalScore = 0;
  const powerEffects = [];

  for (const word of words) {
    let wordScore = 0;
    let wordMultiplier = 1;

    for (const t of word.tiles) {
      let letterScore = t.value || 0;
      const bonus = BOARD_LAYOUT[t.row][t.col];
      const isNewTile = placements.some(p => p.row === t.row && p.col === t.col);

      if (isNewTile) {
        switch (bonus) {
          case 'DL': letterScore *= 2; break;
          case 'TL': letterScore *= 3; break;
          case 'DW': wordMultiplier *= 2; break;
          case 'TW': wordMultiplier *= 3; break;
          case 'PP': // Power Play - random bonus!
            if (game.settings.powerTiles) {
              const effects = ['double_word', 'extra_turn', 'bonus_points'];
              const effect = effects[Math.floor(Math.random() * effects.length)];
              powerEffects.push({ type: effect, tile: { row: t.row, col: t.col } });
              if (effect === 'double_word') wordMultiplier *= 2;
              if (effect === 'bonus_points') totalScore += 15;
            }
            break;
          case 'ST': // Star / Center
            if (game.turnNumber === 0) wordMultiplier *= 2;
            break;
        }
      }
      wordScore += letterScore;
    }
    totalScore += wordScore * wordMultiplier;
  }

  // Bonus for using all 7 tiles
  if (placements.length === 7) {
    totalScore += 50;
    powerEffects.push({ type: 'all_tiles_bonus', bonus: 50 });
  }

  // Forged tile bonus
  for (const p of placements) {
    const tile = placedTiles.find(t => t.row === p.row && t.col === p.col);
    if (tile && tile.forged) {
      totalScore += 5;
      powerEffects.push({ type: 'forge_bonus', bonus: 5, tile: { row: p.row, col: p.col } });
    }
  }

  // Update score
  game.scores[playerId] += totalScore;

  // Remove used tiles from rack (sort descending to remove from end first)
  usedIndices.sort((a, b) => b - a);
  usedIndices.forEach(i => rack.splice(i, 1));

  // Draw new tiles
  const newTiles = drawTiles(game.bag, 7 - rack.length);
  rack.push(...newTiles);

  // Check for extra turn power effect
  const hasExtraTurn = powerEffects.some(e => e.type === 'extra_turn');

  // Record move
  const play = {
    playerId,
    words: words.map(w => ({
      word: w.tiles.map(t => t.letter).join(''),
      score: totalScore
    })),
    totalScore,
    placements: placedTiles,
    powerEffects,
    turnNumber: game.turnNumber
  };
  game.moveHistory.push(play);
  game.turnNumber++;
  game.consecutiveSkips = 0;

  // Update player best word
  // (This would need the players map - handled at server level)

  // Next turn
  if (!hasExtraTurn) {
    const nextIdx = (game.turnOrder.indexOf(playerId) + 1) % game.turnOrder.length;
    game.currentTurn = game.turnOrder[nextIdx];
  }

  // Check game over
  if (rack.length === 0 && game.bag.length === 0) {
    endGame(game);
  }

  return { play };
}

function findFormedWords(board, placements) {
  const words = [];
  const checked = new Set();

  for (const p of placements) {
    // Check horizontal word
    const hKey = `h_${p.row}`;
    if (!checked.has(hKey)) {
      const hWord = getWordAt(board, p.row, p.col, 'horizontal');
      if (hWord && hWord.tiles.length >= 2) {
        words.push(hWord);
        checked.add(hKey);
      }
    }

    // Check vertical word
    const vKey = `v_${p.col}`;
    if (!checked.has(vKey)) {
      const vWord = getWordAt(board, p.row, p.col, 'vertical');
      if (vWord && vWord.tiles.length >= 2) {
        words.push(vWord);
        checked.add(vKey);
      }
    }
  }

  return words;
}

function getWordAt(board, row, col, direction) {
  const tiles = [];
  let r = row, c = col;

  // Go to start of word
  if (direction === 'horizontal') {
    while (c > 0 && board[r][c - 1].tile) c--;
    // Collect word
    while (c < 15 && board[r][c].tile) {
      tiles.push({ ...board[r][c].tile, row: r, col: c });
      c++;
    }
  } else {
    while (r > 0 && board[r - 1][c].tile) r--;
    while (r < 15 && board[r][c].tile) {
      tiles.push({ ...board[r][c].tile, row: r, col: c });
      r++;
    }
  }

  return tiles.length >= 2 ? { tiles } : null;
}

function skipTurn(game, playerId) {
  game.consecutiveSkips++;
  game.turnNumber++;

  const nextIdx = (game.turnOrder.indexOf(playerId) + 1) % game.turnOrder.length;
  game.currentTurn = game.turnOrder[nextIdx];

  // Game ends after 6 consecutive skips (3 per player in 2-player)
  if (game.consecutiveSkips >= game.turnOrder.length * 3) {
    endGame(game);
  }

  game.moveHistory.push({
    playerId,
    type: 'skip',
    turnNumber: game.turnNumber - 1
  });
}

function swapTiles(game, playerId, tileIndices) {
  if (game.bag.length < tileIndices.length) {
    return { error: 'Not enough tiles in bag to swap' };
  }

  const rack = game.racks[playerId];
  const returnedTiles = [];

  // Sort descending to remove safely
  const sorted = [...tileIndices].sort((a, b) => b - a);
  sorted.forEach(i => {
    if (rack[i]) {
      returnedTiles.push(rack.splice(i, 1)[0]);
    }
  });

  // Draw new tiles
  const newTiles = drawTiles(game.bag, returnedTiles.length);
  rack.push(...newTiles);

  // Return old tiles to bag
  game.bag.push(...returnedTiles);
  // Reshuffle
  for (let i = game.bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [game.bag[i], game.bag[j]] = [game.bag[j], game.bag[i]];
  }

  game.consecutiveSkips++;
  game.turnNumber++;
  const nextIdx = (game.turnOrder.indexOf(playerId) + 1) % game.turnOrder.length;
  game.currentTurn = game.turnOrder[nextIdx];

  game.moveHistory.push({
    playerId,
    type: 'swap',
    count: returnedTiles.length,
    turnNumber: game.turnNumber - 1
  });

  return { success: true };
}

function forfeitGame(game, playerId) {
  game.isOver = true;
  const remaining = game.turnOrder.filter(id => id !== playerId);
  // Winner is the other player (or highest score among remaining)
  let maxScore = -1;
  let winner = remaining[0];
  remaining.forEach(id => {
    if (game.scores[id] > maxScore) {
      maxScore = game.scores[id];
      winner = id;
    }
  });
  game.winner = winner;
}

function endGame(game) {
  game.isOver = true;

  // Subtract remaining tile values from each player
  for (const playerId of game.turnOrder) {
    const rack = game.racks[playerId];
    const remaining = rack.reduce((sum, t) => sum + (t.value || 0), 0);
    game.scores[playerId] -= remaining;
  }

  // Determine winner
  let maxScore = -Infinity;
  let winner = null;
  for (const [id, score] of Object.entries(game.scores)) {
    if (score > maxScore) {
      maxScore = score;
      winner = id;
    }
  }
  game.winner = winner;
}

module.exports = { createGame, placeTiles, skipTurn, swapTiles, forfeitGame, BOARD_LAYOUT, TILE_DISTRIBUTION };
