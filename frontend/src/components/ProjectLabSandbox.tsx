// frontend/src/components/ProjectLabSandbox.tsx
import { useState } from 'react';
import {
  Play,
  Pause,
  CheckCircle2,
  Terminal,
  ShieldAlert,
  Cpu,
  Leaf,
  Database,
  BarChart2,
  Shield,
  Sparkles,
  BookOpen,
  Target
} from 'lucide-react';

interface SandboxProps {
  projectId: string;
  themeColor?: string;
}

export default function ProjectLabSandbox({ projectId }: SandboxProps) {
  // 1. AGENTBENCH LITE SANDBOX
  const [agentStrategy, setAgentStrategy] = useState<'baseline' | 'recovery'>('recovery');
  const [agentRunning, setAgentRunning] = useState(false);
  const [agentStep, setAgentStep] = useState(0);
  const [agentLogs, setAgentLogs] = useState<string[]>([
    '[INIT] Deterministic MockModel suite (31 tasks, Python 3.12.10)',
    '[READY] Select a strategy and click "Run Benchmark Sample".'
  ]);

  const runAgentTest = () => {
    if (agentRunning) return;
    setAgentRunning(true);
    setAgentStep(0);
    setAgentLogs(['[INIT] Executing MockModel task under strategy: ' + agentStrategy.toUpperCase()]);

    const steps =
      agentStrategy === 'baseline'
        ? [
            '[STEP 1] MockModel requests: lookup_customer(id="USR_4920")',
            '[FAULT] validation_error: expected int "id", received str',
            '[RESULT] Baseline halts without retry: 15/31 suite baseline pass rate.'
          ]
        : [
            '[STEP 1] MockModel requests: lookup_customer(id="USR_4920")',
            '[FAULT] validation_error: expected int "id", received str',
            '[BOUNDED RETRY] Typed error frame returned (retries_left=1)',
            '[STEP 2] MockModel retries: lookup_customer(id=4920) -> 200 OK',
            '[RESULT] Bounded recovery passes task: 18/31 suite pass rate.'
          ];

    steps.forEach((msg, idx) => {
      setTimeout(() => {
        setAgentLogs(prev => [...prev, msg]);
        setAgentStep(idx + 1);
        if (idx === steps.length - 1) {
          setAgentRunning(false);
        }
      }, (idx + 1) * 500);
    });
  };

  // 2. MASTRA SENTINEL SANDBOX
  const [sentinelStage, setSentinelStage] = useState<'ingested' | 'retrieved' | 'reviewed'>('ingested');

  // 3. IMAGE CAPTIONING SANDBOX
  const [captionArch, setCaptionArch] = useState<'cnn-lstm' | 'vit-attn'>('vit-attn');

  // 4. GITOPS WARROOM SANDBOX
  const [resolvedIncident, setResolvedIncident] = useState(false);

  // 5. AGRICAST SANDBOX
  const [forecastHorizon, setForecastHorizon] = useState<7 | 14 | 30>(14);

  // 6. LOCAL-RAG COSINE ENGINE
  const [vA, setVA] = useState<[number, number, number]>([0.8, 0.6, 0.0]);
  const [vB, setVB] = useState<[number, number, number]>([0.6, 0.8, 0.0]);
  const computeCosine = (a: [number, number, number], b: [number, number, number]) => {
    const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const normA = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1;
    const normB = Math.sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2]) || 1;
    return dot / (normA * normB);
  };
  const cosineScore = computeCosine(vA, vB);

  // 7. RECALL-OS HYBRID RRF SANDBOX
  const [searchQuery, setSearchQuery] = useState('sqlite fts5 index');

  // 8. VOICEKISAN SANDBOX
  const [selectedCrop, setSelectedCrop] = useState('tomato');
  const [selectedDistrict, setSelectedDistrict] = useState('Kurnool');
  const [voiceOutput, setVoiceOutput] = useState('Ready to run regional voice-to-advisory lookup.');

  const runVoiceLookup = () => {
    setVoiceOutput(
      `Transcribed query for ${selectedCrop} in ${selectedDistrict} APMC -> looked up crop record -> synthesized spoken advisory.`
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. AGENTBENCH LITE */}
      {projectId === 'agentbench' && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-zinc-900 pb-3">
            <h4 className="text-sm font-bold text-white uppercase flex items-center gap-2">
              <Cpu className="w-4 h-4 text-amber-400" /> AgentBench Lite MockModel Benchmark
            </h4>
            <span className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded font-mono">
              15/31 → 18/31 Tasks
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="text-xs font-mono text-zinc-300 block">Select Execution Strategy</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAgentStrategy('baseline')}
                    className={`min-h-[44px] py-2 px-3 border text-xs font-mono rounded-lg transition-all cursor-pointer ${
                      agentStrategy === 'baseline'
                        ? 'border-red-500 bg-red-500/10 text-red-300 font-bold'
                        : 'border-zinc-800 bg-zinc-900/40 text-zinc-300'
                    }`}
                  >
                    Baseline (15/31)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAgentStrategy('recovery')}
                    className={`min-h-[44px] py-2 px-3 border text-xs font-mono rounded-lg transition-all cursor-pointer ${
                      agentStrategy === 'recovery'
                        ? 'border-amber-500 bg-amber-500/10 text-amber-300 font-bold'
                        : 'border-zinc-800 bg-zinc-900/40 text-zinc-300'
                    }`}
                  >
                    Bounded Retry (18/31)
                  </button>
                </div>
              </div>

              <div className="p-3 border border-zinc-800 bg-zinc-950/80 rounded-lg text-xs font-mono space-y-1.5 text-zinc-300">
                <div>Runtime: Python 3.11+ (tested on 3.12.10)</div>
                <div>Model: Deterministic MockModel (31 tasks)</div>
              </div>

              <button
                type="button"
                onClick={runAgentTest}
                disabled={agentRunning}
                className="w-full min-h-[44px] py-3 border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-mono font-bold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {agentRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {agentRunning ? 'Running Trace...' : 'Run Benchmark Sample'}
              </button>
            </div>

            <div className="border border-zinc-800 bg-black/90 p-4 rounded-xl flex flex-col justify-between font-mono text-xs min-h-[200px] min-w-0">
              <div className="text-zinc-300 uppercase tracking-wider border-b border-zinc-900 pb-2 mb-2 flex justify-between gap-2">
                <span>Execution Trace</span>
                <span className="text-amber-300">Step {agentStep}</span>
              </div>
              <div className="space-y-1.5 overflow-x-auto overflow-y-auto max-h-[160px] text-left min-w-0">
                {agentLogs.map((log, i) => (
                  <div
                    key={i}
                    className={
                      log.includes('[RESULT]')
                        ? 'text-emerald-300'
                        : log.includes('[FAULT]')
                        ? 'text-amber-300 font-bold'
                        : 'text-zinc-300'
                    }
                  >
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MASTRA SENTINEL */}
      {projectId === 'mastra-sentinel' && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-zinc-900 pb-3">
            <h4 className="text-sm font-bold text-white uppercase flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" /> Mastra Sentinel Triage Workflow
            </h4>
            <span className="text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-0.5 rounded font-mono">
              Recommend-Only (No Auto-Execution)
            </span>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 font-mono text-xs">
            <button
              type="button"
              onClick={() => setSentinelStage('ingested')}
              className={`min-h-[44px] p-3 rounded-lg border text-left cursor-pointer ${
                sentinelStage === 'ingested' ? 'border-cyan-500 bg-cyan-500/10 text-white' : 'border-zinc-800 text-zinc-300'
              }`}
            >
              1. Log Ingestion &amp; Incident Creation
            </button>
            <button
              type="button"
              onClick={() => setSentinelStage('retrieved')}
              className={`min-h-[44px] p-3 rounded-lg border text-left cursor-pointer ${
                sentinelStage === 'retrieved' ? 'border-cyan-500 bg-cyan-500/10 text-white' : 'border-zinc-800 text-zinc-300'
              }`}
            >
              2. Qdrant Runbook Lookup
            </button>
            <button
              type="button"
              onClick={() => setSentinelStage('reviewed')}
              className={`min-h-[44px] p-3 rounded-lg border text-left cursor-pointer ${
                sentinelStage === 'reviewed' ? 'border-cyan-500 bg-cyan-500/10 text-white' : 'border-zinc-800 text-zinc-300'
              }`}
            >
              3. Recommended Remediation
            </button>
          </div>

          <div className="p-4 border border-zinc-800 bg-zinc-950 rounded-xl font-mono text-xs text-zinc-300 space-y-2">
            {sentinelStage === 'ingested' && (
              <p>Incoming service error logs create a tracked incident record and push a live update to the triage dashboard.</p>
            )}
            {sentinelStage === 'retrieved' && (
              <p>Agents query Qdrant for matching operational runbooks linked to the incident error signature.</p>
            )}
            {sentinelStage === 'reviewed' && (
              <p>Recommended remediation steps are presented to the engineer on the dashboard. Commands are never auto-executed.</p>
            )}
          </div>
        </div>
      )}

      {/* 3. IMAGE CAPTIONING */}
      {projectId === 'image-captioning' && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-zinc-900 pb-3">
            <h4 className="text-sm font-bold text-white uppercase flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" /> Flickr8k Architecture Comparison
            </h4>
            <span className="text-xs text-violet-300 bg-violet-500/10 border border-violet-500/20 px-2.5 py-0.5 rounded font-mono">
              BLEU-4: 17.47 → 22.17
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
            <button
              type="button"
              onClick={() => setCaptionArch('cnn-lstm')}
              className={`min-h-[44px] p-3 rounded-lg border text-left cursor-pointer ${
                captionArch === 'cnn-lstm' ? 'border-violet-500 bg-violet-500/10 text-white' : 'border-zinc-800 text-zinc-300'
              }`}
            >
              Baseline: CNN-LSTM (17.47 BLEU-4)
            </button>
            <button
              type="button"
              onClick={() => setCaptionArch('vit-attn')}
              className={`min-h-[44px] p-3 rounded-lg border text-left cursor-pointer ${
                captionArch === 'vit-attn' ? 'border-violet-500 bg-violet-500/10 text-white' : 'border-zinc-800 text-zinc-300'
              }`}
            >
              ViT / Adaptive Attention (22.17 BLEU-4)
            </button>
          </div>

          <div className="p-4 border border-zinc-800 bg-zinc-950 rounded-xl font-sans text-xs text-zinc-300 space-y-2">
            {captionArch === 'cnn-lstm' ? (
              <p>
                <strong>Baseline CNN-LSTM:</strong> Encodes the image into a single global vector and decodes tokens sequentially with an LSTM. Measured corpus BLEU-4 on Flickr8k: <strong>17.47</strong>.
              </p>
            ) : (
              <p>
                <strong>ViT / Adaptive Attention:</strong> Preserves spatial patch embeddings and applies adaptive attention during decoding. Measured corpus BLEU-4 on Flickr8k: <strong>22.17</strong>.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 4. GITOPS WARROOM */}
      {projectId === 'gitops' && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-zinc-900 pb-3">
            <h4 className="text-sm font-bold text-white uppercase flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" /> GitOps WarRoom Recovery Sandbox
            </h4>
            <span className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 px-2.5 py-0.5 rounded font-mono">
              14 Interactive Scenarios
            </span>
          </div>

          <div className="border border-zinc-800 bg-zinc-950 p-4 rounded-xl space-y-3 font-mono text-xs">
            <div className="text-rose-300 font-bold uppercase tracking-wider">
              Scenario Sample: Accidental Hard Reset on Release Branch
            </div>
            <p className="text-zinc-300 font-sans">
              Inspect the commit DAG and recover the unreachable commit pointer using reflog commands in the browser sandbox.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setResolvedIncident(true)}
                className="min-h-[44px] py-2.5 px-4 bg-rose-500/10 border border-rose-500/30 hover:border-rose-400 text-rose-300 font-bold rounded cursor-pointer break-words text-left max-w-full"
              >
                Run: git reflog && git reset --hard HEAD@&#123;1&#125;
              </button>
              {resolvedIncident && (
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4" /> Commit pointer restored in virtual DAG.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. AGRICAST */}
      {projectId === 'agricast' && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-zinc-900 pb-3">
            <h4 className="text-sm font-bold text-white uppercase flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-emerald-400" /> APMC SARIMA Benchmark
            </h4>
            <span className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded font-mono">
              12.58% MAPE
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {([7, 14, 30] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setForecastHorizon(h)}
                className={`min-h-[44px] py-2 px-4 border rounded font-mono text-xs cursor-pointer ${
                  forecastHorizon === h ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-bold' : 'border-zinc-800 text-zinc-300'
                }`}
              >
                {h}-Day Window
              </button>
            ))}
          </div>

          <div className="border border-zinc-800 bg-black/90 p-6 rounded-xl flex flex-col items-center justify-center font-mono text-center">
            <div className="text-xs text-zinc-400 uppercase tracking-widest mb-2">SARIMA Benchmark Error</div>
            <div className="text-3xl font-black text-emerald-400 mb-1">12.58% MAPE</div>
            <div className="text-xs text-zinc-300">Selected inspection window: {forecastHorizon} days</div>
          </div>
        </div>
      )}

      {/* 6. LOCAL-RAG */}
      {projectId === 'localrag' && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-zinc-900 pb-3">
            <h4 className="text-sm font-bold text-white uppercase flex items-center gap-2">
              <Terminal className="w-4 h-4 text-violet-400" /> Cosine Similarity Explorer (Python 3.12 Stack)
            </h4>
            <span className="text-xs text-violet-300 bg-violet-500/10 border border-violet-500/20 px-2.5 py-0.5 rounded font-mono">
              Hybrid Retrieval
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="text-xs font-mono text-zinc-300 block">Query Vector Dimensions</span>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-3">
                  {[0, 1, 2].map((idx) => (
                    <div key={idx} className="space-y-1">
                      <label htmlFor={`va-${idx}`} className="text-xs text-zinc-400 font-mono block">
                        Dim {idx + 1}
                      </label>
                      <input
                        id={`va-${idx}`}
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={vA[idx]}
                        onChange={(e) => {
                          const next: [number, number, number] = [...vA];
                          next[idx] = parseFloat(e.target.value);
                          setVA(next);
                        }}
                        className="w-full min-h-[44px] accent-violet-500"
                      />
                      <div className="text-xs font-mono text-white text-center">{vA[idx]}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-mono text-zinc-300 block">Document Vector Dimensions</span>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-3">
                  {[0, 1, 2].map((idx) => (
                    <div key={idx} className="space-y-1">
                      <label htmlFor={`vb-${idx}`} className="text-xs text-zinc-400 font-mono block">
                        Dim {idx + 1}
                      </label>
                      <input
                        id={`vb-${idx}`}
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={vB[idx]}
                        onChange={(e) => {
                          const next: [number, number, number] = [...vB];
                          next[idx] = parseFloat(e.target.value);
                          setVB(next);
                        }}
                        className="w-full min-h-[44px] accent-violet-500"
                      />
                      <div className="text-xs font-mono text-white text-center">{vB[idx]}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="border border-zinc-800 bg-zinc-950 p-4 rounded-xl flex flex-col justify-center items-center text-center font-mono">
              <div className="text-xs text-zinc-400 uppercase tracking-widest mb-2">Computed Cosine Similarity</div>
              <div className="text-4xl font-black text-violet-300 mb-2">{cosineScore.toFixed(4)}</div>
              <div className="text-xs text-zinc-300 max-w-xs">
                Combined with lexical search in the Python 3.12 hybrid retrieval pipeline.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. RECALL-OS */}
      {projectId === 'recallos' && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-zinc-900 pb-3">
            <h4 className="text-sm font-bold text-white uppercase flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" /> SQLite + Hybrid RRF Index
            </h4>
            <span className="text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-0.5 rounded font-mono">
              Prototype
            </span>
          </div>
          <div className="space-y-3 font-mono text-xs">
            <label htmlFor="recall-query" className="text-zinc-300 block">
              Sample Query Input
            </label>
            <input
              id="recall-query"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[44px] p-2.5 border border-zinc-800 bg-zinc-900 text-base sm:text-xs text-white rounded font-mono focus:border-cyan-500 outline-none"
            />
            <div className="p-4 border border-zinc-800 bg-zinc-950 rounded-xl text-zinc-300">
              Querying <span className="text-cyan-300 font-bold">"{searchQuery || '...'}"</span> merges SQLite FTS5 full-text matches with dense vector ranks via Reciprocal Rank Fusion (RRF).
            </div>
          </div>
        </div>
      )}

      {/* 8. VOICEKISAN */}
      {projectId === 'voicekisan' && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-zinc-900 pb-3">
            <h4 className="text-sm font-bold text-white uppercase flex items-center gap-2">
              <Leaf className="w-4 h-4 text-emerald-400" /> Regional Voice-to-Advisory Prototype
            </h4>
            <span className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded font-mono">
              Prototype
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-4 font-mono text-xs">
            <div className="space-y-3">
              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
                <select
                  aria-label="Select crop"
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value)}
                  className="min-h-[44px] p-2 border border-zinc-800 bg-zinc-900 text-base sm:text-xs text-white rounded"
                >
                  <option value="tomato">Tomato</option>
                  <option value="onion">Onion</option>
                  <option value="chilli">Chilli</option>
                  <option value="potato">Potato</option>
                </select>
                <select
                  aria-label="Select APMC market"
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="min-h-[44px] p-2 border border-zinc-800 bg-zinc-900 text-base sm:text-xs text-white rounded"
                >
                  <option value="Kurnool">Kurnool APMC</option>
                  <option value="Nashik">Nashik APMC</option>
                  <option value="Kolar">Kolar APMC</option>
                </select>
              </div>
              <button
                type="button"
                onClick={runVoiceLookup}
                className="w-full min-h-[44px] py-2.5 border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 font-bold rounded cursor-pointer"
              >
                Preview Pipeline Flow
              </button>
            </div>
            <div className="p-4 border border-zinc-800 bg-zinc-950 rounded-xl text-zinc-300 font-sans">
              {voiceOutput}
            </div>
          </div>
        </div>
      )}

      {/* 9. STUDY BUDDY */}
      {projectId === 'study-buddy' && (
        <div className="p-5 border border-zinc-800 bg-zinc-950 rounded-xl font-sans text-xs text-zinc-300 space-y-2">
          <div className="flex items-center gap-2 font-mono font-bold text-violet-300 uppercase">
            <BookOpen className="w-4 h-4" /> Study Buddy Pipeline Overview
          </div>
          <p>
            Parses PDF and DOCX syllabus files client-side with PDF.js and Mammoth, generates structured study plans and quizzes via Gemini API, and stores progress in Supabase PostgreSQL.
          </p>
        </div>
      )}

      {/* 10. SPECFORGE */}
      {projectId === 'specforge' && (
        <div className="p-5 border border-zinc-800 bg-zinc-950 rounded-xl font-sans text-xs text-zinc-300 space-y-2">
          <div className="flex items-center gap-2 font-mono font-bold text-amber-300 uppercase">
            <Target className="w-4 h-4" /> SpecForge — In Progress
          </div>
          <p>
            Active development: structured specification and engineering workflow prototype. Benchmarks and deployment details will be added once stabilized.
          </p>
        </div>
      )}
    </div>
  );
}
