import React, { useState } from 'react';
import Terminal from './components/Terminal';
import Header from './components/Header';
import StatusBar from './components/StatusBar';

function App() {
  const [currentDir, setCurrentDir] = useState('/home/user/projects/neoterm');
  const [theme, setTheme] = useState('default');

  const getBackgroundGradient = () => {
    switch (theme) {
      case 'matrix':
        return 'bg-gradient-to-br from-black via-green-950/20 to-green-900/30';
      case 'cyberpunk':
        return 'bg-gradient-to-br from-black via-purple-950/20 to-pink-900/30';
      default:
        return 'bg-gradient-to-br from-black via-blue-950/20 to-cyan-900/30';
    }
  };

  return (
    <div className={`min-h-screen ${getBackgroundGradient()} flex flex-col`}>
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-cyan-500/5 animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-blue-500/5 animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-purple-500/3 animate-pulse" style={{ animationDelay: '4s' }} />
      </div>

      {/* Grid pattern overlay */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div className="w-full h-full" style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Main terminal window */}
      <div className="relative z-10 flex-1 m-4 rounded-xl border border-gray-700/50 bg-black/40 backdrop-blur-xl shadow-2xl overflow-hidden">
        <Header onThemeChange={setTheme} currentTheme={theme} />
        
        <div className="flex flex-col h-full">
          <Terminal 
            currentDir={currentDir}
            onDirectoryChange={setCurrentDir}
            theme={theme}
          />
        </div>
        
        <StatusBar currentDir={currentDir} theme={theme} />
      </div>
    </div>
  );
}

export default App;