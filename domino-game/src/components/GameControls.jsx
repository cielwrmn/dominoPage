export default function GameControls({
  scores,
  boneyardCount,
  statusMessage,
  canDraw,
  canPass,
  roundResult,
  onDraw,
  onPass,
  onNewRound,
  onResetMatch,
}) {
  return (
    <>
      <header className="top-bar">
        <div className="brand">
          <span className="brand-dot brand-dot--light" />
          <span className="brand-dot brand-dot--dark" />
          <h1>DOMINO</h1>
        </div>

        <div className="scoreboard">
          <div className="score-pill">
            <span>You</span>
            <strong>{scores.user}</strong>
          </div>
          <div className="score-pill score-pill--dark">
            <span>CPU</span>
            <strong>{scores.cpu}</strong>
          </div>
          <div className="score-pill score-pill--outline">
            <span>Boneyard</span>
            <strong>{boneyardCount}</strong>
          </div>
        </div>

        <button type="button" className="btn btn--ghost" onClick={onResetMatch}>
          Reset Match
        </button>
      </header>

      <div className="action-bar">
        <p className="status-text">{statusMessage}</p>

        <div className="action-buttons">
          {canDraw && (
            <button type="button" className="btn btn--dark" onClick={onDraw}>
              Draw Tile ({boneyardCount})
            </button>
          )}
          {canPass && (
            <button type="button" className="btn btn--outline" onClick={onPass}>
              Pass Turn
            </button>
          )}
        </div>
      </div>

      {roundResult && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h2>{roundResult.title}</h2>
            <p className="modal-reason">{roundResult.reason}</p>

            <div className="modal-stats">
              <div>
                <span>Your remaining pips</span>
                <strong>{roundResult.userPips}</strong>
              </div>
              <div>
                <span>CPU remaining pips</span>
                <strong>{roundResult.cpuPips}</strong>
              </div>
              <div>
                <span>Points awarded</span>
                <strong>+{roundResult.pointsAwarded}</strong>
              </div>
            </div>

            <button type="button" className="btn btn--dark" onClick={onNewRound}>
              Next Round
            </button>
          </div>
        </div>
      )}
    </>
  );
}