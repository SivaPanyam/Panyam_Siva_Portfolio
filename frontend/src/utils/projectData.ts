// frontend/src/utils/projectData.ts

export interface TechItem {
  name: string;
  category: 'Frontend' | 'Backend' | 'AI/ML' | 'Infrastructure' | 'Database' | 'Queue' | 'Cache';
}

export interface DiagramNode {
  id: string;
  label: string;
  type: 'client' | 'gateway' | 'orchestrator' | 'service' | 'db' | 'cache' | 'queue' | 'ai';
  x: number; // 0-100 percentage layout
  y: number; // 0-100 percentage layout
}

export interface DiagramConnection {
  from: string;
  to: string;
  label?: string;
}

export interface ApiStep {
  step: number;
  title: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'WS';
  payload?: string;
  response: string;
  description: string;
}

export interface ChallengeItem {
  title: string;
  desc: string;
  solution: string;
}

export interface OptimizationItem {
  metric: string;
  value: string;
  description: string;
}

export interface ProjectData {
  id: string;
  title: string;
  tagline: string;
  category: 'featured' | 'more';
  status: 'Completed' | 'Prototype' | 'Demo' | 'In progress' | 'Benchmark';
  concreteResult: string;
  runtimeNote?: string;
  liveDemoUrl?: string;
  visualPreview?: 'caption-comparison' | 'git-dag';
  themeColor: string; // Tailwind accent color ('amber' | 'emerald' | 'cyan' | 'violet' | 'rose')
  glowColor: string; // Hex glow color
  iconName: string; // Key for Lucide icons
  summary: string;
  githubUrl?: string;

  // Case study modal data
  problemStatement: string;
  solutionArchitecture: string;
  keyFeatures: string[];
  techStack: TechItem[];
  challenges: ChallengeItem[];
  optimizations: OptimizationItem[];
  roadmap: string[];
  deployment: {
    platform: string;
    cicd: string;
    telemetry: string;
    rawConfig: string;
  };

  // Interactive Visual Data
  architecture: {
    nodes: DiagramNode[];
    connections: DiagramConnection[];
  };
  apiFlow: ApiStep[];
  developmentNotes?: string;
}

export const portfolioProjects: ProjectData[] = [
  // =========================================================================
  // 1. AGENTBENCH LITE (FEATURED #1)
  // =========================================================================
  {
    id: 'agentbench',
    title: 'AgentBench Lite',
    tagline: 'Deterministic AI Agent Reliability & Bounded Self-Correction Test Harness',
    category: 'featured',
    status: 'Benchmark',
    concreteResult:
      'Improved completion from 15/31 to 18/31 tasks in a deterministic MockModel benchmark with bounded retries.',
    runtimeNote: 'Python 3.11+; tested on 3.12.10',
    themeColor: 'amber',
    glowColor: '#f59e0b',
    iconName: 'Cpu',
    githubUrl: 'https://github.com/SivaPanyam/AgentBench-Lite',
    summary:
      'A deterministic benchmark harness that measures LLM tool-calling failure modes, step-limit enforcement, and bounded retry recovery across multi-step tasks.',
    problemStatement:
      'Tool-using LLM agents frequently fail when tool calls encounter unknown tool names, schema validation errors, or transient runtime faults, often entering unrecoverable loops without structured feedback.',
    solutionArchitecture:
      'Built a reproducible Python harness comparing a baseline execution loop against a bounded recovery strategy using a deterministic MockModel. Injects controlled tool faults and feeds typed error frames back to the model within strict retry and step limits.',
    keyFeatures: [
      'Deterministic MockModel Benchmark: Evaluates 31 reproducible tasks with repeatable seed state.',
      'Bounded Recovery Loop: Caps execution steps and retries to prevent runaway tool loops.',
      'Fault-Injection Tool Registry: Simulates unknown tool invocations, schema mismatches, and runtime exceptions.',
      'Structured JSON Audit Output: Exports per-task pass/fail counts and step traces for regression comparison.'
    ],
    techStack: [
      { name: 'Python 3.11+ (3.12.10)', category: 'Backend' },
      { name: 'Dataclasses & Typing', category: 'Backend' },
      { name: 'Pytest Suite', category: 'Backend' },
      { name: 'JSON Benchmark Logs', category: 'Database' }
    ],
    challenges: [
      {
        title: 'Isolating Recovery Behavior from Model Variance',
        desc: 'Live LLM calls fluctuate across runs, making it difficult to attribute task gains to the recovery loop itself.',
        solution:
          'Implemented a deterministic MockModel benchmark runner over 31 structured tasks so baseline (15/31) vs. bounded recovery (18/31) comparisons are repeatable.'
      }
    ],
    optimizations: [
      {
        metric: 'Task Completion',
        value: '15/31 → 18/31',
        description: 'Measured improvement in the deterministic MockModel benchmark with bounded retries.'
      },
      {
        metric: 'Verified Runtime',
        value: 'Python 3.12.10',
        description: 'Compatible with Python 3.11+ and verified via pytest test runs.'
      }
    ],
    roadmap: [
      'Phase 1: Expand fault-injection categories for partial JSON schema truncation.',
      'Phase 2: Compare open-weight local models against the deterministic MockModel baseline.'
    ],
    deployment: {
      platform: 'Local Python 3.11+ / 3.12.10 CLI & CI test runner',
      cicd: 'Automated pytest regression suite checking task pass counts and retry invariants.',
      telemetry: 'Structured JSON reports recording task outcome, retry count, and step budget usage.',
      rawConfig: `BENCHMARK_STRATEGIES=["baseline", "recovery"]
MAX_EXECUTION_STEPS=10
ELIGIBLE_RETRY_ERRORS=["unknown_tool", "validation_error", "execution_error"]
RECOVERY_MAX_RETRIES=2
PYTHON_RUNTIME="3.11+ (tested 3.12.10)"`
    },
    architecture: {
      nodes: [
        { id: 'task', label: '31 Benchmark Tasks', type: 'client', x: 10, y: 50 },
        { id: 'agent', label: 'Bounded Agent Loop', type: 'orchestrator', x: 36, y: 50 },
        { id: 'model', label: 'Deterministic MockModel', type: 'ai', x: 62, y: 25 },
        { id: 'registry', label: 'Tool Registry & Faults', type: 'service', x: 62, y: 75 },
        { id: 'telemetry', label: 'JSON Benchmark Sink', type: 'db', x: 88, y: 50 }
      ],
      connections: [
        { from: 'task', to: 'agent', label: 'Load Task Spec' },
        { from: 'agent', to: 'model', label: 'Request Next Action' },
        { from: 'model', to: 'agent', label: 'Emit Tool Call' },
        { from: 'agent', to: 'registry', label: 'Invoke Tool' },
        { from: 'registry', to: 'agent', label: 'Result or Typed Error' },
        { from: 'agent', to: 'telemetry', label: 'Write Pass/Fail Trace' }
      ]
    },
    apiFlow: [
      {
        step: 1,
        title: 'Run Deterministic Suite',
        endpoint: 'agentbench.benchmark_runner.run_experiments()',
        method: 'POST',
        payload: '{ "strategies": ["baseline", "recovery"], "tasks": 31 }',
        response: '{ "baseline_passed": 15, "recovery_passed": 18, "total_tasks": 31 }',
        description: 'Executes all 31 MockModel tasks under baseline and bounded recovery configurations.'
      },
      {
        step: 2,
        title: 'Bounded Retry Step',
        endpoint: 'agentbench.agent.run_agent()',
        method: 'POST',
        payload: '{ "tool_name": "lookup_customer", "error": "validation_error: expected int id" }',
        response: '{ "status": "retry_dispatched", "retry_remaining": 1, "next_action": "lookup_customer(id=4920)" }',
        description: 'Passes a structured error frame back to the model within the configured retry budget.'
      }
    ],
    developmentNotes:
      'Isolating tool-calling error recovery inside a deterministic 31-task benchmark makes retry policy regressions immediately visible before running expensive live model evaluations.'
  },

  // =========================================================================
  // 2. MASTRA SENTINEL (FEATURED #2)
  // =========================================================================
  {
    id: 'mastra-sentinel',
    title: 'Mastra Sentinel',
    tagline: 'Incident Triage & Runbook Retrieval Prototype with Human-Reviewed Remediation',
    category: 'featured',
    status: 'Prototype',
    concreteResult:
      'Built log ingestion, incident creation, and live dashboard updates; agents retrieve operational runbooks and recommend remediation actions (no auto-execution).',
    themeColor: 'cyan',
    glowColor: '#06b6d4',
    iconName: 'Shield',
    githubUrl: 'https://github.com/SivaPanyam/Mastral-Sentinal',
    summary:
      'A multi-agent incident triage prototype built with FastAPI, Mastra workflows, Qdrant runbook lookup, and PostgreSQL state tracking.',
    problemStatement:
      'During service incidents, engineers spend critical triage time correlating incoming error logs, creating incident records, and searching scattered operational runbooks before deciding on safe remediation steps.',
    solutionArchitecture:
      'Built a FastAPI and Mastra-based workflow backed by PostgreSQL and Qdrant. Service logs are ingested into structured incident records, broadcast to a live triage dashboard, and matched against indexed runbooks so agents can surface candidate root causes and recommended actions for operator review.',
    keyFeatures: [
      'Log Ingestion & Incident Creation: Parses error payloads into tracked incidents persisted in PostgreSQL.',
      'Live Dashboard Updates: Streams incident state transitions to the operator UI as triage progresses.',
      'Qdrant Runbook Retrieval: Matches incident error signatures against operational SOP documents.',
      'Human-Reviewed Recommendations: Surfaces remediation recommendations without automatic command execution.'
    ],
    techStack: [
      { name: 'Python 3.12 & FastAPI', category: 'Backend' },
      { name: 'Mastra Multi-Agent', category: 'AI/ML' },
      { name: 'Qdrant Vector DB', category: 'Database' },
      { name: 'PostgreSQL', category: 'Database' },
      { name: 'Ollama', category: 'AI/ML' },
      { name: 'Docker Compose', category: 'Infrastructure' }
    ],
    challenges: [
      {
        title: 'Preventing Unsafe Automated Remediation',
        desc: 'Allowing LLM agents to run shell or infrastructure commands directly on production hosts introduces unacceptable blast radius.',
        solution:
          'Restricted the workflow to read-only log analysis and Qdrant runbook retrieval, outputting recommended remediation steps for explicit human execution.'
      }
    ],
    optimizations: [
      {
        metric: 'Execution Boundary',
        value: 'Recommend-Only',
        description: 'Agents propose runbook-grounded steps without automatic state-mutating execution.'
      },
      {
        metric: 'Pipeline Scope',
        value: 'End-to-End Prototype',
        description: 'Connects log ingestion, PostgreSQL incident creation, dashboard updates, and Qdrant lookup.'
      }
    ],
    roadmap: [
      'Phase 1: Expand runbook chunking tests for multi-service dependency traces.',
      'Phase 2: Add replayable incident fixtures for repeatable triage evaluation.'
    ],
    deployment: {
      platform: 'Docker Compose local stack (FastAPI, Qdrant, PostgreSQL, Ollama)',
      cicd: 'Pytest unit and integration checks for log ingestion and incident state transitions.',
      telemetry: 'Structured JSON incident logs with runbook match references.',
      rawConfig: `MASTRA_WORKFLOW=incident_triage_prototype
AUTO_EXECUTE_REMEDIATION=false
QDRANT_HOST=qdrant
QDRANT_PORT=6333
POSTGRES_DB=sentinel_state`
    },
    architecture: {
      nodes: [
        { id: 'telemetry', label: 'Service Log Ingestion', type: 'client', x: 10, y: 50 },
        { id: 'triage', label: 'Incident Creator & API', type: 'orchestrator', x: 35, y: 50 },
        { id: 'qdrant', label: 'Qdrant Runbook Index', type: 'db', x: 62, y: 22 },
        { id: 'investigator', label: 'Triage Agent Workflow', type: 'ai', x: 62, y: 65 },
        { id: 'dashboard', label: 'Live Operator Dashboard', type: 'service', x: 88, y: 50 }
      ],
      connections: [
        { from: 'telemetry', to: 'triage', label: 'Ingest Error Logs' },
        { from: 'triage', to: 'investigator', label: 'Create Incident Record' },
        { from: 'investigator', to: 'qdrant', label: 'Retrieve Matching Runbooks' },
        { from: 'investigator', to: 'dashboard', label: 'Recommended Remediation' },
        { from: 'triage', to: 'dashboard', label: 'Live Incident Status' }
      ]
    },
    apiFlow: [
      {
        step: 1,
        title: 'Ingest Log & Create Incident',
        endpoint: '/api/v1/incidents/ingest',
        method: 'POST',
        payload: '{ "service": "orders-api", "level": "ERROR", "message": "connection pool exhausted" }',
        response: '{ "incident_id": "inc_104", "status": "open", "dashboard_updated": true }',
        description: 'Creates a tracked incident in PostgreSQL and emits an update to the dashboard.'
      },
      {
        step: 2,
        title: 'Retrieve Runbook & Recommend Steps',
        endpoint: '/api/v1/incidents/inc_104/recommend',
        method: 'POST',
        payload: '{ "include_runbook": true }',
        response: '{ "matched_runbook": "db-pool-exhaustion.md", "auto_executed": false, "recommended_steps": ["Inspect active pg_stat_activity connections", "Verify pool_size limits"] }',
        description: 'Queries Qdrant for matching operational runbooks and returns operator-reviewed recommendations.'
      }
    ],
    developmentNotes:
      'In incident triage tools, reliable ingestion, live state visibility, and grounded runbook retrieval matter far more than unverified autonomous execution.'
  },

  // =========================================================================
  // 3. IMAGE CAPTIONING (FEATURED #3)
  // =========================================================================
  {
    id: 'image-captioning',
    title: 'Image Captioning',
    tagline: 'CNN-LSTM vs Vision Transformer Adaptive Attention Evaluation on Flickr8k',
    category: 'featured',
    status: 'Completed',
    concreteResult:
      'BLEU-4 17.47 → 22.17 on Flickr8k comparing baseline CNN-LSTM against ViT / adaptive attention decoding.',
    visualPreview: 'caption-comparison',
    themeColor: 'violet',
    glowColor: '#8b5cf6',
    iconName: 'Sparkles',
    githubUrl: 'https://github.com/SivaPanyam/Image_Captioning_Model',
    summary:
      'A PyTorch computer vision and sequence modeling study benchmarking baseline CNN-LSTM caption generation against Vision Transformer and adaptive attention decoding on Flickr8k.',
    problemStatement:
      'Global CNN feature pooling compresses an image into a single fixed vector, causing recurrent decoders to miss fine-grained object relationships and hallucinate visual attributes.',
    solutionArchitecture:
      'Implemented and evaluated two PyTorch captioning architectures on the Flickr8k dataset: a baseline CNN encoder paired with an LSTM decoder, and an improved Vision Transformer (ViT) encoder with spatial adaptive attention decoding, measured using corpus BLEU-4 scoring.',
    keyFeatures: [
      'Controlled Flickr8k Benchmark: Evaluates both architectures on identical preprocessing and caption tokenization splits.',
      'CNN-LSTM Baseline: Extracts global visual features into an autoregressive LSTM decoder (17.47 BLEU-4).',
      'ViT & Adaptive Attention: Attends dynamically over image patch embeddings during each decoding step (22.17 BLEU-4).',
      'Automated BLEU-4 Evaluation: Computes corpus n-gram precision and brevity penalty across validation captions.'
    ],
    techStack: [
      { name: 'PyTorch', category: 'AI/ML' },
      { name: 'CNN-LSTM Architecture', category: 'AI/ML' },
      { name: 'Vision Transformer (ViT)', category: 'AI/ML' },
      { name: 'Flickr8k Dataset', category: 'Database' },
      { name: 'BLEU-4 Evaluation', category: 'Backend' }
    ],
    challenges: [
      {
        title: 'Spatial Information Loss in Fixed CNN Embeddings',
        desc: 'Single-vector CNN representations forced the LSTM to guess spatial layout and secondary objects, limiting BLEU-4 to 17.47.',
        solution:
          'Replaced global pooling with patch-level Vision Transformer encodings and adaptive attention weights so each generated token attends directly to relevant image regions, raising BLEU-4 to 22.17.'
      }
    ],
    optimizations: [
      {
        metric: 'Flickr8k BLEU-4',
        value: '17.47 → 22.17',
        description: 'Measured corpus BLEU-4 gain moving from CNN-LSTM baseline to ViT / adaptive attention.'
      },
      {
        metric: 'Dataset Benchmark',
        value: 'Flickr8k',
        description: 'Standardized image-caption split comparing both decoder pipelines.'
      }
    ],
    roadmap: [
      'Phase 1: Add beam-search width ablation logs alongside greedy decoding.',
      'Phase 2: Export attention-map overlays for qualitative error inspection.'
    ],
    deployment: {
      platform: 'PyTorch training and evaluation scripts with saved checkpoint weights',
      cicd: 'Reproducible evaluation script computing corpus BLEU-4 scores on the Flickr8k test split.',
      telemetry: 'Epoch loss curves, validation BLEU-4 logs, and sample qualitative caption outputs.',
      rawConfig: `DATASET=Flickr8k
BASELINE_MODEL=cnn_lstm
IMPROVED_MODEL=vit_adaptive_attention
EVAL_METRIC=BLEU-4
BASELINE_BLEU4=17.47
IMPROVED_BLEU4=22.17`
    },
    architecture: {
      nodes: [
        { id: 'image', label: 'Flickr8k Input Image', type: 'client', x: 10, y: 50 },
        { id: 'encoder', label: 'CNN vs ViT Patch Encoder', type: 'ai', x: 38, y: 50 },
        { id: 'attention', label: 'Adaptive Spatial Attention', type: 'orchestrator', x: 64, y: 28 },
        { id: 'decoder', label: 'Autoregressive Decoder', type: 'service', x: 64, y: 74 },
        { id: 'eval', label: 'BLEU-4 Evaluator', type: 'db', x: 90, y: 50 }
      ],
      connections: [
        { from: 'image', to: 'encoder', label: 'Normalized Tensor' },
        { from: 'encoder', to: 'attention', label: 'Patch Embeddings' },
        { from: 'attention', to: 'decoder', label: 'Context Vector' },
        { from: 'decoder', to: 'eval', label: 'Generated Caption' }
      ]
    },
    apiFlow: [
      {
        step: 1,
        title: 'Run Baseline vs ViT Evaluation',
        endpoint: 'python evaluate.py --dataset flickr8k',
        method: 'POST',
        payload: '{ "models": ["cnn_lstm", "vit_adaptive_attention"], "metric": "bleu4" }',
        response: '{ "cnn_lstm_bleu4": 17.47, "vit_adaptive_attention_bleu4": 22.17 }',
        description: 'Evaluates both trained PyTorch captioning checkpoints on the Flickr8k validation/test split.'
      }
    ],
    developmentNotes:
      'Comparing CNN-LSTM against Vision Transformer adaptive attention on the same Flickr8k split demonstrates clearly how preserving spatial patch tokens improves caption specificity.'
  },

  // =========================================================================
  // 4. GITOPS WARROOM (FEATURED #4)
  // =========================================================================
  {
    id: 'gitops',
    title: 'GitOps WarRoom',
    tagline: 'Interactive Git Incident Simulator with In-Browser Commit DAG Visualizer',
    category: 'featured',
    status: 'Completed',
    concreteResult:
      '14 interactive Git scenarios with an in-browser commit DAG visualizer and command recovery sandbox.',
    visualPreview: 'git-dag',
    themeColor: 'rose',
    glowColor: '#f43f5e',
    iconName: 'ShieldAlert',
    githubUrl: 'https://github.com/SivaPanyam/GitOps-WarRoom',
    summary:
      'An interactive browser-based Git recovery sandbox featuring 14 incident scenarios, a live commit DAG visualizer, and deterministic command evaluation.',
    problemStatement:
      'Developers rarely get safe, visual practice diagnosing detached HEAD states, accidental hard resets, rebase conflicts, and diverged release branches before encountering them in live repositories.',
    solutionArchitecture:
      'Built an in-browser virtual Git object model (commits, branches, HEAD, reflog) paired with an interactive commit DAG visualizer and command parser across 14 structured incident scenarios.',
    keyFeatures: [
      '14 Interactive Git Scenarios: Covers detached HEAD recovery, git reflog restores, cherry-picks, and merge conflicts.',
      'In-Browser Commit DAG Visualizer: Updates branch pointers, HEAD state, and commit ancestry live as commands run.',
      'Safe Command Sandbox: Lets engineers practice reset --hard, rebase, and reflog without risking real repositories.',
      'Scenario Goal Evaluator: Checks repository graph state against expected recovery conditions.'
    ],
    techStack: [
      { name: 'TypeScript & React', category: 'Frontend' },
      { name: 'Virtual Git DAG Engine', category: 'Backend' },
      { name: 'SVG / Canvas Graph View', category: 'Frontend' },
      { name: 'Tailwind CSS', category: 'Frontend' },
      { name: 'Vitest', category: 'Backend' }
    ],
    challenges: [
      {
        title: 'Modeling Commit Ancestry & Merge Bases in Browser Memory',
        desc: 'Simulating Git branch divergence, reflog history, and three-way merges accurately requires deterministic graph traversal.',
        solution:
          'Implemented Lowest Common Ancestor (LCA) traversal and immutable commit node snapshots inside the TypeScript DAG store, verified across all 14 scenarios.'
      }
    ],
    optimizations: [
      {
        metric: 'Scenario Catalog',
        value: '14 Scenarios',
        description: 'Interactive Git failure and recovery labs running directly in the browser.'
      },
      {
        metric: 'Execution Model',
        value: 'Zero-Backend',
        description: 'All commit DAG mutations and reflog lookups run locally in TypeScript.'
      }
    ],
    roadmap: [
      'Phase 1: Add interactive git bisect step-through scenarios.',
      'Phase 2: Support shareable scenario state links for peer debugging walkthroughs.'
    ],
    deployment: {
      platform: 'Static Vite + React TypeScript build',
      cicd: 'TypeScript type checks and Vitest unit tests covering DAG state transitions.',
      telemetry: 'Client-side scenario completion and command validation state.',
      rawConfig: `SIMULATOR_MODE=virtual_git_dag
SCENARIO_COUNT=14
ENABLE_REFLOG=true
EXECUTION_ENV=browser_local`
    },
    architecture: {
      nodes: [
        { id: 'engineer', label: 'Command Input Shell', type: 'client', x: 12, y: 50 },
        { id: 'parser', label: 'Git Command Parser', type: 'gateway', x: 38, y: 50 },
        { id: 'dag', label: 'In-Browser Commit DAG', type: 'orchestrator', x: 64, y: 50 },
        { id: 'graphView', label: 'DAG Graph Visualizer', type: 'service', x: 90, y: 25 },
        { id: 'evaluator', label: 'Scenario Evaluator (14)', type: 'service', x: 90, y: 75 }
      ],
      connections: [
        { from: 'engineer', to: 'parser', label: 'Git Command' },
        { from: 'parser', to: 'dag', label: 'Mutate Refs & Commits' },
        { from: 'dag', to: 'graphView', label: 'Render Commit Graph' },
        { from: 'dag', to: 'evaluator', label: 'Verify Target State' }
      ]
    },
    apiFlow: [
      {
        step: 1,
        title: 'Load Recovery Scenario',
        endpoint: 'gitops.loadScenario("hard_reset_recovery")',
        method: 'POST',
        payload: '{ "scenario_index": 4, "total_scenarios": 14 }',
        response: '{ "head": "a4f89b", "reflog_entries": 3, "objective": "Restore reset commit onto main" }',
        description: 'Initializes the virtual commit DAG for one of the 14 interactive recovery scenarios.'
      },
      {
        step: 2,
        title: 'Run Reflog Recovery Command',
        endpoint: 'gitops.executeCommand("git reset --hard HEAD@{1}")',
        method: 'POST',
        payload: '{ "cmd": "git reset --hard HEAD@{1}" }',
        response: '{ "head": "f8910a", "scenario_passed": true }',
        description: 'Restores the lost commit pointer on the virtual DAG and marks the scenario complete.'
      }
    ],
    developmentNotes:
      'Visualizing branch pointers and reflog entries immediately next to the command input builds intuition for Git internals much faster than reading static man pages.'
  },

  // =========================================================================
  // 5. AGRICAST (MORE #1)
  // =========================================================================
  {
    id: 'agricast',
    title: 'AgriCast',
    tagline: 'Agricultural Commodity Price Intelligence & SARIMA Time-Series Forecasting',
    category: 'more',
    status: 'Completed',
    concreteResult: 'APMC commodity forecasting benchmarked at 12.58% MAPE using SARIMA time-series models.',
    themeColor: 'emerald',
    glowColor: '#10b981',
    iconName: 'BarChart2',
    githubUrl: 'https://github.com/SivaPanyam/AgriCast-AI',
    summary:
      'A commodity price analytics suite applying SARIMA time-series modeling and seasonal decomposition to APMC wholesale agricultural datasets.',
    problemStatement:
      'Agricultural commodity prices exhibit strong seasonal swings and irregular reporting gaps across wholesale market records, making naive averages unreliable for planning.',
    solutionArchitecture:
      'Built a Python data cleaning and STL seasonality pipeline feeding Statsmodels SARIMA forecasters and a web dashboard for inspecting historical series and projected price intervals.',
    keyFeatures: [
      'APMC Data Cleaning: Normalizes missing market holiday dates and commodity series.',
      'SARIMA Time-Series Modeling: Captures seasonal agricultural price cycles (benchmarked at 12.58% MAPE).',
      'Trend & Interval Visualization: Displays historical wholesale prices alongside forecast bands.'
    ],
    techStack: [
      { name: 'Python & FastAPI', category: 'Backend' },
      { name: 'Statsmodels SARIMA', category: 'AI/ML' },
      { name: 'Pandas & NumPy', category: 'AI/ML' },
      { name: 'React / Next.js', category: 'Frontend' },
      { name: 'PostgreSQL', category: 'Database' }
    ],
    challenges: [
      {
        title: 'Missing Market Dates & Seasonal Non-Stationarity',
        desc: 'Irregular market closures create gaps in daily APMC price logs that distort autoregressive lags.',
        solution:
          'Applied systematic date indexing, interpolation over holiday gaps, and seasonal differencing before SARIMA fitting.'
      }
    ],
    optimizations: [
      {
        metric: 'SARIMA Benchmark',
        value: '12.58% MAPE',
        description: 'Mean Absolute Percentage Error measured on the evaluated APMC commodity benchmark.'
      }
    ],
    roadmap: [
      'Phase 1: Expand multi-commodity residual diagnostics and rolling-origin cross-validation.'
    ],
    deployment: {
      platform: 'Python forecasting backend with relational time-series storage and web frontend',
      cicd: 'Automated data validation checks on ingested APMC CSV/API feeds.',
      telemetry: 'Residual MAPE tracking across evaluation windows.',
      rawConfig: `TIME_SERIES_MODEL=SARIMA(1,1,1)(1,1,1)[12]
BENCHMARK_MAPE=12.58%
FORECAST_HORIZON_DAYS=14`
    },
    architecture: {
      nodes: [
        { id: 'apmc', label: 'APMC Historical Data', type: 'service', x: 14, y: 50 },
        { id: 'clean', label: 'Pandas Cleaning & STL', type: 'orchestrator', x: 40, y: 50 },
        { id: 'sarima', label: 'SARIMA Forecaster', type: 'ai', x: 66, y: 30 },
        { id: 'db', label: 'PostgreSQL Store', type: 'db', x: 66, y: 74 },
        { id: 'ui', label: 'Forecast Dashboard', type: 'client', x: 90, y: 50 }
      ],
      connections: [
        { from: 'apmc', to: 'clean', label: 'Raw Series' },
        { from: 'clean', to: 'sarima', label: 'Stationary Series' },
        { from: 'sarima', to: 'db', label: 'Store Forecast (12.58% MAPE)' },
        { from: 'db', to: 'ui', label: 'Serve Trend View' }
      ]
    },
    apiFlow: [
      {
        step: 1,
        title: 'Fetch Commodity Forecast',
        endpoint: '/api/v1/forecast/commodity',
        method: 'GET',
        payload: '?commodity=onion&horizon=14',
        response: '{ "model": "SARIMA", "benchmark_mape": "12.58%", "horizon_days": 14 }',
        description: 'Returns historical commodity prices and SARIMA forecast intervals.'
      }
    ],
    developmentNotes:
      'Reporting honest 12.58% MAPE on noisy real-world APMC series provides a realistic baseline before adding exogenous weather or arrival-volume features.'
  },

  // =========================================================================
  // 6. LOCAL-RAG (MORE #2)
  // =========================================================================
  {
    id: 'localrag',
    title: 'Local-RAG',
    tagline: 'Python 3.12 Hybrid Retrieval Stack Over Local Documents',
    category: 'more',
    status: 'Completed',
    concreteResult:
      'Python 3.12 hybrid retrieval stack combining lexical and dense vector search over local documents.',
    runtimeNote: 'Python 3.12',
    themeColor: 'violet',
    glowColor: '#8b5cf6',
    iconName: 'Terminal',
    githubUrl: 'https://github.com/SivaPanyam/Local-RAG',
    summary:
      'An offline Python 3.12 Retrieval-Augmented Generation pipeline combining lexical matching, dense local embeddings, and local LLM generation with zero cloud API calls.',
    problemStatement:
      'Sending proprietary notes or internal documents to hosted LLM APIs introduces recurring token costs and data privacy concerns.',
    solutionArchitecture:
      'Built a Python 3.12 local document ingestion and retrieval stack pairing FastEmbed embeddings, ChromaDB / NumPy vector similarity, lexical scoring, and local Ollama inference.',
    keyFeatures: [
      'Python 3.12 Hybrid Retrieval: Combines lexical keyword matching with dense vector similarity.',
      'Zero External API Calls: Runs embeddings and local generation completely on-machine.',
      'NumPy Cosine Scoring: Implements vector normalization and similarity calculations directly.'
    ],
    techStack: [
      { name: 'Python 3.12', category: 'Backend' },
      { name: 'FastEmbed & NumPy', category: 'AI/ML' },
      { name: 'ChromaDB', category: 'Database' },
      { name: 'Ollama', category: 'AI/ML' }
    ],
    challenges: [
      {
        title: 'Balancing Exact Term Match with Semantic Recall',
        desc: 'Pure dense embeddings can miss exact identifiers or error codes, while keyword search misses paraphrased queries.',
        solution:
          'Combined lexical scoring with dense cosine retrieval over chunked local documents in Python 3.12.'
      }
    ],
    optimizations: [
      {
        metric: 'API Dependency',
        value: '0 External APIs',
        description: 'Runs offline with local embeddings and Ollama inference.'
      },
      {
        metric: 'Runtime',
        value: 'Python 3.12',
        description: 'Hybrid lexical and dense retrieval over local document chunks.'
      }
    ],
    roadmap: [
      'Phase 1: Add retrieval hit-rate evaluation fixtures across sample markdown corpora.'
    ],
    deployment: {
      platform: 'Local Python 3.12 environment with Ollama',
      cicd: 'Pytest unit tests covering chunking, normalization, and cosine similarity edge cases.',
      telemetry: 'Retrieved chunk scores and source references per query.',
      rawConfig: `PYTHON_VERSION=3.12
EMBEDDING_MODEL=BAAI/bge-small-en-v1.5
RETRIEVAL_MODE=hybrid_lexical_dense
OLLAMA_MODEL=llama3.2:3b`
    },
    architecture: {
      nodes: [
        { id: 'doc', label: 'Local Documents', type: 'client', x: 12, y: 50 },
        { id: 'chunker', label: 'Chunker & FastEmbed', type: 'service', x: 38, y: 50 },
        { id: 'index', label: 'Lexical + Vector Index', type: 'db', x: 64, y: 50 },
        { id: 'ollama', label: 'Local Ollama LLM', type: 'ai', x: 90, y: 50 }
      ],
      connections: [
        { from: 'doc', to: 'chunker', label: 'Split & Embed' },
        { from: 'chunker', to: 'index', label: 'Store Chunks' },
        { from: 'index', to: 'ollama', label: 'Top-K Grounding Context' }
      ]
    },
    apiFlow: [
      {
        step: 1,
        title: 'Hybrid Document Query',
        endpoint: 'local_rag.query_pipeline()',
        method: 'POST',
        payload: '{ "prompt": "Summarize local architecture notes", "top_k": 4 }',
        response: '{ "sources": ["architecture_notes.md#chunk-2"], "mode": "hybrid" }',
        description: 'Retrieves top matching chunks using hybrid lexical + dense vector search and generates a local response.'
      }
    ]
  },

  // =========================================================================
  // 7. RECALL-OS (MORE #3)
  // =========================================================================
  {
    id: 'recallos',
    title: 'Recall-OS',
    tagline: 'Local-First Personal AI Knowledge Index with SQLite & Hybrid RRF Search',
    category: 'more',
    status: 'Prototype',
    concreteResult:
      'Local-first personal AI knowledge index with SQLite storage and hybrid full-text + vector (RRF) search.',
    themeColor: 'cyan',
    glowColor: '#06b6d4',
    iconName: 'Database',
    githubUrl: 'https://github.com/SivaPanyam/Recall-OS',
    summary:
      'A local-first personal knowledge engine combining SQLite FTS5 full-text indexing and dense vector search fused via Reciprocal Rank Fusion (RRF).',
    problemStatement:
      'Debugging notes, architecture decisions, and terminal snippets become scattered across files and tabs, making prior fixes hard to find offline.',
    solutionArchitecture:
      'Built a Python/FastAPI service backed by SQLite FTS5 and local vector embeddings, merging lexical and semantic rankings using Reciprocal Rank Fusion (RRF).',
    keyFeatures: [
      'SQLite Storage & FTS5: Stores notes and technical snippets locally in a single portable database.',
      'Hybrid RRF Search: Combines full-text BM25 ranking with dense vector similarity.',
      'Local-First Execution: Keeps personal engineering notes and queries on the host machine.'
    ],
    techStack: [
      { name: 'Python & FastAPI', category: 'Backend' },
      { name: 'SQLite & FTS5', category: 'Database' },
      { name: 'Local Embeddings / FAISS', category: 'AI/ML' },
      { name: 'Reciprocal Rank Fusion (RRF)', category: 'AI/ML' }
    ],
    challenges: [
      {
        title: 'Combining Heterogeneous Lexical and Vector Scores',
        desc: 'BM25 scores and cosine similarities sit on incompatible numeric scales.',
        solution:
          'Used Reciprocal Rank Fusion (RRF) over independent rank positions from SQLite FTS5 and dense vector lookup.'
      }
    ],
    optimizations: [
      {
        metric: 'Ranking Strategy',
        value: 'Hybrid RRF',
        description: 'Fuses SQLite FTS5 full-text ranks with dense vector similarity.'
      },
      {
        metric: 'Storage Engine',
        value: 'SQLite Local',
        description: 'Portable, zero-cloud persistence for personal knowledge records.'
      }
    ],
    roadmap: [
      'Phase 1: Add incremental file-watcher sync for local markdown folders.'
    ],
    deployment: {
      platform: 'Local Python / FastAPI service with SQLite storage',
      cicd: 'Automated tests verifying SQLite FTS5 indexing and RRF rank merging.',
      telemetry: 'Local query rank breakdowns (lexical rank, vector rank, RRF score).',
      rawConfig: `STORAGE_ENGINE=sqlite_fts5
RANK_FUSION=reciprocal_rank_fusion
LOCAL_ONLY=true`
    },
    architecture: {
      nodes: [
        { id: 'cli', label: 'Note / CLI Input', type: 'client', x: 12, y: 50 },
        { id: 'api', label: 'FastAPI Indexer', type: 'orchestrator', x: 38, y: 50 },
        { id: 'fts', label: 'SQLite FTS5 Index', type: 'db', x: 65, y: 25 },
        { id: 'vec', label: 'Dense Vector Index', type: 'ai', x: 65, y: 75 },
        { id: 'rrf', label: 'RRF Rank Merger', type: 'service', x: 90, y: 50 }
      ],
      connections: [
        { from: 'cli', to: 'api', label: 'Capture or Query' },
        { from: 'api', to: 'fts', label: 'Full-Text Match' },
        { from: 'api', to: 'vec', label: 'Vector Similarity' },
        { from: 'fts', to: 'rrf', label: 'Lexical Ranks' },
        { from: 'vec', to: 'rrf', label: 'Semantic Ranks' }
      ]
    },
    apiFlow: [
      {
        step: 1,
        title: 'Hybrid RRF Query',
        endpoint: '/api/v1/memory/search',
        method: 'GET',
        payload: '?q=sqlite+fts5+index&limit=5',
        response: '{ "fusion": "rrf", "results": [{ "id": "mem_1", "title": "SQLite FTS5 setup notes" }] }',
        description: 'Queries SQLite FTS5 and vector indexes and fuses ranked matches via RRF.'
      }
    ]
  },

  // =========================================================================
  // 8. VOICEKISAN (MORE #4)
  // =========================================================================
  {
    id: 'voicekisan',
    title: 'VoiceKisan',
    tagline: 'Regional Voice-to-Advisory Prototype with Speech-to-Text & Crop Lookup',
    category: 'more',
    status: 'Prototype',
    concreteResult:
      'Regional voice-to-advisory prototype integrating speech-to-text, market/crop lookup, and spoken response synthesis.',
    themeColor: 'emerald',
    glowColor: '#10b981',
    iconName: 'Leaf',
    githubUrl: 'https://github.com/SivaPanyam/VoiceKisan',
    summary:
      'A voice-first agricultural advisory prototype converting regional speech queries into structured crop/market lookups and synthesized spoken guidance.',
    problemStatement:
      'Farmers who prefer regional spoken interaction face friction when market and crop advisory information is locked behind text-heavy web dashboards.',
    solutionArchitecture:
      'Wired speech-to-text transcription into a FastAPI intent router that looks up market/crop records, formats an advisory response with an LLM, and returns synthesized speech audio.',
    keyFeatures: [
      'Regional Speech-to-Text: Transcribes spoken agricultural queries into normalized text.',
      'Market & Crop Lookup: Matches crop and district entities against market records.',
      'Spoken Response Synthesis: Converts formatted crop/price advisories back into audio.'
    ],
    techStack: [
      { name: 'Python & FastAPI', category: 'Backend' },
      { name: 'Speech-to-Text (STT)', category: 'AI/ML' },
      { name: 'Indic LLM Routing', category: 'AI/ML' },
      { name: 'Text-to-Speech (TTS)', category: 'AI/ML' },
      { name: 'Redis / Docker', category: 'Cache' }
    ],
    challenges: [
      {
        title: 'Mapping Regional Crop Names to Canonical Market Keys',
        desc: 'Spoken crop and district names vary across regional dialects and transliterations.',
        solution:
          'Added normalized crop and market entity mapping before querying market records.'
      }
    ],
    optimizations: [
      {
        metric: 'Pipeline Architecture',
        value: 'STT → Lookup → TTS',
        description: 'End-to-end voice query, market/crop lookup, and spoken synthesis flow.'
      }
    ],
    roadmap: [
      'Phase 1: Expand dialect normalization fixtures and noisy-audio test recordings.'
    ],
    deployment: {
      platform: 'FastAPI service prototype with Docker & Redis cache',
      cicd: 'API route and entity normalization tests.',
      telemetry: 'Request stage tracing across STT, lookup, and TTS steps.',
      rawConfig: `PIPELINE=stt_lookup_tts
SUPPORTED_LANGUAGES=["te-IN", "hi-IN", "kn-IN", "en-IN"]`
    },
    architecture: {
      nodes: [
        { id: 'audio', label: 'Regional Voice Input', type: 'client', x: 10, y: 50 },
        { id: 'stt', label: 'Speech-to-Text', type: 'ai', x: 32, y: 50 },
        { id: 'router', label: 'FastAPI & Crop Lookup', type: 'orchestrator', x: 56, y: 50 },
        { id: 'tts', label: 'Spoken Synthesis', type: 'service', x: 86, y: 50 }
      ],
      connections: [
        { from: 'audio', to: 'stt', label: 'Audio Input' },
        { from: 'stt', to: 'router', label: 'Transcript' },
        { from: 'router', to: 'tts', label: 'Advisory Text' },
        { from: 'tts', to: 'audio', label: 'Audio Response' }
      ]
    },
    apiFlow: [
      {
        step: 1,
        title: 'Voice Advisory Query',
        endpoint: '/api/v1/voice/query',
        method: 'POST',
        payload: '{ "language": "te-IN", "district": "Kurnool", "crop": "tomato" }',
        response: '{ "status": "synthesized", "crop": "tomato", "market": "Kurnool" }',
        description: 'Transcribes input speech, resolves market/crop context, and synthesizes spoken advisory.'
      }
    ]
  },

  // =========================================================================
  // 9. STUDY BUDDY (MORE #5)
  // =========================================================================
  {
    id: 'study-buddy',
    title: 'Study Buddy',
    tagline: 'AICTE & IBM SkillsBuild Internship Capstone Learning Platform',
    category: 'more',
    status: 'Completed',
    concreteResult:
      'AICTE & IBM SkillsBuild internship capstone built with React 19, Vite, Supabase PostgreSQL, and Gemini API.',
    themeColor: 'violet',
    glowColor: '#8b5cf6',
    iconName: 'BookOpen',
    githubUrl: 'https://github.com/SivaPanyam/AICTE-Batch-7-Study_Buddy',
    summary:
      'A full-stack personalized learning platform developed during the AICTE & IBM SkillsBuild internship, supporting Gemini-generated study plans, flashcards, quizzes, and PDF/DOCX note extraction.',
    problemStatement:
      'Students preparing for exams often struggle to turn dense lecture PDFs and Word documents into structured study schedules and active-recall quizzes.',
    solutionArchitecture:
      'Built a React 19 + Vite frontend styled with Tailwind CSS v4, parsing uploaded PDF and DOCX files client-side with PDF.js and Mammoth before generating study plans, flashcards, and quizzes via the Gemini API and persisting progress in Supabase PostgreSQL.',
    keyFeatures: [
      'Structured Study Plans: Generates topic schedules aligned with exam timelines via Gemini API.',
      'Flashcards & Adaptive Quizzes: Converts extracted notes into interactive practice decks.',
      'Client-Side Document Parsing: Extracts text from PDF and Word (.docx) files using PDF.js and Mammoth.',
      'Supabase PostgreSQL Persistence: Stores user study plans, quizzes, and progress securely.'
    ],
    techStack: [
      { name: 'React 19 & Vite', category: 'Frontend' },
      { name: 'Tailwind CSS v4', category: 'Frontend' },
      { name: 'Google Gemini API', category: 'AI/ML' },
      { name: 'Supabase PostgreSQL', category: 'Database' },
      { name: 'PDF.js & Mammoth', category: 'Backend' }
    ],
    challenges: [
      {
        title: 'Client-Side Document Extraction Before Prompting',
        desc: 'Uploading raw binary PDF and DOCX documents directly into prompts bloats payloads and introduces parsing errors.',
        solution:
          'Extracted clean plaintext client-side with PDF.js and Mammoth so only structured syllabus text is sent to the Gemini API.'
      }
    ],
    optimizations: [
      {
        metric: 'Internship Capstone',
        value: 'AICTE & IBM SkillsBuild',
        description: 'Shipped end-to-end during the Jan – Feb 2026 virtual AI & ML internship.'
      },
      {
        metric: 'Core Stack',
        value: 'React 19 + Supabase',
        description: 'Integrated client-side PDF/DOCX parsing with Gemini API study generation.'
      }
    ],
    roadmap: [
      'Phase 1: Add spaced-repetition scheduling intervals for saved flashcard decks.'
    ],
    deployment: {
      platform: 'Vite static frontend backed by Supabase PostgreSQL',
      cicd: 'GitHub repository builds for the AICTE Batch 7 capstone submission.',
      telemetry: 'Supabase session persistence and quiz completion records.',
      rawConfig: `VITE_SUPABASE_URL=https://project.supabase.co
VITE_GEMINI_MODEL=gemini-flash
DOCUMENT_PARSERS=["pdfjs", "mammoth"]`
    },
    architecture: {
      nodes: [
        { id: 'student', label: 'Student Web UI', type: 'client', x: 12, y: 50 },
        { id: 'parser', label: 'PDF.js & Mammoth', type: 'service', x: 38, y: 28 },
        { id: 'gemini', label: 'Gemini API', type: 'ai', x: 66, y: 28 },
        { id: 'supabase', label: 'Supabase PostgreSQL', type: 'db', x: 66, y: 74 }
      ],
      connections: [
        { from: 'student', to: 'parser', label: 'Upload PDF / DOCX' },
        { from: 'parser', to: 'gemini', label: 'Extracted Notes' },
        { from: 'gemini', to: 'supabase', label: 'Save Plans & Quizzes' },
        { from: 'supabase', to: 'student', label: 'Load Progress' }
      ]
    },
    apiFlow: [
      {
        step: 1,
        title: 'Generate Study Plan',
        endpoint: '/api/study-plan/generate',
        method: 'POST',
        payload: '{ "subject": "Database Systems", "weeks": 4 }',
        response: '{ "status": "created", "modules": 8 }',
        description: 'Generates structured study milestones and stores them in Supabase PostgreSQL.'
      }
    ]
  },

  // =========================================================================
  // 10. SPECFORGE (MORE #6)
  // =========================================================================
  {
    id: 'specforge',
    title: 'SpecForge',
    tagline: 'Structured Specification & Engineering Workflow Prototype',
    category: 'more',
    status: 'In progress',
    concreteResult: 'In progress — structured specification and workflow prototype; active development.',
    themeColor: 'amber',
    glowColor: '#f59e0b',
    iconName: 'Target',
    summary:
      'In progress — structured specification and workflow prototype; active development focused on breaking product ideas into verifiable technical specs.',
    problemStatement:
      'Engineering projects often jump straight to implementation before requirements, constraints, and acceptance criteria are clearly structured.',
    solutionArchitecture:
      'Currently designing a structured specification workflow that guides authors from problem framing and constraints to testable task breakdowns.',
    keyFeatures: [
      'Structured Spec Templates: Captures objectives, non-goals, and interface contracts.',
      'Workflow Staging: Separates specification authoring from implementation checklists.',
      'Active Development: Iterating on schema validation and export formats.'
    ],
    techStack: [
      { name: 'TypeScript', category: 'Frontend' },
      { name: 'React', category: 'Frontend' },
      { name: 'Python', category: 'Backend' }
    ],
    challenges: [
      {
        title: 'Keeping Specs Concise Yet Actionable',
        desc: 'Overly rigid templates slow down iteration, while freeform docs omit key edge cases.',
        solution:
          'Iterating on lightweight section schemas in active development.'
      }
    ],
    optimizations: [
      {
        metric: 'Status',
        value: 'In progress',
        description: 'Active development; prototype schema and workflow under iteration.'
      }
    ],
    roadmap: [
      'Phase 1: Finalize core specification schema and markdown export.',
      'Phase 2: Add validation checks for missing acceptance criteria.'
    ],
    deployment: {
      platform: 'Local development prototype',
      cicd: 'In progress — test harness planned alongside schema stabilization.',
      telemetry: 'Not yet deployed.',
      rawConfig: `PROJECT_STATUS=in_progress
SPEC_FORMAT=markdown_schema_v0`
    },
    architecture: {
      nodes: [
        { id: 'author', label: 'Spec Author', type: 'client', x: 15, y: 50 },
        { id: 'schema', label: 'Spec Schema Builder', type: 'orchestrator', x: 50, y: 50 },
        { id: 'export', label: 'Structured Output', type: 'service', x: 85, y: 50 }
      ],
      connections: [
        { from: 'author', to: 'schema', label: 'Draft Requirements' },
        { from: 'schema', to: 'export', label: 'Validate & Format' }
      ]
    },
    apiFlow: [
      {
        step: 1,
        title: 'Draft Specification (Prototype)',
        endpoint: '/api/specs/draft',
        method: 'POST',
        payload: '{ "title": "Service Contract Spec", "status": "in_progress" }',
        response: '{ "status": "in_progress", "sections": ["goals", "constraints", "tests"] }',
        description: 'Creates a draft structured specification object in the local prototype.'
      }
    ]
  }
];
