import { useState, useEffect, useCallback } from 'react';
import GameBoard from '../components/GameBoard';
import PlayerHand from '../components/PlayerHand';
import GameControls from '../components/GameControls';
import {
  dealRound,
  getOpenEnds,
  getPlayableSides,
  orientTileForBoard,
  hasValidMove,
  calculatePipSum,
} from '../utils/dominoEngine';
import { chooseCpuMove } from '../utils/cpuPlayer';

export default function GamePage() {
  const [gameState, setGameState] = useState(() => ({
    ...dealRound(),
    board: [],
    turn: null,
    roundResult: null,
  }));

  const [selectedTileId, setSelectedTileId] = useState(null);
  const [scores, setScores] = useState({ user: 0, cpu: 0 });

  useEffect(() => {
    setGameState((prev) => ({
      ...prev,
      turn: prev.startingTurn,
    }));
  }, []);

  const evaluateRoundEnd = useCallback(
    (nextUserHand, nextCpuHand, nextBoard, nextBoneyard) => {
      if (nextUserHand.length === 0) {
        const cpuPips = calculatePipSum(nextCpuHand);
        setScores((s) => ({ ...s, user: s.user + cpuPips }));
        return {
          title: `You Win +${cpuPips}`,
          userPips: 0,
          cpuPips,
        };
      }

      if (nextCpuHand.length === 0) {
        const userPips = calculatePipSum(nextUserHand);
        setScores((s) => ({ ...s, cpu: s.cpu + userPips }));
        return {
          title: `CPU Wins +${userPips}`,
          userPips,
          cpuPips: 0,
        };
      }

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
          return { title: `You Win +${diff}`, userPips, cpuPips };
        }

        if (cpuPips < userPips) {
          const diff = userPips - cpuPips;
          setScores((s) => ({ ...s, cpu: s.cpu + diff }));
          return { title: `CPU Wins +${diff}`, userPips, cpuPips };
        }

        return { title: 'Draw', userPips, cpuPips };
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

        return {
          ...prev,
          board: nextBoard,
          userHand: nextUserHand,
          cpuHand: nextCpuHand,
          turn: nextTurn,
          roundResult,
        };
      });

      setSelectedTileId(null);
    },
    [evaluateRoundEnd]
  );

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

      if (gameState.boneyard.length > 0) {
        setGameState((prev) => {
          if (prev.boneyard.length === 0) return prev;
          const [drawn, ...restBoneyard] = prev.boneyard;
          return {
            ...prev,
            cpuHand: [...prev.cpuHand, { ...drawn, owner: 'cpu' }],
            boneyard: restBoneyard,
          };
        });
        return;
      }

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
        };
      });
    }, 650);

    return () => clearTimeout(timer);
  }, [gameState, playTile, evaluateRoundEnd]);

  const handleSelectTile = (tile) => {
    if (gameState.turn !== 'user' || gameState.roundResult) return;

    const sides = getPlayableSides(tile, gameState.board);
    if (sides.length === 0) return;

    const { leftEnd, rightEnd } = getOpenEnds(gameState.board);

    if (
      gameState.board.length === 0 ||
      sides.length === 1 ||
      leftEnd === rightEnd
    ) {
      playTile(tile, sides[0], 'user');
    } else {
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
      if (prev.boneyard.length === 0) return prev;
      const [drawn, ...restBoneyard] = prev.boneyard;
      return {
        ...prev,
        userHand: [...prev.userHand, { ...drawn, owner: 'user' }],
        boneyard: restBoneyard,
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
    <main className="table-viewport">
      <GameControls
        roundResult={gameState.roundResult}
        onNewRound={startNewRound}
        onResetMatch={resetMatch}
      />

      <PlayerHand
        owner="cpu"
        tiles={gameState.cpuHand}
        board={gameState.board}
        score={scores.cpu}
        isActiveTurn={gameState.turn === 'cpu' && !gameState.roundResult}
        isUserTurn={false}
      />

      <GameBoard
        board={gameState.board}
        selectedTile={selectedTile}
        playableSides={selectedPlayableSides}
        boneyardCount={gameState.boneyard.length}
        canDraw={canDraw}
        onDraw={handleUserDraw}
        onPlaceOnSide={handlePlaceOnSide}
      />

      <PlayerHand
        owner="user"
        tiles={gameState.userHand}
        board={gameState.board}
        score={scores.user}
        isActiveTurn={isUserTurn}
        isUserTurn={isUserTurn}
        canPass={canPass}
        onPass={handleUserPass}
        selectedTileId={selectedTileId}
        onSelectTile={handleSelectTile}
      />
    </main>
  );
}