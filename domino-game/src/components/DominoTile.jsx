import './DominoTile.css';

// 3x3 grid cell indices (1..9) matching the reference image's diagonal 2 and 3 layouts
const PIP_POSITIONS = {
  0: [],
  1: [5],
  2: [1, 9],
  3: [1, 5, 9],
  4: [1, 3, 7, 9],
  5: [1, 3, 5, 7, 9],
  6: [1, 3, 4, 6, 7, 9],
};

function PipHalf({ value }) {
  const activeCells = PIP_POSITIONS[value] || [];

  return (
    <div className="domino-half">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((cell) => (
        <span
          key={cell}
          className={activeCells.includes(cell) ? 'domino-pip' : undefined}
        />
      ))}
    </div>
  );
}

export default function DominoTile({
  left,
  right,
  theme = 'light',
  orientation = 'vertical',
  faceDown = false,
  selected = false,
  playable = false,
  disabled = false,
  size = 'md',
  onClick,
}) {
  const classes = [
    'domino-tile',
    `domino-tile--${theme}`,
    `domino-tile--${orientation}`,
    `domino-tile--${size}`,
    faceDown && 'domino-tile--facedown',
    selected && 'domino-tile--selected',
    playable && !disabled && 'domino-tile--playable',
    disabled && 'domino-tile--disabled',
  ]
    .filter(Boolean)
    .join(' ');

  if (faceDown) {
    return (
      <div className={classes} aria-label="Hidden opponent domino">
        <span className="domino-back-mark" />
      </div>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      onClick={playable && !disabled ? onClick : undefined}
      disabled={!playable || disabled}
      aria-label={`Domino ${left} and ${right}`}
    >
      <PipHalf value={left} />
      <span className="domino-divider" />
      <PipHalf value={right} />
    </button>
  );
}