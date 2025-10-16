
import React from 'react';
import IphoneShell from './components/IphoneShell';
import GameScreen from './components/GameScreen';

const App: React.FC = () => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gray-900 font-mono">
      <IphoneShell>
        <GameScreen />
      </IphoneShell>
    </div>
  );
};

export default App;
