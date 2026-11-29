import { useMemo } from 'react';
import DominoTile from './DominoTile';

const SHORT = 52;
const LONG = 104;
const GAP = 3;
const ROW_STEP = 134;
const MAX_HALF_WIDTH = 340;

function computeSnakeLayout(board) {
  if (board.length === 0) {
    return {
      items: [],
      leftDrop: null,
      rightDrop: null,
      scale: 1,
    };
  }

  const placed = [];
  let x = 0;
  let y = 0;
  let dir = 1; // 1 = right, -1 = left

  for (let i = 0; i < board.length; i++) {
    const tile = board[i];
    const isDouble = tile.left === tile.right;

    // Check if next horizontal step exceeds table width -> make a 90° turn down
    const nextAdvance = isDouble ? SHORT + GAP : LONG + GAP;
    const wouldOverflowRight = dir === 1 && i > 0 && x + nextAdvance > MAX_HALF_WIDTH;
    const wouldOverflowLeft = dir === -1 && x - nextAdvance < -MAX_HALF_WIDTH;

    if (wouldOverflowRight || wouldOverflowLeft) {
      const turnX = dir === 1 ? x - GAP - SHORT / 2 : x + GAP + SHORT / 2;
      const turnY = y + ROW_STEP / 2;

      placed.push({
        tile,
        cx: turnX,
        cy: turnY,
        w: SHORT,
        h: LONG,
        rotation: 0, // Vertical tile: top = tile.left, bottom = tile.right
      });

      y += ROW_STEP;
      dir = -dir;
      x = dir === 1 ? turnX - SHORT / 2 : turnX + SHORT / 2;
      continue;
    }

    if (isDouble) {
      const cx = i === 0 ? 0 : x + dir * (SHORT / 2);
      placed.push({
        tile,
        cx,
        cy: y,
        w: SHORT,
        h: LONG,
        rotation: 0,
      });
      x = i === 0 ? SHORT / 2 + GAP : cx + dir * (SHORT / 2 + GAP);
    } else {
      const cx = i === 0 ? 0 : x + dir * (LONG / 2);
      // Base DominoTile is vertical (top=left, bottom=right):
      // -90deg puts left on the left, right on the right (moving right)
      // +90deg puts left on the right, right on the left (moving left)
      placed.push({
        tile,
        cx,
        cy: y,
        w: LONG,
        h: SHORT,
        rotation: dir === 1 ? -90 : 90,
      });
      x = i === 0 ? LONG / 2 + GAP : cx + dir * (LONG / 2 + GAP);
    }
  }

  // Drop zone at the right (tail) end of the snake
  const rightDrop = {
    cx: x + dir * (LONG / 2),
    cy: y,
    w: LONG,
    h: SHORT,
  };

  // Drop zone at the left (head) end of Row 0
  const first = placed[0];
  const leftEdge = first.cx - first.w / 2 - GAP;
  const leftDrop = {
    cx: leftEdge - LONG / 2,
    cy: first.cy,
    w: LONG,
    h: SHORT,
  };

  // Compute bounding box to center the snake on the table
  const allBoxes = [...placed, leftDrop, rightDrop];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const b of allBoxes) {
    minX = Math.min(minX, b.cx - b.w / 2);
    maxX = Math.max(maxX, b.cx + b.w / 2);
    minY = Math.min(minY, b.cy - b.h / 2);
    maxY = Math.max(maxY, b.cy + b.h / 2);
  }

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const totalW = maxX - minX + 40;
  const totalH = maxY - minY + 40;

  const availW = typeof window !== 'undefined' ? window.innerWidth - 220 : 900;
  const availH = typeof window !== 'undefined' ? window.innerHeight - 310 : 420;
  const scale = Math.min(1, availW / totalW, availH / totalH);

  return {
    items: placed.map((p) => ({
      ...p,
      cx: p.cx - centerX,
      cy: p.cy - centerY,
    })),
    leftDrop: {
      ...leftDrop,
      cx: leftDrop.cx - centerX,
      cy: leftDrop.cy - centerY,
    },
    rightDrop: {
      ...rightDrop,
      cx: rightDrop.cx - centerX,
      cy: rightDrop.cy - centerY,
    },
    scale,
  };
}

export default function GameBoard({
  board,
  selectedTile,
  playableSides,
  boneyardCount,
  canDraw,
  onDraw,
  onPlaceOnSide,
}) {
  const { items, leftDrop, rightDrop, scale } = useMemo(
    () => computeSnakeLayout(board),
    [board]
  );

  const canPlaceLeft = Boolean(selectedTile && playableSides.includes('left'));
  const canPlaceRight = Boolean(selectedTile && playableSides.includes('right'));

  return (
    <section className="table-felt" aria-label="Domino table">
      {/* Subtle circular table watermark */}
      <div className="table-ring" />

      {/* Physical Boneyard Stack on the left side of the table */}
      {boneyardCount > 0 && (
        <button
          type="button"
          className={`boneyard-stack ${canDraw ? 'boneyard-stack--active' : ''}`}
          onClick={canDraw ? onDraw : undefined}
          disabled={!canDraw}
          title={canDraw ? 'Draw from boneyard' : `Boneyard (${boneyardCount})`}
        >
          <span className="boneyard-layer boneyard-layer--3" />
          <span className="boneyard-layer boneyard-layer--2" />
          <span className="boneyard-layer boneyard-layer--1">
            <span className="boneyard-count">{boneyardCount}</span>
          </span>
        </button>
      )}

      {/* Centered Snaking Domino Chain */}
      <div
        className="snake-stage"
        style={{ transform: `scale(${scale})` }}
      >
        {items.map(({ tile, cx, cy, rotation }) => (
          <div
            key={tile.id}
            className="snake-node"
            style={{
              transform: `translate(${cx - SHORT / 2}px, ${cy - LONG / 2}px)`,
            }}
          >
            <DominoTile
              left={tile.left}
              right={tile.right}
              theme={tile.owner === 'cpu' ? 'dark' : 'light'}
              size="board"
              rotation={rotation}
            />
          </div>
        ))}

        {canPlaceLeft && leftDrop && (
          <button
            type="button"
            className="ghost-slot"
            style={{
              width: `${leftDrop.w}px`,
              height: `${leftDrop.h}px`,
              transform: `translate(${leftDrop.cx - leftDrop.w / 2}px, ${
                leftDrop.cy - leftDrop.h / 2
              }px)`,
            }}
            onClick={() => onPlaceOnSide('left')}
            aria-label="Place on left end"
          />
        )}

        {canPlaceRight && rightDrop && (
          <button
            type="button"
            className="ghost-slot"
            style={{
              width: `${rightDrop.w}px`,
              height: `${rightDrop.h}px`,
              transform: `translate(${rightDrop.cx - rightDrop.w / 2}px, ${
                rightDrop.cy - rightDrop.h / 2
              }px)`,
            }}
            onClick={() => onPlaceOnSide('right')}
            aria-label="Place on right end"
          />
        )}
      </div>
    </section>
  );
}