import { Link } from 'react-router-dom';
import DominoTile from '../components/DominoTile';
import './HomePage.css';

export default function HomePage() {
  return (
    <div className="home-page">
      {/* Title Hero Section */}
      <section className="hero-section">
        <div className="hero-tiles" aria-hidden="true">
          <div className="hero-tile hero-tile--left">
            <DominoTile left={6} right={4} theme="light" size="lg" />
          </div>
          <div className="hero-tile hero-tile--right">
            <DominoTile left={4} right={2} theme="dark" size="lg" />
          </div>
        </div>

        <h1 className="hero-title">DOMINO</h1>
        <p className="hero-subtitle">
          Classic Draw Dominoes against a tactical CPU opponent.
        </p>

        <div className="hero-actions">
          <Link to="/game" className="btn-primary">
            Play Now
          </Link>
          <a href="#intro" className="btn-secondary">
            How to Play
          </a>
        </div>
      </section>

      {/* Intro & Rules Section */}
      <section id="intro" className="intro-section">
        <div className="intro-container">
          <h2>How the Game Works</h2>
          <p className="intro-lead">
            Both players start with 7 tiles. Whoever holds the highest double
            opens the board.
          </p>

          <div className="rules-grid">
            <article className="rule-card">
              <div className="rule-badge">01</div>
              <h3>Match Open Ends</h3>
              <p>
                Connect a domino from your light rack to either open end of the
                chain with a matching pip count. Doubles sit perpendicular.
              </p>
            </article>

            <article className="rule-card">
              <div className="rule-badge">02</div>
              <h3>Draw from Boneyard</h3>
              <p>
                No playable tile in hand? Tap the stacked dark pile on the
                table to draw until you find a match or the pile empties.
              </p>
            </article>

            <article className="rule-card">
              <div className="rule-badge">03</div>
              <h3>Empty Your Rack</h3>
              <p>
                First player to play their last tile wins the round and scores
                the total pips left in the opponent's hand.
              </p>
            </article>
          </div>

          <div className="intro-cta">
            <Link to="/game" className="btn-primary">
              Start Match
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}