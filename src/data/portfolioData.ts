import {
  ProjectItem,
  TechStackItem,
  GuestbookEntry,
  EssayItem,
} from '../types/portfolio';

export const PROFILE_INFO = {
  name: 'Ayush Kashyap',
  shortRole: 'Software Developer',
  email: 'kashyapayush618@gmail.com',
  phone: '+91-93248-49018',
  location: 'Bhopal, IN',
  coordinates: '23.2599° N, 77.4126° E',
  availability: 'Open to internships and collaborations',
  resumeUrl: '/assets/aistudio/Resume_bf013380.pdf',
  socials: {
    github: 'https://github.com/Flame7-7',
    linkedin: 'https://linkedin.com/in/ayushkashyap',
    twitter: 'https://x.com/ayushkashyap',
    leetcode: 'https://leetcode.com/ayushkashyap',
  },
};

export const SKILLS_SUMMARY: { label: string; items: string[] }[] = [
  {
    label: 'Languages',
    items: ['Python', 'PHP', 'C++', 'JavaScript', 'SQL', 'Bash', 'Java'],
  },
  {
    label: 'Frameworks',
    items: [
      'Scikit',
      'NLTK',
      'SpaCy',
      'TensorFlow',
      'Keras',
      'Django',
      'Flask',
      'NodeJS',
      'LAMP',
    ],
  },
  {
    label: 'Tools',
    items: ['Kubernetes', 'Docker', 'Git', 'PostgreSQL', 'MySQL', 'SQLite'],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'meowcall',
    title: 'MeowCall',
    category: 'Distributed Bots',
    year: '2024 – Present',
    summary:
      'Auto-sharded cross-server Discord call bot linking real-time voice and text relays across 11,000+ servers and 20,000+ daily active users.',
    stack: ['Python', 'discord.py', 'PostgreSQL', 'Webhooks'],
    role: 'Creator & Core Engineer',
    githubUrl: 'https://github.com/Flame7-7',
    metrics: [
      { label: 'Discord Servers', value: '11,000+' },
      { label: 'Daily Active Users', value: '20,000+' },
      { label: 'Architecture', value: 'Auto-Sharded' },
    ],
    highlights:
      'Engineered an auto-sharded discord.py runtime paired with an async matchmaking queue and Discord webhook relays so thousands of communities connect into live cross-server calls with minimal latency.',
    architecture: [
      'Auto-sharded discord.py gateway manager sustaining large-scale concurrent connections without performance degradation.',
      'Async server-matching queue system and webhook-driven cross-server voice and text call relay.',
      'PostgreSQL persistence layer tracking call sessions, moderation logs, and cross-server usage analytics.',
      'Modular cogs-based command architecture with content safety filtering, cross-server mini-games, and Redis/Sentry integration in progress.',
    ],
    challenges: [
      'Maintaining low-latency message forwarding across paired servers during peak concurrent call bursts.',
      'Enforcing content safety filtering and persistent moderation logs reliably across 11,000+ independent guilds.',
    ],
  },
  {
    id: 'logsage',
    title: 'LogSage AI',
    category: 'Observability & AI',
    year: '2026',
    summary:
      'Event-driven log analysis and incident detection platform processing 50,000+ log lines per batch with DBSCAN clustering and RAG root-cause diagnosis.',
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Celery', 'ChromaDB', 'Claude', 'Next.js'],
    role: 'Full-Stack & Systems Engineer',
    githubUrl: 'https://github.com/Flame7-7',
    metrics: [
      { label: 'Batch Throughput', value: '50,000+ lines' },
      { label: 'Clustering', value: 'DBSCAN' },
      { label: 'Diagnosis', value: 'Claude + RAG' },
    ],
    highlights:
      'Combines multi-format log normalization, semantic embedding clustering, and a ChromaDB + Claude RAG pipeline to group anomalies automatically and stream live root-cause alerts over WebSockets.',
    architecture: [
      'Event-driven ingestion pipeline supporting file uploads, REST, and WebSocket streams with TXT/JSON/CSV normalization.',
      'Semantic incident clustering via SentenceTransformers embeddings and DBSCAN without brittle manual regex rules.',
      'RAG diagnosis engine backed by ChromaDB and Anthropic Claude outputting structured root causes, confidence scores, and fix steps.',
      'Redis pub/sub alert engine paired with a Next.js/TypeScript live dashboard, Recharts visualizations, Prometheus/Grafana metrics, and Docker Compose.',
    ],
    challenges: [
      'Normalizing heterogeneous TXT, JSON, and CSV logs into a unified schema at 50,000+ lines per batch without stalling Celery workers.',
      'Detecting error-rate spikes, reconnect storms, and queue saturation in real time over Redis pub/sub.',
    ],
  },
  {
    id: 'medchain',
    title: 'MedChain',
    category: 'Blockchain & Healthcare',
    year: '2026',
    summary:
      'Full-stack blockchain electronic health records platform giving patients cryptographic ownership across Patient, Doctor, and Admin dashboards.',
    stack: ['Solidity', 'Hardhat', 'Express', 'MongoDB', 'React', 'IPFS'],
    role: 'Full-Stack & Smart Contract Engineer',
    githubUrl: 'https://github.com/Flame7-7',
    metrics: [
      { label: 'Role Portals', value: '3 Dashboards' },
      { label: 'Storage', value: 'IPFS + Mongo' },
      { label: 'Test Suites', value: 'Hardhat + Jest' },
    ],
    highlights:
      'Enforces patient-owned medical record permissions on-chain via a Solidity access-control contract while mirroring IPFS metadata in MongoDB and relaying gas transactions through an Express server wallet.',
    architecture: [
      'Solidity access-control smart contract serving as the on-chain source of truth for patient-granted and revoked doctor permissions.',
      'Hybrid IPFS (Pinata) encrypted file storage paired with a MongoDB read-optimized mirror for records, grants, and audit logs.',
      'Express transaction relayer with funded server wallet, ethers.verifyMessage wallet linking, bcrypt hashing, and JWT access/refresh rotation.',
      'Global helmet, rate-limiting, MIME-validated uploads, Hardhat contract tests, and Jest/Supertest API coverage.',
    ],
    challenges: [
      'Abstracting gas fees and wallet signing friction for patients while keeping wallet ownership cryptographically verified via ethers.verifyMessage.',
      'Keeping MongoDB query mirrors synchronized with on-chain permission state changes and audit logs.',
    ],
  },
  {
    id: 'webemu-8086',
    title: '8086 WebEmu',
    category: 'Systems & Emulation',
    year: '2025',
    summary:
      'Browser-based Intel 8086 assembly simulator with live register, flag, and memory stack inspection.',
    stack: ['JavaScript', 'HTML5 Canvas'],
    role: 'Systems Architect',
    githubUrl: 'https://github.com/Flame7-7',
    metrics: [
      { label: 'Opcodes', value: '64+ inst' },
      { label: 'Address Space', value: '1 MB' },
      { label: 'Dependencies', value: 'Zero' },
    ],
    highlights:
      'Implements a two-pass x86 16-bit assembler and cycle-accurate fetch-decode-execute loop directly in the browser, visualizing AX/BX/CX/DX registers, CS:IP segmentation, and status flags (ZF, CF, SF, OF) in real time.',
    architecture: [
      'Two-pass lexical assembler supporting labels, DB/DW directives, immediate/indexed addressing, and jump offsets.',
      'TypedArray (Uint8Array) 1MB segmented memory model with live hex-dump viewport rendered on HTML5 Canvas.',
      'Single-step, breakpoint, and continuous execution modes with instant stack pointer (SS:SP) push/pop inspection.',
    ],
    challenges: [
      'Computing accurate auxiliary carry (AF), parity (PF), and signed overflow (OF) flags across 8-bit and 16-bit ALU ops.',
      'Rendering a responsive 64KB memory segment hex viewer at 60fps during continuous execution.',
    ],
  },
];

export const TECH_STACK: TechStackItem[] = [
  {
    id: 'python',
    name: 'Python',
    category: 'languages',
    categoryLabel: 'Languages',
    detail: 'FastAPI, discord.py, Django, Flask, Celery & ML pipelines',
  },
  {
    id: 'cpp',
    name: 'C++',
    category: 'languages',
    categoryLabel: 'Languages',
    detail: 'Systems programming, STL & algorithmic problem solving',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'languages',
    categoryLabel: 'Languages',
    detail: 'React, Next.js, Express, NodeJS & zero-dep canvas engines',
  },
  {
    id: 'java',
    name: 'Java',
    category: 'languages',
    categoryLabel: 'Languages',
    detail: 'Object-oriented architecture & core data structures',
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'languages',
    categoryLabel: 'Languages',
    detail: 'PostgreSQL, MySQL, SQLite & relational query tuning',
  },
  {
    id: 'php',
    name: 'PHP',
    category: 'languages',
    categoryLabel: 'Languages',
    detail: 'LAMP stack web applications and backend scripting',
  },
  {
    id: 'bash',
    name: 'Bash',
    category: 'languages',
    categoryLabel: 'Languages',
    detail: 'Linux automation, container workflows & CLI tooling',
  },
  {
    id: 'docker',
    name: 'Docker & K8s',
    category: 'systems',
    categoryLabel: 'Tools',
    detail: 'Containerized services, Compose & Kubernetes orchestration',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'systems',
    categoryLabel: 'Tools',
    detail: 'Persistent call tracking, Alembic migrations & analytics',
  },
  {
    id: 'react',
    name: 'React & Next.js',
    category: 'frontend',
    categoryLabel: 'Frameworks',
    detail: 'Monitoring dashboards, WebSocket feeds & tactile UIs',
  },
];

export const SEED_GUESTBOOK_ENTRIES: GuestbookEntry[] = [
  {
    id: 'gb-seed-1',
    name: 'Rohan Sharma',
    message: 'LogSage AI clustering + Claude diagnosis caught our prod spike fast.',
    quoteColor: '#10B981',
    viewBoxWidth: 220,
    viewBoxHeight: 80,
    createdAt: '2026-11-10',
    strokes: [
      {
        d: 'M 14 54 C 24 18, 42 14, 34 52 C 30 62, 46 32, 62 34 C 72 35, 64 56, 78 52 C 92 48, 108 26, 128 38 C 142 46, 158 34, 184 36',
        color: '#F4F4F6',
        width: 2.6,
      },
      {
        d: 'M 12 64 Q 92 56 178 60',
        color: '#F4F4F6',
        width: 1.8,
      },
    ],
  },
  {
    id: 'gb-seed-2',
    name: 'Ananya Verma',
    message: 'Cleanest dark minimalist developer portfolio and that shy cat.',
    quoteColor: '#60A5FA',
    viewBoxWidth: 220,
    viewBoxHeight: 80,
    createdAt: '2026-11-08',
    strokes: [
      {
        d: 'M 18 56 L 34 18 L 46 56 M 24 42 L 42 42',
        color: '#F4F4F6',
        width: 2.5,
      },
      {
        d: 'M 56 46 C 64 32, 74 34, 78 48 C 82 56, 94 30, 106 42 C 116 52, 134 32, 154 44 C 166 50, 180 40, 194 42',
        color: '#F4F4F6',
        width: 2.4,
      },
    ],
  },
  {
    id: 'gb-seed-3',
    name: 'Daniel Park',
    message: '8086 WebEmu brings assembly debugging right into the browser.',
    quoteColor: '#F59E0B',
    viewBoxWidth: 220,
    viewBoxHeight: 80,
    createdAt: '2026-11-04',
    strokes: [
      {
        d: 'M 18 22 L 18 58 M 18 22 C 54 16, 62 56, 18 58',
        color: '#F4F4F6',
        width: 2.6,
      },
      {
        d: 'M 74 44 C 86 24, 106 58, 118 36 C 128 20, 148 52, 166 34 C 176 24, 188 38, 198 32',
        color: '#F4F4F6',
        width: 2.2,
      },
      {
        d: 'M 190 18 L 194 24 L 200 20',
        color: '#F59E0B',
        width: 2.2,
      },
    ],
  },
  {
    id: 'gb-seed-4',
    name: 'Meera Nair',
    message: 'MeowCall cross-server relay works smoothly across our community.',
    quoteColor: '#FB7185',
    viewBoxWidth: 220,
    viewBoxHeight: 80,
    createdAt: '2026-10-29',
    strokes: [
      {
        d: 'M 16 56 L 26 22 L 42 46 L 58 20 L 66 56',
        color: '#F4F4F6',
        width: 2.6,
      },
      {
        d: 'M 80 48 Q 98 28 112 46 T 146 42 T 184 38',
        color: '#F4F4F6',
        width: 2.3,
      },
      {
        d: 'M 150 20 C 154 14, 164 16, 162 24 C 160 30, 152 28, 150 20 Z',
        color: '#F4F4F6',
        width: 1.8,
      },
    ],
  },
  {
    id: 'gb-seed-5',
    name: 'Siddharth Rao',
    message: 'Pressing Play on Spider-Verse chords while browsing is peak vibe.',
    quoteColor: '#A78BFA',
    viewBoxWidth: 220,
    viewBoxHeight: 80,
    createdAt: '2026-10-22',
    strokes: [
      {
        d: 'M 44 22 C 18 18, 16 40, 38 42 C 58 44, 52 64, 22 60',
        color: '#F4F4F6',
        width: 2.6,
      },
      {
        d: 'M 68 46 C 78 30, 90 54, 104 38 C 118 22, 128 54, 146 38 C 162 24, 178 48, 198 34',
        color: '#F4F4F6',
        width: 2.2,
      },
    ],
  },
];

export const ESSAYS: EssayItem[] = [
  {
    id: 'meowcall-sharded-relay',
    title: 'Scaling Cross-Server Discord Calls Across 11,000+ Guilds',
    date: 'Nov 2026',
    readTime: '5 min read',
    topic: 'Distributed Systems',
    excerpt:
      'Notes on auto-sharded discord.py gateways, async matchmaking queues, and webhook-based voice and text relays.',
    sections: [
      {
        heading: 'Matching Without Contention',
        body: 'Pairing thousands of concurrent servers into live cross-server calls requires an async queue that avoids head-of-line blocking when guilds cancel mid-handshake. Decoupling queue matching from the Discord gateway event loop keeps command latency predictable.',
      },
      {
        heading: 'Webhook Relay & Persistent State',
        body: 'Once two servers pair, outbound text relays dispatch through pooled Discord webhooks with content-safety filters inline, while PostgreSQL records active call state, moderation trails, and guild analytics.',
        code: `async def pair_servers(queue: asyncio.Queue, db_pool):
    guild_a = await queue.get()
    guild_b = await queue.get()
    await db_pool.execute(
        "INSERT INTO active_calls (guild_a, guild_b) VALUES ($1, $2)",
        guild_a.id, guild_b.id,
    )`,
      },
    ],
  },
  {
    id: 'logsage-semantic-clustering',
    title: 'Grouping 50,000+ Log Lines with Embeddings & DBSCAN',
    date: 'Oct 2026',
    readTime: '6 min read',
    topic: 'Observability & AI',
    excerpt:
      'How LogSage AI normalizes TXT/JSON/CSV logs, clusters incidents semantically without regex rules, and runs RAG diagnosis.',
    sections: [
      {
        heading: 'Beyond Fragile Regex Rules',
        body: 'Static log parsers break whenever an upstream service changes stack-trace formatting. By normalizing multi-format payloads first and clustering SentenceTransformers embeddings with DBSCAN, novel error families form automatically.',
      },
      {
        heading: 'RAG Diagnosis & Live Alerts',
        body: 'Cluster centroids query a ChromaDB vector store and feed context to Claude for structured root-cause summaries, while Redis pub/sub streams error-rate spikes and queue saturation straight to the Next.js WebSocket feed.',
      },
    ],
  },
  {
    id: 'two-pass-8086-assembler',
    title: 'Designing a Two-Pass 8086 Assembler in Zero-Dependency JS',
    date: 'Sep 2026',
    readTime: '6 min read',
    topic: 'Compilers & Emulation',
    excerpt:
      'Notes on forward jump resolution, ModR/M byte encoding, and computing accurate auxiliary carry flags inside 8086 WebEmu.',
    sections: [
      {
        heading: 'Why Two Passes',
        body: 'In 16-bit x86 assembly, instructions like JNZ DONE frequently reference labels declared dozens of lines later. Pass one tokenizes mnemonics, resolves DB/DW allocations, and maps every label to its byte offset inside the 64KB code segment.',
      },
      {
        heading: 'Parity & Auxiliary Carry Quirks',
        body: 'Most hobby emulators only compute Zero and Carry flags. Real 8086 BCD arithmetic (DAA/DAS) depends on Auxiliary Carry (bit 4 overflow) and Parity (even 1-bits in the low byte only).',
        code: `const computeFlags = (a: number, b: number, res: number) => ({
  zf: (res & 0xff) === 0,
  sf: (res & 0x80) !== 0,
  cf: res > 0xff,
  af: ((a ^ b ^ res) & 0x10) !== 0,
});`,
      },
    ],
  },
];
