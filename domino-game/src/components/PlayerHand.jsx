import { useState } from 'react';
import DominoTile from './DominoTile';
import { getPlayableSides } from '../utils/dominoEngine';

const TILES_PER_ROW = 7;

function chunkTiles(tiles, size) {
  const rows = [];
  for (let i = 0; i < tiles.length; i += size) {
    rows.push(tiles.slice(i, i + size));
  }
  return rows;
}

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
  const [peekedTileId, setPeekedTileId] = useState(null);

  if (isCpu) {
    return (
      <div
        className={`wooden-dock wooden-dock--cpu ${
          isActiveTurn ? 'wooden-dock--active' : ''
        }`}
      >
        <div className="dock-badge">
          <span className="dock-dot dock-dot--cpu" />
          <span className="dock-name">CPU</span>
          <strong className="dock-score">{score}</strong>
        </div>

        <div
          className={`dock-tiles ${
            tiles.length > TILES_PER_ROW ? 'dock-tiles--crowded' : ''
          }`}
        >
          {tiles.map((tile, idx) => (
            <DominoTile
              key={tile.id || `cpu-${idx}`}
              theme="dark"
              faceDown
              size="cpu"
            />
          ))}
        </div>
      </div>
    );
  }

  const rows = chunkTiles(tiles, TILES_PER_ROW);
  const hasMultipleRows = rows.length > 1;

  return (
    <div
      className={`wooden-dock wooden-dock--user ${
        isActiveTurn ? 'wooden-dock--active' : ''
      } ${hasMultipleRows ? 'wooden-dock--stacked' : ''}`}
      onMouseLeave={() => setPeekedTileId(null)}
    >
      <div className="dock-badge">
        <span className="dock-dot dock-dot--user" />
        <span className="dock-name">YOU</span>
        <strong className="dock-score">{score}</strong>
      </div>

      <div className="dock-rows">
        {rows.map((rowTiles, rowIndex) => {
          const isBackRow = rowIndex < rows.length - 1;

          return (
            <div
              key={`row-${rowIndex}`}
              className={`dock-row ${
                isBackRow ? 'dock-row--back' : 'dock-row--front'
              }`}
              style={{ zIndex: rowIndex + 1 }}
            >
              {rowTiles.map((tile) => {
                const sides = getPlayableSides(tile, board);
                const isPlayable = isUserTurn && sides.length > 0;
                const isPeeked = peekedTileId === tile.id;

                return (
                  <div
                    key={tile.id}
                    className={`tile-slot ${
                      isBackRow ? 'tile-slot--back' : ''
                    } ${isPeeked ? 'tile-slot--peeked' : ''}`}
                    onClick={() => {
                      if (isPlayable) {
                        setPeekedTileId(null);
                        onSelectTile(tile);
                      } else if (isBackRow) {
                        setPeekedTileId((prev) =>
                          prev === tile.id ? null : tile.id
                        );
                      }
                    }}
                  >
                    <DominoTile
                      left={tile.left}
                      right={tile.right}
                      theme="light"
                      size="lg"
                      playable={isPlayable}
                      disabled={isUserTurn && !isPlayable}
                      selected={selectedTileId === tile.id}
                    />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {canPass && (
        <button type="button" className="pass-pill" onClick={onPass}>
          PASS
        </button>
      )}
    </div>
  );
}