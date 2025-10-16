
import React from 'react';

interface StartScreenProps {
  onStart: () => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-black bg-opacity-70">
      <h1 className="text-6xl font-bold mb-4" style={{ fontFamily: '"Courier New", Courier, monospace' }}>PONG</h1>
      <button
        onClick={onStart}
        className="mt-8 px-8 py-4 bg-white text-black text-2xl font-bold rounded-lg hover:bg-gray-200 transition-colors"
      >
        Tap to Play
      </button>
    </div>
  );
};

export default StartScreen;
