import { getPlayableSides } from './dominoEngine';

export function chooseCpuMove(cpuHand, board) {
  const candidates = [];

  for (const tile of cpuHand) {
    const sides = getPlayableSides(tile, board);
    for (const side of sides) {
      const isDouble = tile.left === tile.right;
      const pipWeight = tile.left + tile.right;
      const score = pipWeight + (isDouble ? 8 : 0);

      candidates.push({ tile, side, score });
    }
  }

  if (candidates.length === 0) {
    return null;
  }

  candidates.sort((a, b) => b.score - a.score);
  return {
    tile: candidates[0].tile,
    side: candidates[0].side,
  };
}