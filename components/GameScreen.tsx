
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { GameState, GameObject, Ball } from '../types';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  PADDLE_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_PADDING,
  BALL_SIZE,
  INITIAL_BALL_SPEED,
  WINNING_SCORE,
} from '../constants';
import StartScreen from './StartScreen';
import GameOverScreen from './GameOverScreen';

const GameScreen: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>(GameState.Start);
  const [scores, setScores] = useState({ player: 0, ai: 0 });
  const [winner, setWinner] = useState<string | null>(null);

  const playerPaddle = useRef<GameObject>({
    x: PADDLE_PADDING,
    y: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
  });

  const aiPaddle = useRef<GameObject>({
    x: GAME_WIDTH - PADDLE_WIDTH - PADDLE_PADDING,
    y: GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
  });

  const ball = useRef<Ball>({
    x: GAME_WIDTH / 2,
    y: GAME_HEIGHT / 2,
    width: BALL_SIZE,
    height: BALL_SIZE,
    dx: INITIAL_BALL_SPEED * (Math.random() > 0.5 ? 1 : -1),
    dy: INITIAL_BALL_SPEED * (Math.random() > 0.5 ? 1 : -1),
  });

  const resetBall = useCallback((direction: number = 1) => {
    ball.current.x = GAME_WIDTH / 2;
    ball.current.y = GAME_HEIGHT / 2;
    let newDx = 0;
    while(Math.abs(newDx) <= 2 || Math.abs(newDx) >= INITIAL_BALL_SPEED - 1) {
        newDx = (Math.random() * INITIAL_BALL_SPEED * 2 - INITIAL_BALL_SPEED);
    }
    ball.current.dx = newDx * direction;
    ball.current.dy = Math.sqrt(INITIAL_BALL_SPEED * INITIAL_BALL_SPEED - ball.current.dx * ball.current.dx) * (Math.random() > 0.5 ? 1 : -1);
  }, []);

  const resetGame = useCallback(() => {
    setScores({ player: 0, ai: 0 });
    playerPaddle.current.y = GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    aiPaddle.current.y = GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    resetBall();
    setWinner(null);
    setGameState(GameState.Playing);
  }, [resetBall]);
  
  const handleStart = () => {
    resetGame();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const scaleY = GAME_HEIGHT / rect.height;
      const newY = (e.clientY - rect.top) * scaleY - PADDLE_HEIGHT / 2;
      playerPaddle.current.y = Math.max(
        0,
        Math.min(newY, GAME_HEIGHT - PADDLE_HEIGHT)
      );
    };

    const canvas = canvasRef.current;
    if (gameState === GameState.Playing) {
      canvas?.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      canvas?.removeEventListener('mousemove', handleMouseMove);
    };
  }, [gameState]);

  useEffect(() => {
    if (scores.player === WINNING_SCORE) {
      setWinner('Player');
      setGameState(GameState.GameOver);
    } else if (scores.ai === WINNING_SCORE) {
      setWinner('AI');
      setGameState(GameState.GameOver);
    }
  }, [scores]);

  useEffect(() => {
    let animationFrameId: number;

    const gameLoop = () => {
      if (gameState !== GameState.Playing) {
        return;
      }
      
      const ctx = canvasRef.current?.getContext('2d');
      if (!ctx) return;

      // Update logic
      // Ball movement
      ball.current.x += ball.current.dx;
      ball.current.y += ball.current.dy;

      // AI movement
      const aiCenter = aiPaddle.current.y + PADDLE_HEIGHT / 2;
      const ballCenter = ball.current.y + BALL_SIZE / 2;
      const diff = ballCenter - aiCenter;
      if (Math.abs(diff) > 1) {
        aiPaddle.current.y += diff * 0.085; // AI speed/difficulty
      }
      aiPaddle.current.y = Math.max(0, Math.min(aiPaddle.current.y, GAME_HEIGHT - PADDLE_HEIGHT));

      // Collision detection: top/bottom walls
      if (ball.current.y <= 0 || ball.current.y + BALL_SIZE >= GAME_HEIGHT) {
        ball.current.dy *= -1;
      }

      // Collision detection: paddles
      const checkCollision = (paddle: GameObject, b: Ball) => {
        return (
          b.x < paddle.x + paddle.width &&
          b.x + b.width > paddle.x &&
          b.y < paddle.y + paddle.height &&
          b.y + b.height > paddle.y
        );
      };

      if (checkCollision(playerPaddle.current, ball.current)) {
        const relativeIntersectY = (playerPaddle.current.y + PADDLE_HEIGHT / 2) - (ball.current.y + BALL_SIZE / 2);
        const normalizedIntersectY = relativeIntersectY / (PADDLE_HEIGHT / 2);
        const bounceAngle = normalizedIntersectY * (Math.PI / 3);
        
        ball.current.dx = INITIAL_BALL_SPEED * Math.cos(bounceAngle);
        ball.current.dy = INITIAL_BALL_SPEED * -Math.sin(bounceAngle);
        ball.current.x = playerPaddle.current.x + playerPaddle.current.width;
      }

      if (checkCollision(aiPaddle.current, ball.current)) {
         const relativeIntersectY = (aiPaddle.current.y + PADDLE_HEIGHT / 2) - (ball.current.y + BALL_SIZE / 2);
        const normalizedIntersectY = relativeIntersectY / (PADDLE_HEIGHT / 2);
        const bounceAngle = normalizedIntersectY * (Math.PI / 3);

        ball.current.dx = -INITIAL_BALL_SPEED * Math.cos(bounceAngle);
        ball.current.dy = INITIAL_BALL_SPEED * -Math.sin(bounceAngle);
        ball.current.x = aiPaddle.current.x - ball.current.width;
      }

      // Score detection
      if (ball.current.x + BALL_SIZE < 0) {
        setScores(s => ({ ...s, ai: s.ai + 1 }));
        resetBall(1);
      } else if (ball.current.x > GAME_WIDTH) {
        setScores(s => ({ ...s, player: s.player + 1 }));
        resetBall(-1);
      }

      // Drawing logic
      ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.fillStyle = 'white';

      // Draw center line
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(GAME_WIDTH / 2, 0);
      ctx.lineTo(GAME_WIDTH / 2, GAME_HEIGHT);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Draw paddles
      ctx.fillRect(playerPaddle.current.x, playerPaddle.current.y, PADDLE_WIDTH, PADDLE_HEIGHT);
      ctx.fillRect(aiPaddle.current.x, aiPaddle.current.y, PADDLE_WIDTH, PADDLE_HEIGHT);

      // Draw ball
      ctx.fillRect(ball.current.x, ball.current.y, BALL_SIZE, BALL_SIZE);

      // Draw scores
      ctx.font = '60px "Courier New", Courier, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(scores.player.toString(), GAME_WIDTH / 4, 70);
      ctx.fillText(scores.ai.toString(), (GAME_WIDTH / 4) * 3, 70);
      
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    if (gameState === GameState.Playing) {
      animationFrameId = requestAnimationFrame(gameLoop);
    }
    
    // Initial draw for start/game over screens
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && gameState !== GameState.Playing) {
      ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [gameState, scores, resetBall]);

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={GAME_WIDTH}
        height={GAME_HEIGHT}
        className="w-full h-full"
      />
      {gameState === GameState.Start && <StartScreen onStart={handleStart} />}
      {gameState === GameState.GameOver && winner && <GameOverScreen winner={winner} onRestart={handleStart} />}
    </div>
  );
};

export default GameScreen;

