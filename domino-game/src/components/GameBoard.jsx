import DominoTile from './DominoTile';
import { getOpenEnds } from '../utils/dominoEngine';

export default function GameBoard({
  board,
  selectedTile,
  playableSides,
  onPlaceOnSide,
}) {
  const { leftEnd, rightEnd } = getOpenEnds(board);
  const canPlaceLeft = selectedTile && playableSides.includes('left');
  const canPlaceRight = selectedTile && playableSides.includes('right');

  return (
    <section className="board-area" aria-label="Domino playing board">
      {board.length === 0 ? (
        <div className="board-empty">
          <p>Board is empty — play any domino from your hand to begin.</p>
        </div>
      ) : (
        <div className="board-chain">
          {canPlaceLeft && (
            <button
              type="button"
              className="drop-target"
              onClick={() => onPlaceOnSide('left')}
            >
              + Left ({leftEnd})
            </button>
          )}

          {board.map((tile) => {
            const isDouble = tile.left === tile.right;
            return (
              <DominoTile
                key={tile.id}
                left={tile.left}
                right={tile.right}
                theme={tile.owner === 'cpu' ? 'dark' : 'light'}
                orientation={isDouble ? 'vertical' : 'horizontal'}
                size="sm"
              />
            );
          })}

          {canPlaceRight && (
            <button
              type="button"
              className="drop-target"
              onClick={() => onPlaceOnSide('right')}
            >
              + Right ({rightEnd})
            </button>
          )}
        </div>
      )}
    </section>
  );
}