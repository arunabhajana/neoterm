import React from 'react';
import { Terminal, Settings, Minimize2, Square, X } from 'lucide-react';

interface HeaderProps {
  onThemeChange: (theme: string) => void;
  currentTheme: string;
}

export default function Header({ onThemeChange, currentTheme }: HeaderProps) {
  const themes = [
    { id: 'default', name: 'Neo Blue', color: 'bg-gradient-to-r from-cyan-500 to-blue-500' },
    { id: 'matrix', name: 'Matrix', color: 'bg-gradient-to-r from-green-500 to-emerald-500' },
    { id: 'cyberpunk', name: 'Cyberpunk', color: 'bg-gradient-to-r from-pink-500 to-purple-500' }
  ];

  return (
    <div className="bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
              <Terminal className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-white font-semibold text-sm">NeoTerm</h1>
              <p className="text-gray-400 text-xs">v2.1.0</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Theme Selector */}
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-gray-400" />
            <select
              value={currentTheme}
              onChange={(e) => onThemeChange(e.target.value)}
              className="bg-gray-800 text-white text-sm px-3 py-1.5 rounded-lg border border-gray-600 focus:border-cyan-400 focus:outline-none transition-colors"
            >
              {themes.map(theme => (
                <option key={theme.id} value={theme.id}>
                  {theme.name}
                </option>
              ))}
            </select>
          </div>

          {/* Window Controls */}
          <div className="flex items-center gap-1">
            <button className="w-7 h-7 rounded-md bg-yellow-500/20 hover:bg-yellow-500/30 flex items-center justify-center transition-colors group">
              <Minimize2 className="w-3 h-3 text-yellow-400 group-hover:text-yellow-300" />
            </button>
            <button className="w-7 h-7 rounded-md bg-green-500/20 hover:bg-green-500/30 flex items-center justify-center transition-colors group">
              <Square className="w-3 h-3 text-green-400 group-hover:text-green-300" />
            </button>
            <button className="w-7 h-7 rounded-md bg-red-500/20 hover:bg-red-500/30 flex items-center justify-center transition-colors group">
              <X className="w-3 h-3 text-red-400 group-hover:text-red-300" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}