import { useState, useEffect, useCallback } from 'react';
import GameBoard from './components/GameBoard';
import PlayerHand from './components/PlayerHand';
import GameControls from './components/GameControls';
import {
  dealRound,
  getOpenEnds,
  getPlayableSides,
  orientTileForBoard,
  hasValidMove,
  calculatePipSum,
} from './utils/dominoEngine';
import { chooseCpuMove } from './utils/cpuPlayer';

export default function App() {
  const [gameState, setGameState] = useState(() => ({
    ...dealRound(),
    board: [],
    turn: null,
    roundResult: null,
  }));

  const [selectedTileId, setSelectedTileId] = useState(null);
  const [scores, setScores] = useState({ user: 0, cpu: 0 });

  // Sync initial startingTurn on first mount
  useEffect(() => {
    setGameState((prev) => ({
      ...prev,
      turn: prev.startingTurn,
    }));
  }, []);

  const evaluateRoundEnd = useCallback(
    (nextUserHand, nextCpuHand, nextBoard, nextBoneyard) => {
      // 1. Standard win: someone emptied their hand
      if (nextUserHand.length === 0) {
        const cpuPips = calculatePipSum(nextCpuHand);
        setScores((s) => ({ ...s, user: s.user + cpuPips }));
        return {
          title: 'You Win the Round!',
          reason: 'You played all of your dominoes.',
          userPips: 0,
          cpuPips,
          pointsAwarded: cpuPips,
        };
      }

      if (nextCpuHand.length === 0) {
        const userPips = calculatePipSum(nextUserHand);
        setScores((s) => ({ ...s, cpu: s.cpu + userPips }));
        return {
          title: 'Computer Wins the Round',
          reason: 'Computer emptied its hand first.',
          userPips,
          cpuPips: 0,
          pointsAwarded: userPips,
        };
      }

      // 2. Blocked game: boneyard empty and neither player can move
      if (
        nextBoneyard.length === 0 &&
        !hasValidMove(nextUserHand, nextBoard) &&
        !hasValidMove(nextCpuHand, nextBoard)
      ) {
        const userPips = calculatePipSum(nextUserHand);
        const cpuPips = calculatePipSum(nextCpuHand);

        if (userPips < cpuPips) {
          const diff = cpuPips - userPips;
          setScores((s) => ({ ...s, user: s.user + diff }));
          return {
            title: 'You Win (Blocked Game)!',
            reason: 'No moves remain — you held fewer pips.',
            userPips,
            cpuPips,
            pointsAwarded: diff,
          };
        }

        if (cpuPips < userPips) {
          const diff = userPips - cpuPips;
          setScores((s) => ({ ...s, cpu: s.cpu + diff }));
          return {
            title: 'Computer Wins (Blocked Game)',
            reason: 'No moves remain — Computer held fewer pips.',
            userPips,
            cpuPips,
            pointsAwarded: diff,
          };
        }

        return {
          title: 'Round Tied!',
          reason: 'Both players are blocked with equal pip totals.',
          userPips,
          cpuPips,
          pointsAwarded: 0,
        };
      }

      return null;
    },
    []
  );

  const playTile = useCallback(
    (tile, side, player) => {
      setGameState((prev) => {
        const oriented = orientTileForBoard(tile, side, prev.board);
        const nextBoard =
          side === 'left'
            ? [oriented, ...prev.board]
            : [...prev.board, oriented];

        const nextUserHand =
          player === 'user'
            ? prev.userHand.filter((t) => t.id !== tile.id)
            : prev.userHand;

        const nextCpuHand =
          player === 'cpu'
            ? prev.cpuHand.filter((t) => t.id !== tile.id)
            : prev.cpuHand;

        const roundResult = evaluateRoundEnd(
          nextUserHand,
          nextCpuHand,
          nextBoard,
          prev.boneyard
        );

        const nextTurn = roundResult
          ? null
          : player === 'user'
          ? 'cpu'
          : 'user';

        const nextMessage = roundResult
          ? roundResult.title
          : nextTurn === 'cpu'
          ? 'Computer is thinking...'
          : 'Your turn — select a matching domino.';

        return {
          ...prev,
          board: nextBoard,
          userHand: nextUserHand,
          cpuHand: nextCpuHand,
          turn: nextTurn,
          roundResult,
          startingMessage: nextMessage,
        };
      });

      setSelectedTileId(null);
    },
    [evaluateRoundEnd]
  );

  // Automated Computer turn handler (plays or draws from boneyard)
  useEffect(() => {
    if (gameState.turn !== 'cpu' || gameState.roundResult) {
      return;
    }

    const timer = setTimeout(() => {
      const move = chooseCpuMove(gameState.cpuHand, gameState.board);

      if (move) {
        playTile(move.tile, move.side, 'cpu');
        return;
      }

      // No valid move: draw from boneyard if available
      if (gameState.boneyard.length > 0) {
        setGameState((prev) => {
          const [drawn, ...restBoneyard] = prev.boneyard;
          const nextCpuHand = [...prev.cpuHand, { ...drawn, owner: 'cpu' }];
          return {
            ...prev,
            cpuHand: nextCpuHand,
            boneyard: restBoneyard,
            startingMessage: 'Computer had no match and drew a tile...',
          };
        });
        return;
      }

      // Boneyard empty & no move: pass back to user (or end if blocked)
      setGameState((prev) => {
        const roundResult = evaluateRoundEnd(
          prev.userHand,
          prev.cpuHand,
          prev.board,
          prev.boneyard
        );

        return {
          ...prev,
          turn: roundResult ? null : 'user',
          roundResult,
          startingMessage: roundResult
            ? roundResult.title
            : 'Computer passed — your turn.',
        };
      });
    }, 750);

    return () => clearTimeout(timer);
  }, [gameState, playTile, evaluateRoundEnd]);

  // User clicks a domino in their hand
  const handleSelectTile = (tile) => {
    if (gameState.turn !== 'user' || gameState.roundResult) return;

    const sides = getPlayableSides(tile, gameState.board);
    if (sides.length === 0) return;

    const { leftEnd, rightEnd } = getOpenEnds(gameState.board);

    // Auto-play immediately if board is empty, only 1 side fits, or both ends share the same number
    if (
      gameState.board.length === 0 ||
      sides.length === 1 ||
      leftEnd === rightEnd
    ) {
      playTile(tile, sides[0], 'user');
    } else {
      // Otherwise let user choose Left or Right end on the board
      setSelectedTileId((prevId) => (prevId === tile.id ? null : tile.id));
    }
  };

  const handlePlaceOnSide = (side) => {
    const tile = gameState.userHand.find((t) => t.id === selectedTileId);
    if (tile) {
      playTile(tile, side, 'user');
    }
  };

  const handleUserDraw = () => {
    if (gameState.turn !== 'user' || gameState.boneyard.length === 0) return;

    setGameState((prev) => {
      const [drawn, ...restBoneyard] = prev.boneyard;
      const nextUserHand = [...prev.userHand, { ...drawn, owner: 'user' }];
      const canPlayNow = hasValidMove(nextUserHand, prev.board);

      return {
        ...prev,
        userHand: nextUserHand,
        boneyard: restBoneyard,
        startingMessage: canPlayNow
          ? 'You drew a playable domino!'
          : restBoneyard.length > 0
          ? 'No match yet — draw again.'
          : 'Boneyard is empty and no moves available.',
      };
    });
  };

  const handleUserPass = () => {
    if (gameState.turn !== 'user') return;

    setGameState((prev) => {
      const roundResult = evaluateRoundEnd(
        prev.userHand,
        prev.cpuHand,
        prev.board,
        prev.boneyard
      );

      return {
        ...prev,
        turn: roundResult ? null : 'cpu',
        roundResult,
        startingMessage: roundResult
          ? roundResult.title
          : 'You passed — Computer is thinking...',
      };
    });
  };

  const startNewRound = () => {
    const fresh = dealRound();
    setSelectedTileId(null);
    setGameState({
      ...fresh,
      board: [],
      turn: fresh.startingTurn,
      roundResult: null,
    });
  };

  const resetMatch = () => {
    setScores({ user: 0, cpu: 0 });
    startNewRound();
  };

  const isUserTurn = gameState.turn === 'user' && !gameState.roundResult;
  const userHasMove = hasValidMove(gameState.userHand, gameState.board);
  const canDraw = isUserTurn && !userHasMove && gameState.boneyard.length > 0;
  const canPass = isUserTurn && !userHasMove && gameState.boneyard.length === 0;

  const selectedTile =
    gameState.userHand.find((t) => t.id === selectedTileId) || null;
  const selectedPlayableSides = selectedTile
    ? getPlayableSides(selectedTile, gameState.board)
    : [];

  return (
    <main className="app-shell">
      <GameControls
        scores={scores}
        boneyardCount={gameState.boneyard.length}
        statusMessage={gameState.startingMessage}
        canDraw={canDraw}
        canPass={canPass}
        roundResult={gameState.roundResult}
        onDraw={handleUserDraw}
        onPass={handleUserPass}
        onNewRound={startNewRound}
        onResetMatch={resetMatch}
      />

      <PlayerHand
        owner="cpu"
        tiles={gameState.cpuHand}
        board={gameState.board}
        isUserTurn={false}
      />

      <GameBoard
        board={gameState.board}
        selectedTile={selectedTile}
        playableSides={selectedPlayableSides}
        onPlaceOnSide={handlePlaceOnSide}
      />

      <PlayerHand
        owner="user"
        tiles={gameState.userHand}
        board={gameState.board}
        isUserTurn={isUserTurn}
        selectedTileId={selectedTileId}
        onSelectTile={handleSelectTile}
      />
    </main>
  );
}