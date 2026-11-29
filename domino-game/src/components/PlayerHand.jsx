import DominoTile from './DominoTile';
import { getPlayableSides } from '../utils/dominoEngine';

export default function PlayerHand({
  owner,
  tiles,
  board,
  score,
  isActiveTurn,
  isUserTurn,
  canPass,
  onPass,
  selectedTileId,
  onSelectTile,
}) {
  const isCpu = owner === 'cpu';

  return (
    <div
      className={`wooden-dock wooden-dock--${owner} ${
        isActiveTurn ? 'wooden-dock--active' : ''
      }`}
    >
      <div className="dock-badge">
        <span className={`dock-dot dock-dot--${owner}`} />
        <span className="dock-name">{isCpu ? 'CPU' : 'YOU'}</span>
        <strong className="dock-score">{score}</strong>
      </div>

      <div className="dock-tiles">
        {tiles.map((tile) => {
          if (isCpu) {
            return (
              <DominoTile
                key={tile.id}
                theme="dark"
                faceDown
                size="cpu"
              />
            );
          }

          const sides = getPlayableSides(tile, board);
          const isPlayable = isUserTurn && sides.length > 0;

          return (
            <DominoTile
              key={tile.id}
              left={tile.left}
              right={tile.right}
              theme="light"
              size="lg"
              playable={isPlayable}
              disabled={isUserTurn && !isPlayable}
              selected={selectedTileId === tile.id}
              onClick={() => onSelectTile(tile)}
            />
          );
        })}
      </div>

      {!isCpu && canPass && (
        <button type="button" className="pass-pill" onClick={onPass}>
          PASS
        </button>
      )}
    </div>
  );
}