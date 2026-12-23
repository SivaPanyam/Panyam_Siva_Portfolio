// frontend/src/components/ApiFlowSimulator.tsx
import { useState } from 'react';
import { Terminal, Play, Loader, CheckCircle } from 'lucide-react';
import type { ApiStep } from '../utils/projectData';

interface ApiSimulatorProps {
  steps: ApiStep[];
  themeColor: string; // 'amber' | 'emerald' | 'cyan' | 'violet' | 'rose'
}

const methodColors: Record<string, string> = {
  GET: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
  POST: 'bg-green-500/10 text-green-300 border-green-500/30',
  PUT: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/30',
  DELETE: 'bg-red-500/10 text-red-300 border-red-500/30',
  WS: 'bg-purple-500/10 text-purple-300 border-purple-500/30'
};

const themeMaps: Record<
  string,
  {
    activeStepBorder: string;
    responseText: string;
    runBtn: string;
  }
> = {
  amber: {
    activeStepBorder: 'bg-zinc-950 border-amber-500/50 text-white shadow-md',
    responseText: 'text-amber-300 font-bold',
    runBtn: 'border-amber-500/40 hover:border-amber-400 text-amber-300 bg-amber-500/10 hover:bg-amber-500/20'
  },
  emerald: {
    activeStepBorder: 'bg-zinc-950 border-emerald-500/50 text-white shadow-md',
    responseText: 'text-emerald-300 font-bold',
    runBtn: 'border-emerald-500/40 hover:border-emerald-400 text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20'
  },
  cyan: {
    activeStepBorder: 'bg-zinc-950 border-cyan-500/50 text-white shadow-md',
    responseText: 'text-cyan-300 font-bold',
    runBtn: 'border-cyan-500/40 hover:border-cyan-400 text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20'
  },
  violet: {
    activeStepBorder: 'bg-zinc-950 border-violet-500/50 text-white shadow-md',
    responseText: 'text-violet-300 font-bold',
    runBtn: 'border-violet-500/40 hover:border-violet-400 text-violet-300 bg-violet-500/10 hover:bg-violet-500/20'
  },
  rose: {
    activeStepBorder: 'bg-zinc-950 border-rose-500/50 text-white shadow-md',
    responseText: 'text-rose-300 font-bold',
    runBtn: 'border-rose-500/40 hover:border-rose-400 text-rose-300 bg-rose-500/10 hover:bg-rose-500/20'
  }
};

export default function ApiFlowSimulator({ steps, themeColor }: ApiSimulatorProps) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState<string[] | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationProgress, setSimulationProgress] = useState<'idle' | 'running' | 'completed'>('idle');

  const activeStep = steps[activeStepIdx] || steps[0];
  const theme = themeMaps[themeColor] || themeMaps.cyan;

  const displayedLogs =
    terminalLogs ??
    (activeStep
      ? [
          `SESSION_CONSOLE // READY`,
          `========================`,
          `ENDPOINT: [${activeStep.method}] ${activeStep.endpoint}`,
          `STATUS: awaiting_trigger`,
          `Click "Run Simulation" below to inspect request/response payload.`
        ]
      : []);

  const handleSelectStep = (idx: number) => {
    setActiveStepIdx(idx);
    setTerminalLogs(null);
    setSimulationProgress('idle');
    setIsSimulating(false);
  };

  const runSimulation = async () => {
    if (isSimulating || !activeStep) return;

    setIsSimulating(true);
    setSimulationProgress('running');
    setTerminalLogs([]);

    const addLogWithDelay = (message: string, delay: number) => {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          setTerminalLogs((prev) => [...(prev ?? []), message]);
          resolve();
        }, delay);
      });
    };

    try {
      await addLogWithDelay(`[SYSTEM] Initializing request trace...`, 100);
      if (activeStep.payload) {
        if (activeStep.payload.trim().startsWith('{')) {
          await addLogWithDelay(`[REQ] PAYLOAD:\n${JSON.stringify(JSON.parse(activeStep.payload), null, 2)}`, 300);
        } else {
          await addLogWithDelay(`[REQ] PARAMS: ${activeStep.payload}`, 300);
        }
      }
      await addLogWithDelay(`[HTTP] ${activeStep.method} ${activeStep.endpoint}`, 350);
      if (activeStep.response.startsWith('{') || activeStep.response.startsWith('[')) {
        await addLogWithDelay(`[RES] DATA:\n${JSON.stringify(JSON.parse(activeStep.response), null, 2)}`, 400);
      } else {
        await addLogWithDelay(`[RES] SIGNAL: ${activeStep.response}`, 350);
      }
      await addLogWithDelay(`[COMPLETED] Sequence finished.`, 200);
      setSimulationProgress('completed');
    } catch {
      setTerminalLogs((prev) => [...(prev ?? []), `[ERROR] Could not parse simulation payload.`]);
    } finally {
      setIsSimulating(false);
    }
  };

  if (!activeStep) return null;

  return (
    <div className="grid lg:grid-cols-5 gap-6 font-mono text-xs w-full text-zinc-300 min-w-0">
      <div className="lg:col-span-2 flex flex-col gap-2.5 min-w-0">
        <div className="text-xs text-zinc-400 uppercase tracking-widest border-b border-zinc-900 pb-2 mb-1 flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>API Sequence Map</span>
        </div>

        <div className="flex flex-col gap-2 min-w-0">
          {steps.map((step, idx) => {
            const isActive = idx === activeStepIdx;
            return (
              <button
                key={step.step}
                type="button"
                onClick={() => handleSelectStep(idx)}
                className={`min-h-[44px] min-w-0 p-3.5 rounded-lg border text-left cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  isActive
                    ? theme.activeStepBorder
                    : 'bg-zinc-950/40 border-zinc-900 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                  <span
                    className={`text-xs uppercase tracking-wider px-2 py-0.5 rounded border ${
                      isActive ? 'bg-white text-black border-white font-bold' : 'bg-zinc-900 border-zinc-800 text-zinc-300'
                    }`}
                  >
                    Step 0{step.step}
                  </span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded border uppercase shrink-0 ${methodColors[step.method]}`}>
                    {step.method}
                  </span>
                </div>
                <h4 className="font-bold text-xs truncate mb-1 text-zinc-200">{step.title}</h4>
                <code className="text-xs block text-zinc-400 truncate">{step.endpoint}</code>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-3 flex flex-col gap-3 min-h-[300px] sm:min-h-[360px] min-w-0">
        <div className="flex flex-wrap justify-between items-center gap-2 bg-zinc-950 border border-zinc-900 rounded-t-lg px-3 sm:px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/60 shrink-0" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/60 shrink-0" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-500/60 shrink-0" />
            <span className="text-xs text-zinc-400 ml-1 sm:ml-2 truncate">request_trace.sh</span>
          </div>
          <span className="text-xs bg-zinc-900 border border-zinc-800 text-zinc-300 rounded px-2 py-0.5 uppercase shrink-0">
            Example Trace
          </span>
        </div>

        <div className="flex-1 bg-black/95 border-x border-b border-zinc-900 rounded-b-lg p-3.5 sm:p-5 overflow-x-auto overflow-y-auto max-h-[320px] custom-scrollbar flex flex-col gap-1.5 font-mono text-xs text-zinc-300 min-h-[200px] sm:min-h-[240px] min-w-0">
          {displayedLogs.map((log, idx) => {
            const isJson = log.startsWith('{') || log.startsWith('[') || log.includes('  "');
            const isError = log.includes('[ERROR]');
            const isSystem = log.startsWith('[SYSTEM]');
            const isResponse = log.startsWith('[RES]') || log.startsWith('[HTTP]');
            const isCompleted = log.startsWith('[COMPLETED]');

            let logColorClass = 'text-zinc-300';
            if (isError) logColorClass = 'text-red-400 font-bold';
            else if (isSystem) logColorClass = 'text-zinc-400';
            else if (isResponse) logColorClass = theme.responseText;
            else if (isCompleted) logColorClass = 'text-emerald-400 font-bold';
            else if (isJson) logColorClass = 'text-cyan-300';

            return (
              <pre key={idx} className={`whitespace-pre-wrap break-words [overflow-wrap:anywhere] font-mono text-xs ${logColorClass}`}>
                {log}
              </pre>
            );
          })}
          {isSimulating && (
            <div className="flex items-center gap-1.5 text-zinc-400 mt-1">
              <Loader className="w-3.5 h-3.5 animate-spin" />
              <span>Running trace...</span>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-zinc-900 bg-zinc-950/40 rounded-xl min-w-0">
          <div className="space-y-1 min-w-0">
            <span className="text-xs text-zinc-400 uppercase block">Step Description</span>
            <p className="text-xs text-zinc-300 leading-relaxed font-sans break-words">{activeStep.description}</p>
          </div>

          <button
            type="button"
            onClick={runSimulation}
            disabled={isSimulating}
            className={`min-h-[44px] w-full sm:w-auto px-4 py-2.5 border rounded-lg font-semibold tracking-wider text-xs uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              isSimulating
                ? 'border-zinc-800 text-zinc-400 bg-zinc-900/20'
                : simulationProgress === 'completed'
                ? 'border-emerald-500/40 hover:border-emerald-400 text-emerald-300 bg-emerald-500/10'
                : theme.runBtn
            }`}
          >
            {isSimulating ? (
              <>
                <Loader className="w-3.5 h-3.5 animate-spin" />
                <span>Running...</span>
              </>
            ) : simulationProgress === 'completed' ? (
              <>
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Sequence Done</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run Simulation</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
