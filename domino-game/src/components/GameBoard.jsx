import { useState, useEffect, useMemo } from 'react';
import DominoTile from './DominoTile';

const SHORT = 52;
const LONG = 104;
const GAP = 3;
const ROW_STEP = 132;

function useViewportSize() {
  const [size, setSize] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  useEffect(() => {
    const handleResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return size;
}

function computeSnakeLayout(board, viewport) {
  if (board.length === 0) {
    return {
      items: [],
      leftDrop: null,
      rightDrop: null,
      scale: 1,
    };
  }

  const isMobile = viewport.width < 640;
  // Wrap earlier on portrait phones so the chain grows vertically at full size
  const maxHalfWidth = isMobile
    ? Math.max(125, viewport.width * 0.36)
    : Math.min(360, viewport.width * 0.34);

  const placed = [];
  let x = 0;
  let y = 0;
  let dir = 1; // 1 = right, -1 = left

  for (let i = 0; i < board.length; i++) {
    const tile = board[i];
    const isDouble = tile.left === tile.right;

    const nextAdvance = isDouble ? SHORT + GAP : LONG + GAP;
    const wouldOverflowRight = dir === 1 && i > 0 && x + nextAdvance > maxHalfWidth;
    const wouldOverflowLeft = dir === -1 && x - nextAdvance < -maxHalfWidth;

    if (wouldOverflowRight || wouldOverflowLeft) {
      const turnX = dir === 1 ? x - GAP - SHORT / 2 : x + GAP + SHORT / 2;
      const turnY = y + ROW_STEP / 2;

      placed.push({
        tile,
        cx: turnX,
        cy: turnY,
        w: SHORT,
        h: LONG,
        rotation: 0,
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

  const rightDrop = {
    cx: x + dir * (LONG / 2),
    cy: y,
    w: LONG,
    h: SHORT,
  };

  const first = placed[0];
  const leftEdge = first.cx - first.w / 2 - GAP;
  const leftDrop = {
    cx: leftEdge - LONG / 2,
    cy: first.cy,
    w: LONG,
    h: SHORT,
  };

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
  const totalW = maxX - minX + 24;
  const totalH = maxY - minY + 24;

  const availW = isMobile ? viewport.width - 36 : viewport.width - 220;
  const availH = isMobile ? viewport.height - 275 : viewport.height - 310;
  const scale = Math.min(1, Math.max(0.45, Math.min(availW / totalW, availH / totalH)));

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
  const viewport = useViewportSize();

  const { items, leftDrop, rightDrop, scale } = useMemo(
    () => computeSnakeLayout(board, viewport),
    [board, viewport]
  );

  const canPlaceLeft = Boolean(selectedTile && playableSides.includes('left'));
  const canPlaceRight = Boolean(selectedTile && playableSides.includes('right'));

  return (
    <section className="table-felt" aria-label="Domino table">
      <div className="table-ring" />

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