import React, { useState, useRef, useEffect } from 'react';
import { ChevronRight, Folder, File } from 'lucide-react';

interface TerminalLine {
  id: string;
  type: 'command' | 'output' | 'error';
  content: string;
  timestamp: Date;
}

interface TerminalProps {
  currentDir: string;
  onDirectoryChange: (dir: string) => void;
  theme: string;
}

const MOCK_COMMANDS = [
  'ls', 'cd', 'pwd', 'mkdir', 'touch', 'rm', 'cp', 'mv', 'cat', 'nano',
  'grep', 'find', 'chmod', 'chown', 'ps', 'kill', 'top', 'htop',
  'git', 'npm', 'yarn', 'node', 'python', 'docker', 'curl', 'wget'
];

export default function Terminal({ currentDir, onDirectoryChange, theme }: TerminalProps) {
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: '1',
      type: 'output',
      content: 'Welcome to NeoTerm v2.1.0 - The Future of Terminal Experience',
      timestamp: new Date()
    },
    {
      id: '2',
      type: 'output',
      content: 'Type "help" for available commands or start typing for autocomplete',
      timestamp: new Date()
    }
  ]);
  const [currentCommand, setCurrentCommand] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isExecuting, setIsExecuting] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    if (currentCommand.trim()) {
      const filtered = MOCK_COMMANDS.filter(cmd => 
        cmd.toLowerCase().includes(currentCommand.toLowerCase())
      );
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0 && currentCommand.length > 0);
      setSelectedSuggestion(0);
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
    }
  }, [currentCommand]);

  const executeCommand = async (command: string) => {
    const trimmedCommand = command.trim();
    if (!trimmedCommand) return;

    setIsExecuting(true);

    // Add command to history
    setCommandHistory(prev => [...prev, trimmedCommand]);
    setHistoryIndex(-1);

    // Add command line to terminal
    const commandLine: TerminalLine = {
      id: Date.now().toString(),
      type: 'command',
      content: `${currentDir} $ ${trimmedCommand}`,
      timestamp: new Date()
    };

    // Handle clear command locally
    if (trimmedCommand.toLowerCase() === 'clear') {
      setLines([]);
      setCurrentCommand('');
      setIsExecuting(false);
      return;
    }

    // Add command line immediately
    setLines(prev => [...prev, commandLine]);

    try {
      const response = await fetch("http://localhost:8000/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: trimmedCommand })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Handle directory changes
      if (data.current_dir && data.current_dir !== currentDir) {
        onDirectoryChange(data.current_dir);
      }

      // Create output lines from API response
      const outputLines: TerminalLine[] = data.output.map((line: string, idx: number) => ({
        id: (Date.now() + idx + 1).toString(),
        type: data.error ? 'error' : 'output',
        content: line,
        timestamp: new Date()
      }));

      setLines(prev => [...prev, ...outputLines]);
    } catch (error) {
      console.error('Command execution failed:', error);
      const errorLine: TerminalLine = {
        id: (Date.now() + 1).toString(),
        type: 'error',
        content: `Failed to execute command: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date()
      };
      setLines(prev => [...prev, errorLine]);
    } finally {
      setIsExecuting(false);
    }

    setCurrentCommand('');
    setShowSuggestions(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (isExecuting) {
      e.preventDefault();
      return;
    }

    if (e.key === 'Enter') {
      if (showSuggestions && suggestions[selectedSuggestion]) {
        setCurrentCommand(suggestions[selectedSuggestion]);
        setShowSuggestions(false);
      } else {
        executeCommand(currentCommand);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (showSuggestions && suggestions[selectedSuggestion]) {
        setCurrentCommand(suggestions[selectedSuggestion]);
        setShowSuggestions(false);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (showSuggestions) {
        setSelectedSuggestion(prev => prev > 0 ? prev - 1 : suggestions.length - 1);
      } else if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setCurrentCommand(commandHistory[commandHistory.length - 1 - newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (showSuggestions) {
        setSelectedSuggestion(prev => prev < suggestions.length - 1 ? prev + 1 : 0);
      } else if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setCurrentCommand(commandHistory[commandHistory.length - 1 - newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setCurrentCommand('');
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const getThemeColors = () => {
    switch (theme) {
      case 'matrix':
        return {
          accent: 'text-green-400',
          prompt: 'text-green-300',
          suggestion: 'bg-green-900/30 border-green-500/30'
        };
      case 'cyberpunk':
        return {
          accent: 'text-pink-400',
          prompt: 'text-pink-300',
          suggestion: 'bg-pink-900/30 border-pink-500/30'
        };
      default:
        return {
          accent: 'text-cyan-400',
          prompt: 'text-cyan-300',
          suggestion: 'bg-cyan-900/30 border-cyan-500/30'
        };
    }
  };

  const colors = getThemeColors();

  return (
    <div className="flex-1 flex flex-col relative">
      <div 
        ref={terminalRef}
        className="flex-1 overflow-y-auto p-4 space-y-1 font-mono text-sm scroll-smooth"
      >
        {lines.map((line) => (
          <div key={line.id} className="flex items-start gap-2 group animate-in fade-in duration-200">
            {line.type === 'command' && (
              <ChevronRight className={`w-4 h-4 mt-0.5 ${colors.accent} flex-shrink-0`} />
            )}
            {line.type === 'error' && (
              <span className="text-red-400 flex-shrink-0">✗</span>
            )}
            <span className={`
              ${line.type === 'command' ? colors.prompt : ''}
              ${line.type === 'error' ? 'text-red-300' : ''}
              ${line.type === 'output' ? 'text-gray-300' : ''}
              break-words
            `}>
              {line.content}
            </span>
            <span className="text-gray-500 text-xs ml-auto opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
              {line.timestamp.toLocaleTimeString()}
            </span>
          </div>
        ))}
        
        {/* Current input line */}
        <div className="flex items-center gap-2 relative">
          <ChevronRight className={`w-4 h-4 ${colors.accent} flex-shrink-0`} />
          <span className={colors.prompt}>{currentDir} $</span>
          <input
            ref={inputRef}
            type="text"
            value={currentCommand}
            onChange={(e) => setCurrentCommand(e.target.value)}
            onKeyDown={handleKeyDown}
            className={`flex-1 bg-transparent outline-none text-white caret-cyan-400 ${isExecuting ? 'opacity-50' : ''}`}
            disabled={isExecuting}
            spellCheck={false}
            autoComplete="off"
          />
          {isExecuting && (
            <div className="flex items-center gap-2 text-gray-400">
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
              <span className="text-xs">Executing...</span>
            </div>
          )}
        </div>
        
        {/* Suggestions */}
        {showSuggestions && (
          <div className={`ml-6 rounded-lg border ${colors.suggestion} p-2 animate-in slide-in-from-top-2 duration-150`}>
            {suggestions.map((suggestion, index) => (
              <div
                key={suggestion}
                className={`px-2 py-1 rounded cursor-pointer transition-colors ${
                  index === selectedSuggestion 
                    ? 'bg-white/10 text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
                onClick={() => {
                  setCurrentCommand(suggestion);
                  setShowSuggestions(false);
                  inputRef.current?.focus();
                }}
              >
                {suggestion}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}