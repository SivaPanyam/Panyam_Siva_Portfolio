// frontend/src/components/Terminal.tsx
import { useState, useEffect, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '../store/uiStore';
import { commandRegistry, getAutocompleteSuggestion } from '../utils/commandRegistry';
import AsciiHeader from './AsciiHeader';
import TerminalOutput from './TerminalOutput';
import { X, Terminal as TermIcon, Folder } from 'lucide-react';

interface LogEntry {
  id: string;
  path: string;
  input: string;
  output: string | React.ReactNode;
  time: string;
}

export default function Terminal() {
  const { isTerminalOpen, toggleTerminal, toggleDevMode } = useUIStore();
  
  const [currentPath, setCurrentPath] = useState<string[]>(['~']);
  const [inputVal, setInputVal] = useState('');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [isTyping, setIsTyping] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);

  const suggestion = inputVal.trim() === '' ? '' : getAutocompleteSuggestion(inputVal, currentPath);

  // Viewport resize tracking
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!isMobile || !isTerminalOpen || typeof window === 'undefined' || !window.visualViewport) {
      return;
    }
    const vv = window.visualViewport;
    const handleViewportChange = () => {
      setViewportHeight(Math.round(vv.height));
    };
    handleViewportChange();
    vv.addEventListener('resize', handleViewportChange);
    vv.addEventListener('scroll', handleViewportChange);
    return () => {
      vv.removeEventListener('resize', handleViewportChange);
      vv.removeEventListener('scroll', handleViewportChange);
    };
  }, [isMobile, isTerminalOpen]);

  const logsEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textMeasurerRef = useRef<HTMLSpanElement>(null);

  // Auto-focus input when terminal opens
  useEffect(() => {
    if (isTerminalOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isTerminalOpen]);

  // Auto-scroll logs to bottom container
  const scrollToBottom = () => {
    if (logsEndRef.current && typeof logsEndRef.current.scrollIntoView === 'function') {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs, isTyping]);

  const pathDisplay = currentPath.join('/');

  // Command Execution Handler
  const handleCommand = async (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const newHistory = [...history, trimmed];
    setHistory(newHistory);
    setHistoryIdx(-1);

    const logId = Math.random().toString(36).substring(7);
    const parts = trimmed.split(/\s+/);
    const cmdName = parts[0].toLowerCase();
    const args = parts.slice(1);

    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    if (cmdName === 'clear') {
      setLogs([]);
      setInputVal('');
      setIsTyping(false);
      return;
    }

    setIsTyping(true);

    const command = commandRegistry[cmdName];
    let output: string | React.ReactNode = '';

    if (command) {
      try {
        output = await command.execute(args, {
          currentPath,
          setCurrentPath,
          toggleDevMode
        });
      } catch (err) {
        output = `[SYSTEM_ERROR] Failed to execute pipeline operation: ${err}`;
      }
    } else {
      output = `neural-sh: command not found: ${cmdName}. Type "help" to view directories or try "ls".`;
    }

    setLogs((prev) => [
      ...prev,
      {
        id: logId,
        path: pathDisplay,
        input: trimmed,
        output,
        time: currentTime,
      },
    ]);

    setInputVal('');
  };

  // Keyboard navigation & Shortcuts listeners
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCommand(inputVal);
    } 
    // Tab completion
    else if (e.key === 'Tab' || (e.key === 'ArrowRight' && suggestion)) {
      e.preventDefault();
      if (suggestion) {
        setInputVal((prev) => prev + suggestion);
      }
    } 
    // Up Arrow History
    else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;

      const nextIdx = historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInputVal(history[nextIdx]);
    } 
    // Down Arrow History
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (history.length === 0) return;

      if (historyIdx !== -1) {
        const nextIdx = historyIdx + 1;
        if (nextIdx >= history.length) {
          setHistoryIdx(-1);
          setInputVal('');
        } else {
          setHistoryIdx(nextIdx);
          setInputVal(history[nextIdx]);
        }
      }
    }
  };

  // Escape key closes terminal
  useEffect(() => {
    const checkEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && isTerminalOpen) {
        toggleTerminal();
      }
    };
    window.addEventListener('keydown', checkEscape);
    return () => window.removeEventListener('keydown', checkEscape);
  }, [isTerminalOpen, toggleTerminal]);

  return (
    <AnimatePresence>
      {isTerminalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm ${
            isMobile ? 'p-0' : 'p-4 md:p-6'
          }`}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Developer shell"
            initial={isMobile ? { opacity: 0, y: '100%' } : { opacity: 0, scale: 0.95, y: 15 }}
            animate={isMobile ? { opacity: 1, y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={isMobile ? { opacity: 0, y: '100%' } : { opacity: 0, scale: 0.95, y: 15 }}
            transition={isMobile ? { type: 'tween', duration: 0.3 } : { type: 'spring', stiffness: 300, damping: 28 }}
            onClick={(e) => {
              if (e.target instanceof HTMLButtonElement || (e.target as HTMLElement).closest('button')) return;
              inputRef.current?.focus();
            }}
            style={
              isMobile && viewportHeight !== null
                ? { height: `${viewportHeight}px`, maxHeight: `${viewportHeight}px` }
                : undefined
            }
            className={`bg-zinc-950/85 backdrop-blur-xl w-full flex flex-col font-mono text-zinc-300 overflow-hidden glass-panel-heavy scanlines-overlay relative ${
              isMobile 
                ? 'h-[100dvh] max-h-[100dvh] rounded-none border-none' 
                : 'border border-zinc-700/60 max-w-4xl rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] h-[78vh]'
            }`}
          >
            {/* Header Bar */}
            <div className="flex justify-between items-center gap-2 px-4 sm:px-5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top,0px))] sm:pt-3 border-b border-zinc-900 bg-zinc-950/80 z-20">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                </div>
                <div className="flex items-center gap-1.5 text-zinc-400 font-bold uppercase tracking-wider text-[11px] ml-1 sm:ml-2 min-w-0">
                  <TermIcon className="w-3.5 h-3.5 text-green-400 shrink-0" />
                  <span className="truncate">siva@neural-os: {pathDisplay} (bash)</span>
                </div>
              </div>
              <button 
                type="button"
                onClick={toggleTerminal} 
                aria-label="Close terminal"
                className="min-h-[44px] min-w-[44px] p-2 border border-zinc-800 hover:border-zinc-500 bg-zinc-950 text-zinc-400 hover:text-white rounded-lg transition-colors cursor-pointer flex items-center justify-center shrink-0"
                title="Close terminal (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Logs Console */}
            <div 
              className={`flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-4 font-mono z-10 min-w-0 overscroll-contain ${
                isMobile ? 'p-4' : 'p-6'
              }`}
              onClick={() => inputRef.current?.focus()}
            >
              <AsciiHeader />

              {/* Log Records */}
              {logs.map((log) => (
                <div key={log.id} className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-zinc-500 text-xs md:text-sm min-w-0">
                    <span className="text-green-400 font-semibold">siva@neural-os</span>
                    <span className="text-zinc-600">:</span>
                    <span className="text-cyan-400 font-medium flex items-center gap-1">
                      <Folder className="w-3 h-3 inline opacity-70" /> {log.path}
                    </span>
                    <span className="text-zinc-400 font-bold break-words">$ {log.input}</span>
                    <span className="text-[9px] text-zinc-700 ml-auto select-none">{log.time}</span>
                  </div>

                  {/* Output Rendering */}
                  <div className="pl-3 sm:pl-4 border-l border-zinc-900/80 min-w-0 overflow-x-auto">
                    <TerminalOutput 
                      content={log.output} 
                      onComplete={() => setIsTyping(false)} 
                    />
                  </div>
                </div>
              ))}

              <div ref={logsEndRef} />
            </div>

            {/* Bottom Input Prompt */}
            <div className="p-3 sm:p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom,0px))] border-t border-zinc-900 bg-zinc-950/90 z-20">
              <div className="flex items-center relative pl-1 sm:pl-2 min-w-0">
                <span className="hidden sm:inline text-green-400 font-bold text-xs md:text-sm select-none mr-1.5 shrink-0">siva@neural-os</span>
                <span className="hidden sm:inline text-zinc-600 mr-1 select-none shrink-0">:</span>
                <span className="text-cyan-400 text-xs md:text-sm select-none font-medium mr-2 shrink-0">{pathDisplay}$</span>
                
                {/* Autocomplete Dim Suggestion Overlay */}
                <div className="hidden sm:flex absolute left-[200px] sm:left-[230px] right-4 items-center pointer-events-none text-xs md:text-sm font-mono leading-none select-none">
                  <span 
                    ref={textMeasurerRef} 
                    className="text-transparent whitespace-pre overflow-hidden"
                  >
                    {inputVal}
                  </span>
                  {suggestion && (
                    <span className="text-zinc-600 whitespace-pre">
                      {suggestion}
                    </span>
                  )}
                </div>

                <input
                  ref={inputRef}
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder='Try "neofetch", "ls -la", or "cd projects"'
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="send"
                  className="flex-1 min-w-0 min-h-[44px] bg-transparent outline-none border-none text-zinc-100 placeholder:text-zinc-700 text-base sm:text-sm font-mono focus:ring-0 leading-none relative z-10"
                  autoFocus
                />

                {!isMobile && (
                  <div className="hidden sm:flex items-center gap-2 right-4 absolute select-none">
                    <span className="text-[9px] text-zinc-600 bg-zinc-900 border border-zinc-800 rounded px-1.5 py-0.5 font-mono">
                      Tab ⇥ to complete
                    </span>
                  </div>
                )}
              </div>
            </div>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
