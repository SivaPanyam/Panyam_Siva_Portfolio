// frontend/src/components/ArchitectureVisualizer.tsx
import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Laptop,
  Shield,
  Cpu,
  Server,
  Database,
  Zap,
  Sparkles,
  RefreshCw,
  HelpCircle,
  CornerDownRight
} from 'lucide-react';
import type { DiagramNode, DiagramConnection } from '../utils/projectData';

interface VisualizerProps {
  nodes: DiagramNode[];
  connections: DiagramConnection[];
  themeColor: string; // 'amber' | 'emerald' | 'cyan' | 'violet' | 'rose'
}

const iconMap: Record<DiagramNode['type'], React.ComponentType<{ className?: string }>> = {
  client: Laptop,
  gateway: Shield,
  orchestrator: Cpu,
  service: Server,
  db: Database,
  cache: Zap,
  queue: RefreshCw,
  ai: Sparkles
};

const themeClasses: Record<
  string,
  {
    bg: string;
    border: string;
    selectedNode: string;
    selectedRing: string;
    text: string;
  }
> = {
  amber: {
    bg: 'bg-amber-950/20',
    border: 'border-amber-500/30 hover:border-amber-400',
    selectedNode: 'border-amber-500 ring-1 ring-amber-500/50',
    selectedRing: 'border-amber-500/50',
    text: 'text-amber-300'
  },
  emerald: {
    bg: 'bg-emerald-950/20',
    border: 'border-emerald-500/30 hover:border-emerald-400',
    selectedNode: 'border-emerald-500 ring-1 ring-emerald-500/50',
    selectedRing: 'border-emerald-500/50',
    text: 'text-emerald-300'
  },
  cyan: {
    bg: 'bg-cyan-950/20',
    border: 'border-cyan-500/30 hover:border-cyan-400',
    selectedNode: 'border-cyan-500 ring-1 ring-cyan-500/50',
    selectedRing: 'border-cyan-500/50',
    text: 'text-cyan-300'
  },
  violet: {
    bg: 'bg-violet-950/20',
    border: 'border-violet-500/30 hover:border-violet-400',
    selectedNode: 'border-violet-500 ring-1 ring-violet-500/50',
    selectedRing: 'border-violet-500/50',
    text: 'text-violet-300'
  },
  rose: {
    bg: 'bg-rose-950/20',
    border: 'border-rose-500/30 hover:border-rose-400',
    selectedNode: 'border-rose-500 ring-1 ring-rose-500/50',
    selectedRing: 'border-rose-500/50',
    text: 'text-rose-300'
  }
};

const nodeTypeLabels: Record<DiagramNode['type'], string> = {
  client: 'Client / Input Interface',
  gateway: 'Parser / Gateway Layer',
  orchestrator: 'Orchestrator / Core Logic',
  service: 'Service / Evaluation Module',
  db: 'Persistent / Vector Store',
  cache: 'Cache Layer',
  queue: 'Message Buffer',
  ai: 'Model / Inference Component'
};

const nodeTechExamples: Record<DiagramNode['type'], string> = {
  client: 'Browser UI, CLI Input, Document Upload, or Log Stream',
  gateway: 'Typed Request Router, Command Lexer, Schema Validator',
  orchestrator: 'Agent Control Loop, DAG Store, or Data Pipeline',
  service: 'FastAPI Endpoint, BLEU-4 Evaluator, or Graph Renderer',
  db: 'PostgreSQL, SQLite FTS5, Qdrant, or ChromaDB',
  cache: 'Redis KV or Local In-Memory Cache',
  queue: 'Event Stream or Async Task Queue',
  ai: 'PyTorch Model, Ollama, Gemini API, SARIMA, or MockModel'
};

export default function ArchitectureVisualizer({ nodes, connections, themeColor }: VisualizerProps) {
  const [selectedNode, setSelectedNode] = useState<DiagramNode | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const theme = themeClasses[themeColor] || themeClasses.cyan;

  const renderConnection = (conn: DiagramConnection, idx: number) => {
    const fromNode = nodes.find(n => n.id === conn.from);
    const toNode = nodes.find(n => n.id === conn.to);
    if (!fromNode || !toNode) return null;

    const startX = (fromNode.x / 100) * 800;
    const startY = (fromNode.y / 100) * 400;
    const endX = (toNode.x / 100) * 800;
    const endY = (toNode.y / 100) * 400;

    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    const isLoopback = fromNode.id === toNode.id;

    let pathData: string;
    if (isLoopback) {
      pathData = `M ${startX - 20} ${startY} C ${startX - 50} ${startY - 50}, ${startX + 50} ${startY - 50}, ${startX + 20} ${startY}`;
    } else {
      const controlY = midY - (startX - endX !== 0 ? 30 : 0);
      pathData = `M ${startX} ${startY} Q ${midX} ${controlY} ${endX} ${endY}`;
    }

    return (
      <g key={idx}>
        <path d={pathData} fill="none" stroke="rgba(82, 82, 91, 0.55)" strokeWidth="2" />
        {!shouldReduceMotion && (
          <path
            d={pathData}
            fill="none"
            stroke={`url(#glowGradient-${themeColor})`}
            strokeWidth="2.5"
            strokeDasharray="8 30"
            className="animate-[dash_6s_linear_infinite]"
            style={{ strokeDashoffset: idx * 40 }}
          />
        )}
        {conn.label && (
          <foreignObject x={midX - 75} y={midY - 22} width="150" height="22" className="pointer-events-none">
            <div className="text-xs font-mono text-zinc-300 bg-black/90 border border-zinc-800 rounded px-1.5 py-0.5 text-center truncate">
              {conn.label}
            </div>
          </foreignObject>
        )}
      </g>
    );
  };

  return (
    <div className="w-full flex flex-col gap-4 font-mono select-none min-w-0">
      <div className="w-full overflow-x-auto custom-scrollbar touch-pan-x touch-pan-y border border-zinc-900 rounded-xl bg-zinc-950/80 shadow-2xl backdrop-blur-md">
        <div className="relative w-full min-w-[640px] md:min-w-0 aspect-[2/1] min-h-[300px] overflow-hidden">
          <div className="absolute inset-0 neural-grid-lines pointer-events-none" />

          <svg viewBox="0 0 800 400" className="absolute inset-0 w-full h-full z-10">
            <defs>
              <linearGradient id="glowGradient-amber" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#fbbf24" stopOpacity="1" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="glowGradient-emerald" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#34d399" stopOpacity="1" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="glowGradient-cyan" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#22d3ee" stopOpacity="1" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="glowGradient-violet" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#a78bfa" stopOpacity="1" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="glowGradient-rose" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#fb7185" stopOpacity="1" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.2" />
              </linearGradient>
            </defs>

            {connections.map((c, i) => renderConnection(c, i))}
          </svg>

          <div className="absolute inset-0 z-20 pointer-events-none">
            {nodes.map((node) => {
              const Icon = iconMap[node.type] || HelpCircle;
              const isSelected = selectedNode?.id === node.id;

              return (
                <motion.button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNode(node)}
                  className={`absolute pointer-events-auto min-h-[44px] min-w-[44px] max-w-[140px] flex items-center justify-center p-2.5 rounded-lg border bg-black/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-all duration-200 ${
                    isSelected
                      ? `${theme.selectedNode} shadow-[0_0_20px_rgba(255,255,255,0.08)]`
                      : 'border-zinc-800 hover:border-zinc-500 shadow-md'
                  }`}
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                >
                  <div className="flex flex-col items-center gap-1 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isSelected ? theme.text : 'text-zinc-300'}`} />
                    <span
                      className={`text-xs font-semibold tracking-tight px-1.5 py-0.5 rounded break-words text-center leading-tight ${
                        isSelected ? `${theme.bg} ${theme.text}` : 'text-zinc-300'
                      }`}
                    >
                      {node.label}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-300 select-none bg-black/85 border border-zinc-800 rounded-lg px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <span>Click any node to inspect component details</span>
        </div>
        <span className="md:hidden text-zinc-400 font-semibold">Swipe diagram →</span>
      </div>

      <div className="min-h-[110px]">
        <AnimatePresence mode="wait">
          {selectedNode ? (
            <motion.div
              key={selectedNode.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className={`p-5 rounded-xl border ${theme.bg} ${theme.border} backdrop-blur-md relative`}
            >
              <div className="flex flex-wrap justify-between items-start gap-4 mb-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-xs uppercase tracking-widest px-2 py-0.5 bg-black border border-zinc-800 rounded font-bold ${theme.text}`}>
                      {selectedNode.type}
                    </span>
                    <h4 className="text-sm font-bold text-white uppercase break-words">{selectedNode.label}</h4>
                  </div>
                  <span className="text-xs text-zinc-400">{nodeTypeLabels[selectedNode.type]}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNode(null)}
                  className="min-h-[44px] sm:min-h-[32px] text-zinc-300 hover:text-white text-xs cursor-pointer px-3 sm:px-2.5 py-1.5 bg-black/60 hover:bg-black border border-zinc-800 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white shrink-0"
                >
                  Clear Selection
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mt-3 text-xs pt-3 border-t border-zinc-900">
                <div className="space-y-1">
                  <div className="text-xs text-zinc-400 uppercase">Component Role</div>
                  <div className="text-zinc-200 font-sans flex items-center gap-1.5">
                    <CornerDownRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span>{nodeTechExamples[selectedNode.type]}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-zinc-400 uppercase">Layout Coordinates</div>
                  <div className="text-zinc-300 font-mono text-xs break-words">
                    X: {selectedNode.x}% / Y: {selectedNode.y}% | ID: <span className="text-white font-bold">{selectedNode.id}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-[110px] py-4 flex flex-col items-center justify-center border border-zinc-900 border-dashed rounded-xl bg-zinc-950/20 text-center px-4"
            >
              <HelpCircle className="w-5 h-5 text-zinc-400 mb-2" />
              <span className="text-xs text-zinc-400">Select a node in the diagram to inspect its responsibilities.</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -400;
          }
        }
      `}</style>
    </div>
  );
}
