import React, { useState, useEffect } from 'react';
import { Folder, Clock, Cpu, HardDrive, Wifi } from 'lucide-react';

interface StatusBarProps {
  currentDir: string;
  theme: string;
}

export default function StatusBar({ currentDir, theme }: StatusBarProps) {
  const [time, setTime] = useState(new Date());
  const [stats, setStats] = useState({
    cpu: 0,
    memory: 0,
    disk: 0
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
      // Simulate system stats
      setStats({
        cpu: Math.floor(Math.random() * 100),
        memory: Math.floor(Math.random() * 100),
        disk: 65 + Math.floor(Math.random() * 10)
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getThemeAccent = () => {
    switch (theme) {
      case 'matrix': return 'text-green-400';
      case 'cyberpunk': return 'text-pink-400';
      default: return 'text-cyan-400';
    }
  };

  const accent = getThemeAccent();

  return (
    <div className="bg-gray-900/95 backdrop-blur-sm border-t border-gray-700/50 px-4 py-2">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-4">
          {/* Current Directory */}
          <div className="flex items-center gap-2">
            <Folder className={`w-4 h-4 ${accent}`} />
            <span className="text-gray-300 font-mono">
              {currentDir.length > 40 ? '...' + currentDir.slice(-37) : currentDir}
            </span>
          </div>

          {/* Connection Status */}
          <div className="flex items-center gap-1">
            <Wifi className="w-3 h-3 text-green-400" />
            <span className="text-green-400 text-xs">Connected</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* System Stats */}
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <Cpu className="w-3 h-3 text-blue-400" />
              <span className="text-gray-400">CPU:</span>
              <span className={`${stats.cpu > 80 ? 'text-red-400' : stats.cpu > 50 ? 'text-yellow-400' : 'text-green-400'}`}>
                {stats.cpu}%
              </span>
            </div>
            
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-purple-400/20 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
              </div>
              <span className="text-gray-400">RAM:</span>
              <span className={`${stats.memory > 80 ? 'text-red-400' : stats.memory > 50 ? 'text-yellow-400' : 'text-green-400'}`}>
                {stats.memory}%
              </span>
            </div>
            
            <div className="flex items-center gap-1">
              <HardDrive className="w-3 h-3 text-orange-400" />
              <span className="text-gray-400">Disk:</span>
              <span className="text-orange-400">{stats.disk}%</span>
            </div>
          </div>

          {/* Time */}
          <div className="flex items-center gap-2">
            <Clock className={`w-4 h-4 ${accent}`} />
            <span className="text-gray-300 font-mono">
              {time.toLocaleTimeString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}