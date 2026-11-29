import DominoTile from './DominoTile';
import { getPlayableSides } from '../utils/dominoEngine';

export default function PlayerHand({
  owner,
  tiles,
  board,
  isUserTurn,
  selectedTileId,
  onSelectTile,
}) {
  const isCpu = owner === 'cpu';

  return (
    <div className={`hand-section hand-section--${owner}`}>
      <div className="hand-label">
        <span>{isCpu ? 'Computer' : 'You'}</span>
        <span className="hand-count">{tiles.length} tiles</span>
      </div>

      <div className="hand-tiles">
        {tiles.map((tile) => {
          if (isCpu) {
            return (
              <DominoTile
                key={tile.id}
                theme="dark"
                faceDown
                size="sm"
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
              orientation="vertical"
              playable={isPlayable}
              disabled={isUserTurn && !isPlayable}
              selected={selectedTileId === tile.id}
              onClick={() => onSelectTile(tile)}
            />
          );
        })}
      </div>
    </div>
  );
}