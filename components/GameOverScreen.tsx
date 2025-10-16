
import React from 'react';

interface GameOverScreenProps {
  winner: string;
  onRestart: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({ winner, onRestart }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-black bg-opacity-70">
      <h1 className="text-5xl font-bold mb-4" style={{ fontFamily: '"Courier New", Courier, monospace' }}>
        {winner} Wins!
      </h1>
      <button
        onClick={onRestart}
        className="mt-8 px-8 py-4 bg-white text-black text-2xl font-bold rounded-lg hover:bg-gray-200 transition-colors"
      >
        Play Again
      </button>
    </div>
  );
};

export default GameOverScreen;
