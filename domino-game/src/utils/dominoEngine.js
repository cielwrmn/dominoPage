export function createDeck() {
  const deck = [];
  for (let left = 0; left <= 6; left++) {
    for (let right = left; right <= 6; right++) {
      deck.push({
        id: `${left}-${right}`,
        left,
        right,
      });
    }
  }
  return deck;
}

export function shuffleDeck(deck) {
  const copy = [...deck];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function dealRound() {
  const shuffled = shuffleDeck(createDeck());
  const userHand = shuffled.slice(0, 7).map((t) => ({ ...t, owner: 'user' }));
  const cpuHand = shuffled.slice(7, 14).map((t) => ({ ...t, owner: 'cpu' }));
  const boneyard = shuffled.slice(14);

  // Determine who holds the highest double to start
  let startingTurn = 'user';
  let startingMessage = 'Your turn — select a domino to start.';

  for (let d = 6; d >= 0; d--) {
    const userHasDouble = userHand.some((t) => t.left === d && t.right === d);
    const cpuHasDouble = cpuHand.some((t) => t.left === d && t.right === d);

    if (userHasDouble) {
      startingTurn = 'user';
      startingMessage = `You hold the highest double [${d}|${d}] — your move first.`;
      break;
    }
    if (cpuHasDouble) {
      startingTurn = 'cpu';
      startingMessage = `Computer holds the highest double [${d}|${d}] — thinking...`;
      break;
    }
  }

  return {
    userHand,
    cpuHand,
    boneyard,
    startingTurn,
    startingMessage,
  };
}

export function getOpenEnds(board) {
  if (board.length === 0) {
    return { leftEnd: null, rightEnd: null };
  }
  return {
    leftEnd: board[0].left,
    rightEnd: board[board.length - 1].right,
  };
}

export function getPlayableSides(tile, board) {
  if (board.length === 0) {
    return ['left'];
  }

  const { leftEnd, rightEnd } = getOpenEnds(board);
  const sides = [];

  if (tile.left === leftEnd || tile.right === leftEnd) {
    sides.push('left');
  }
  if (tile.left === rightEnd || tile.right === rightEnd) {
    sides.push('right');
  }

  return sides;
}

export function orientTileForBoard(tile, side, board) {
  if (board.length === 0) {
    return { ...tile };
  }

  const { leftEnd, rightEnd } = getOpenEnds(board);

  if (side === 'left') {
    // Tile's right half must connect to board's current leftEnd
    return tile.right === leftEnd
      ? { ...tile }
      : { ...tile, left: tile.right, right: tile.left };
  }

  // Tile's left half must connect to board's current rightEnd
  return tile.left === rightEnd
    ? { ...tile }
    : { ...tile, left: tile.right, right: tile.left };
}

export function hasValidMove(hand, board) {
  return hand.some((tile) => getPlayableSides(tile, board).length > 0);
}

export function calculatePipSum(hand) {
  return hand.reduce((sum, tile) => sum + tile.left + tile.right, 0);
}