import { useState } from 'react';
import { Link } from 'react-router-dom';
import DominoTile from '../components/DominoTile';
import './HomePage.css';

const TUTORIAL_CARDS = [
  {
    step: '01',
    title: 'Opening the Board',
    description:
      'Both players start with 7 dominoes. Whoever holds the highest double (such as [6|6]) makes the opening move on the table.',
  },
  {
    step: '02',
    title: 'Match Open Ends',
    description:
      'Play a domino from your white rack onto either open end of the chain with a matching pip count. Doubles sit perpendicular.',
  },
  {
    step: '03',
    title: 'Draw from the Boneyard',
    description:
      'Have no playable tile in hand? Tap the stacked black boneyard pile on the left of the board to draw until you find a match.',
  },
  {
    step: '04',
    title: 'Empty Your Rack to Win',
    description:
      'The first player to play their last domino wins the round and scores the total pips remaining in the opponent’s hand.',
  },
];

const POV_TILES = [
  { id: 'pov-1', left: 6, right: 6 },
  { id: 'pov-2', left: 2, right: 5 },
  { id: 'pov-3', left: 0, right: 1 },
  { id: 'pov-4', left: 4, right: 3 },
];

export default function HomePage() {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? TUTORIAL_CARDS.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === TUTORIAL_CARDS.length - 1 ? 0 : prev + 1
    );
  };

  const currentCard = TUTORIAL_CARDS[activeIndex];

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

      {/* Player POV Tutorial Section */}
      <section id="intro" className="pov-tutorial-section">
        <div className="tutorial-stage">
          <div className="tutorial-carousel">
            <button
              type="button"
              className="triangle-btn triangle-btn--prev"
              onClick={handlePrev}
              aria-label="Previous tutorial card"
            />

            <article className="tutorial-box" aria-live="polite">
              <div className="tutorial-box-header">
                <span className="tutorial-step">
                  STEP {currentCard.step} / 0{TUTORIAL_CARDS.length}
                </span>
                <div className="tutorial-dots">
                  {TUTORIAL_CARDS.map((card, idx) => (
                    <button
                      key={card.step}
                      type="button"
                      className={`tutorial-dot ${
                        idx === activeIndex ? 'tutorial-dot--active' : ''
                      }`}
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Go to step ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>

              <h2>{currentCard.title}</h2>
              <p>{currentCard.description}</p>

              <div className="tutorial-box-footer">
                <Link to="/game" className="tutorial-start-link">
                  Start Match →
                </Link>
              </div>
            </article>

            <button
              type="button"
              className="triangle-btn triangle-btn--next"
              onClick={handleNext}
              aria-label="Next tutorial card"
            />
          </div>
        </div>

        {/* Green Felt Board & Player White Dominoes POV */}
        <div className="pov-board-strip">
          <div className="pov-player-hand">
            {POV_TILES.map((tile, idx) => (
              <DominoTile
                key={tile.id}
                left={tile.left}
                right={tile.right}
                theme="light"
                size="lg"
                playable
                selected={idx === activeIndex}
                onClick={() => setActiveIndex(idx)}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}