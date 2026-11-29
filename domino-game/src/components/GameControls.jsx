export default function GameControls({
  roundResult,
  onNewRound,
  onResetMatch,
}) {
  return (
    <>
      <button
        type="button"
        className="corner-reset-btn"
        onClick={onResetMatch}
        title="New Match"
        aria-label="New Match"
      >
        ↻
      </button>

      {roundResult && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h2>{roundResult.title}</h2>

            <div className="modal-scores">
              <div className="modal-score-box">
                <span>YOU</span>
                <strong>{roundResult.userPips}</strong>
              </div>
              <div className="modal-score-box modal-score-box--dark">
                <span>CPU</span>
                <strong>{roundResult.cpuPips}</strong>
              </div>
            </div>

            <button type="button" className="next-round-btn" onClick={onNewRound}>
              Next Round
            </button>
          </div>
        </div>
      )}
    </>
  );
}