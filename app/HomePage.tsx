'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from './homepage.module.css';

/* ============ hand-drawn SVG bits ============ */

function WobblyUnderline() {
  return (
    <svg viewBox="0 0 120 9" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M2 6 C 20 3.5, 38 7.5, 58 5 S 95 3, 118 5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HandArrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 90 46"
      width="72"
      aria-hidden="true"
      style={{
        color: 'var(--marker)',
        transform: flip ? 'scaleX(-1) rotate(8deg)' : 'rotate(6deg)',
        verticalAlign: 'middle',
      }}
    >
      <path
        d="M4 8 C 30 2, 58 10, 78 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M66 32 L 79 33.5 L 73 22"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ============ diagram primitives (paper style) ============ */

function DBox({
  x, y, w, h, label, sub, id, active, onSelect,
}: {
  x: number; y: number; w: number; h: number; label: string; sub?: string;
  id: string; active: boolean; onSelect: (id: string) => void;
}) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-pressed={active}
      style={{ cursor: 'pointer', outline: 'none' }}
      onClick={() => onSelect(id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(id);
        }
      }}
    >
      <rect
        x={x} y={y} width={w} height={h} rx={4}
        fill={active ? '#f5c518' : 'currentColor'}
        fillOpacity={active ? 0.14 : 0.05}
        stroke={active ? '#f5c518' : 'currentColor'}
        strokeOpacity={active ? 0.9 : 0.5}
        strokeWidth={active ? 1.6 : 1}
        transform={`rotate(${((x + y) % 3) * 0.25 - 0.25} ${x + w / 2} ${y + h / 2})`}
      />
      <text
        x={x + w / 2} y={sub ? y + h / 2 - 4 : y + h / 2 + 4}
        textAnchor="middle" fontSize={12.5} fontWeight={600}
        fill={active ? '#f5c518' : 'currentColor'}
      >
        {label}
      </text>
      {sub && (
        <text
          x={x + w / 2} y={y + h / 2 + 13}
          textAnchor="middle" fontSize={10.5} fill="currentColor" fillOpacity={0.6}
        >
          {sub}
        </text>
      )}
    </g>
  );
}

function DArrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - 2;
  return (
    <g stroke="currentColor" strokeOpacity={0.55} fill="none">
      <path d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} strokeWidth={1.2} />
      <path d={`M ${x2 - 6} ${y2 - 4} L ${x2} ${y2} L ${x2 - 6} ${y2 + 4}`} />
    </g>
  );
}

function Annot({ x, y, children, rotate = -3 }: { x: number; y: number; children: string; rotate?: number }) {
  return (
    <text
      x={x} y={y}
      fontFamily="Caveat, cursive"
      fontSize={17}
      fill="#f5c518"
      transform={`rotate(${rotate} ${x} ${y})`}
    >
      {children}
    </text>
  );
}

type NodeInfo = Record<string, { title: string; detail: string }>;

function Inspector({ info, selected }: { info: NodeInfo; selected: string | null }) {
  if (!selected) {
    return (
      <div className={styles.inspector}>
        <span className={`${styles.inspectorHint} ${styles.hand}`}>
          tap any box in the sketch, it explains itself
        </span>
      </div>
    );
  }
  const n = info[selected];
  return (
    <div className={styles.inspector}>
      <strong>{n.title}.</strong> {n.detail}
    </div>
  );
}

const PIPELINE_INFO: NodeInfo = {
  docin: { title: 'Document in', detail: 'Every incoming property document lands here first, a plain n8n webhook. One entry point, no inbox-watching scripts.' },
  ocr: { title: 'OCR + extraction', detail: 'Pulls the raw text and candidate fields out of PDFs, scans, and photographed documents.' },
  delta: { title: 'Delta table', detail: 'Everything lands in a Databricks Delta table. Stable operational columns live apart from variable extracted attributes, and the extraction schema is versioned.' },
  pre: { title: 'Pre-classifier', detail: 'A deterministic pre-classifier answers most routing questions from document structure alone. This one box cut model invocations 25\u00d7 and removed a recurring metered API cost.' },
  foundry: { title: 'Foundry agent', detail: 'A Microsoft Foundry agent classifies the document, extracts the property, identifies the deadline, and picks the action. Its config versions separately from the tools it calls.' },
  mcp: { title: 'MCP / API tools', detail: 'The agent acts only through controlled MCP and API tools. No direct database writes, no freeform side effects.' },
  approval: { title: 'Human approval', detail: 'Anything that changes money, records, or outbound communication stops here for a person. Every override is traced and becomes evaluation data.' },
  crm: { title: 'CRM, tracker, email', detail: 'The validated result lands in the systems the team lives in: the CRM, the deadline tracker, and email.' },
  mlflow: { title: 'MLflow tracing', detail: 'Every run is traced end to end: token usage, cost, latency, extraction accuracy, tool-call success rate, and human overrides.' },
};

function PipelineFigure() {
  const [sel, setSel] = useState<string | null>(null);
  const pick = (id: string) => setSel((s) => (s === id ? null : id));
  return (
    <div>
      <div className={styles.diagramBox}>
        <svg viewBox="0 0 980 216" role="img" style={{ width: '100%', minWidth: 820 }}
          aria-label="Document pipeline: webhook to OCR to Delta table to pre-classifier to Foundry agent to tools to human approval to systems of record">
          <DBox id="docin" active={sel === 'docin'} onSelect={pick} x={10} y={40} w={110} h={52} label="Document in" sub="n8n webhook" />
          <DArrow x1={120} y1={66} x2={148} y2={66} />
          <DBox id="ocr" active={sel === 'ocr'} onSelect={pick} x={150} y={40} w={110} h={52} label="OCR +" sub="extraction" />
          <DArrow x1={260} y1={66} x2={288} y2={66} />
          <DBox id="delta" active={sel === 'delta'} onSelect={pick} x={290} y={40} w={120} h={52} label="Delta table" sub="Databricks" />
          <DArrow x1={410} y1={66} x2={438} y2={66} />
          <DBox id="pre" active={sel === 'pre'} onSelect={pick} x={440} y={40} w={130} h={52} label="Pre-classifier" sub="no model call" />
          <DArrow x1={570} y1={66} x2={598} y2={66} />
          <DBox id="foundry" active={sel === 'foundry'} onSelect={pick} x={600} y={40} w={140} h={52} label="Foundry agent" sub="classify, extract, route" />
          <DArrow x1={740} y1={66} x2={768} y2={66} />
          <DBox id="mcp" active={sel === 'mcp'} onSelect={pick} x={770} y={40} w={120} h={52} label="MCP / API" sub="controlled tools" />
          <DArrow x1={830} y1={92} x2={830} y2={126} />
          <DBox id="approval" active={sel === 'approval'} onSelect={pick} x={700} y={128} w={180} h={48} label="Human approval" sub="risky actions only" />
          <DArrow x1={700} y1={152} x2={560} y2={152} />
          <DBox id="crm" active={sel === 'crm'} onSelect={pick} x={380} y={128} w={180} h={48} label={'CRM \u00b7 tracker \u00b7 email'} />
          <DBox id="mlflow" active={sel === 'mlflow'} onSelect={pick} x={10} y={128} w={250} h={48} label="MLflow tracing" sub="cost, latency, accuracy, overrides" />
          <DArrow x1={260} y1={152} x2={378} y2={152} />
          <Annot x={430} y={28}>this box cut model calls 25x</Annot>
        </svg>
      </div>
      <Inspector info={PIPELINE_INFO} selected={sel} />
    </div>
  );
}

const MEMORY_INFO: NodeInfo = {
  emails: { title: 'Emails', detail: '263,957 emails across five accounts, going back to 2018.' },
  chats: { title: 'Chats', detail: '114,718 chat messages across 35 groups.' },
  images: { title: 'Images', detail: '15,138 photographed documents, OCR\u2019d into 5.1 million searchable characters.' },
  normalize: { title: 'Normalize + dedup', detail: 'Import deduplicates on message identity, because Gmail exports duplicate every message once per label, and it trusts the bytes over the declared charset.' },
  postgres: { title: 'PostgreSQL', detail: 'Weighted full-text ranking with mandatory source attribution on every row. Sub-second ranked results on a 1 vCPU / 4 GB host.' },
  mcp12: { title: '12 MCP servers', detail: 'Controlled tools over the corpus: filters bound to real columns, a discovery tool so callers filter on values that exist, provenance mandatory in every response.' },
  dash: { title: 'Claude artifact dashboard', detail: 'The question-and-answer surface the team uses day to day.' },
  nocodb: { title: 'NocoDB live view', detail: 'A live table view for browsing the underlying records directly.' },
};

function MemoryFigure() {
  const [sel, setSel] = useState<string | null>(null);
  const pick = (id: string) => setSel((s) => (s === id ? null : id));
  return (
    <div>
      <div className={styles.diagramBox}>
        <svg viewBox="0 0 980 236" role="img" style={{ width: '100%', minWidth: 820 }}
          aria-label="Memory layer: emails, chats, and images normalized into PostgreSQL, exposed through twelve MCP servers to a dashboard and live views">
          <DBox id="emails" active={sel === 'emails'} onSelect={pick} x={10} y={16} w={170} h={48} label="263,957 emails" sub="five accounts" />
          <DBox id="chats" active={sel === 'chats'} onSelect={pick} x={10} y={90} w={170} h={48} label="114,718 chats" sub="35 groups" />
          <DBox id="images" active={sel === 'images'} onSelect={pick} x={10} y={164} w={170} h={48} label="15,138 images" sub="OCR to 5.1M chars" />
          <DArrow x1={180} y1={40} x2={238} y2={100} />
          <DArrow x1={180} y1={114} x2={238} y2={114} />
          <DArrow x1={180} y1={188} x2={238} y2={128} />
          <DBox id="normalize" active={sel === 'normalize'} onSelect={pick} x={240} y={88} w={190} h={54} label="Normalize + dedup" sub="charset checks, identity" />
          <DArrow x1={430} y1={114} x2={468} y2={114} />
          <DBox id="postgres" active={sel === 'postgres'} onSelect={pick} x={470} y={88} w={190} h={54} label="PostgreSQL" sub="weighted FTS, provenance" />
          <DArrow x1={660} y1={114} x2={698} y2={114} />
          <DBox id="mcp12" active={sel === 'mcp12'} onSelect={pick} x={700} y={88} w={170} h={54} label="12 MCP servers" sub="controlled tools" />
          <DArrow x1={785} y1={88} x2={785} y2={48} />
          <DArrow x1={785} y1={142} x2={785} y2={182} />
          <DBox id="dash" active={sel === 'dash'} onSelect={pick} x={700} y={8} w={220} h={40} label="Claude artifact dashboard" />
          <DBox id="nocodb" active={sel === 'nocodb'} onSelect={pick} x={700} y={184} w={190} h={40} label="NocoDB live view" />
          <Annot x={250} y={78} rotate={-2}>gmail lies about counts, dedup here</Annot>
        </svg>
      </div>
      <Inspector info={MEMORY_INFO} selected={sel} />
    </div>
  );
}

const VOICE_INFO: NodeInfo = {
  lead: { title: 'Inbound lead', detail: 'A lead email arrives and gets parsed into structured fields within minutes.' },
  router: { title: 'Data router', detail: 'Checks the listing has synced before anything dials. Data first, calls second.' },
  alert: { title: 'Alert a human', detail: 'Missing data means no call. A person gets alerted instead. This branch was built first and tested against a real unsynced record before go-live.' },
  call: { title: 'Outbound call', detail: 'Vapi, Twilio, and OpenAI place a real phone call, usually within minutes of the lead arriving.' },
  prescreen: { title: 'Pre-screen', detail: 'A three-question pre-screen with branch routing qualifies the caller before any booking happens.' },
  booking: { title: 'Calendar + booking', detail: 'Reads live availability and books the appointment on the spot. About 1,000 conversations a month run through this flow.' },
};

function VoiceFigure() {
  const [sel, setSel] = useState<string | null>(null);
  const pick = (id: string) => setSel((s) => (s === id ? null : id));
  return (
    <div>
      <div className={styles.diagramBox}>
        <svg viewBox="0 0 980 206" role="img" style={{ width: '100%', minWidth: 820 }}
          aria-label="Voice agent: inbound lead to data router, which either alerts a human or runs the call flow through pre-screen, calendar, and booking">
          <DBox id="lead" active={sel === 'lead'} onSelect={pick} x={10} y={70} w={130} h={52} label="Inbound lead" sub="parsed from email" />
          <DArrow x1={140} y1={96} x2={178} y2={96} />
          <DBox id="router" active={sel === 'router'} onSelect={pick} x={180} y={70} w={150} h={52} label="Data router" sub="listing synced?" />
          <DArrow x1={330} y1={82} x2={388} y2={40} />
          <DBox id="alert" active={sel === 'alert'} onSelect={pick} x={390} y={16} w={180} h={44} label="Alert a human" sub="no call placed" />
          <DArrow x1={330} y1={110} x2={388} y2={140} />
          <DBox id="call" active={sel === 'call'} onSelect={pick} x={390} y={120} w={170} h={52} label="Outbound call" sub={'Vapi \u00b7 Twilio \u00b7 OpenAI'} />
          <DArrow x1={560} y1={146} x2={598} y2={146} />
          <DBox id="prescreen" active={sel === 'prescreen'} onSelect={pick} x={600} y={120} w={160} h={52} label="Pre-screen" sub="3 questions, branches" />
          <DArrow x1={760} y1={146} x2={798} y2={146} />
          <DBox id="booking" active={sel === 'booking'} onSelect={pick} x={800} y={120} w={170} h={52} label="Calendar + booking" sub="live availability" />
          <Annot x={396} y={80} rotate={-2}>built the refuse-to-call branch first</Annot>
        </svg>
      </div>
      <Inspector info={VOICE_INFO} selected={sel} />
    </div>
  );
}

/* ============ content blocks ============ */

function Decision({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={styles.decision}>
      <h4>
        <mark>{title}</mark>
      </h4>
      <p>{children}</p>
    </div>
  );
}

function Outcome({ items }: { items: string[] }) {
  return (
    <div className={styles.outcome}>
      <h4>What changed, measured</h4>
      <ul>
        {items.map((it) => (
          <li key={it}>{it}</li>
        ))}
      </ul>
    </div>
  );
}

function FlipCard({
  name, body, more, tags,
}: {
  name: string; body: string; more: string; tags: string;
}) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      type="button"
      className={styles.indexCard}
      onClick={() => setFlipped((v) => !v)}
      aria-pressed={flipped}
      aria-label={flipped ? `${name}, showing details. Flip back.` : `${name}. Flip for details.`}
    >
      <span className={`${styles.flipInner} ${flipped ? styles.flipped : ''}`}>
        <span className={styles.face}>
          <h4>{name}</h4>
          <p>{body}</p>
          <span className={styles.cardTags}>{tags}</span>
          <span className={styles.flipHint}>flip</span>
        </span>
        <span className={`${styles.face} ${styles.faceBack}`}>
          <h4>{name}</h4>
          <p>{more}</p>
          <span className={styles.flipHint}>flip back</span>
        </span>
      </span>
    </button>
  );
}

const PIPELINE = [
  { step: '01', name: 'Lead email in' },
  { step: '02', name: 'LLM extraction' },
  { step: '03', name: 'Property scrape' },
  { step: '04', name: 'LLM matching' },
  { step: '05', name: 'Calendar slot' },
  { step: '06', name: 'Voice agent' },
  { step: '07', name: 'Outbound call' },
];

const FIGURES = [
  { value: '3', suffix: ' yrs', label: 'one company run day-to-day on systems I built' },
  { value: '378,675', suffix: '', label: 'records indexed into one searchable company memory' },
  { value: '1,000', suffix: '/mo', label: 'real phone calls placed by the voice agent' },
  { value: '25', suffix: '×', label: 'fewer model calls after one design decision' },
];

const LAB = [
  {
    name: 'SignalForge',
    body: 'Evidence-first LLM research platform: hybrid retrieval, claim-level citations, contradiction detection, an eval lab.',
    more: 'Hybrid SQL + pgvector retrieval with reranking. Every generated claim binds to a source row, contradictions between sources get surfaced instead of averaged away, and an evaluation harness compares prompt and model versions before promotion.',
    tags: 'RAG · pgvector · LLM evals',
  },
  {
    name: 'AtlasForge',
    body: 'Distributed multimodal dataset platform: validation, dedup, quality scoring, versioned training-ready datasets.',
    more: 'Apache Beam pipelines on Dataflow ingest image and text corpora, validate schemas, deduplicate, and score quality. Output is versioned, reproducible dataset snapshots a training job can pin to.',
    tags: 'Apache Beam · Dataflow · GCP',
  },
  {
    name: 'ModelFoundry',
    body: 'Model-training control plane: dataset versioning, K8s job orchestration, experiment tracking, model registry.',
    more: 'Kubernetes Jobs run PyTorch training with tracked configs. Every model in the registry carries full lineage: which dataset version, which code, which hyperparameters, which metrics.',
    tags: 'Kubernetes · PyTorch · MLOps',
  },
  {
    name: 'StreamShard',
    body: 'Accelerator-optimized data-loading benchmarks. Keeping GPUs and TPUs fed, with bottleneck classification.',
    more: 'Benchmarks sharded loading strategies against accelerator utilization, then classifies each run as I/O-bound, decode-bound, or compute-bound so the fix is obvious instead of guessed.',
    tags: 'GPU/TPU · distributed training',
  },
  {
    name: 'BuildSite AI',
    body: 'Ontology-driven construction copilot: documents, schedules, budgets and safety records, one queryable platform.',
    more: 'A construction ontology links RFIs, submittals, schedules, budgets and safety records into one graph. Agentic RAG answers questions across all of it, with citations back to the source document.',
    tags: 'Ontology · agentic RAG',
  },
  {
    name: 'ProjectPulse AI',
    body: 'Construction risk forecasting: schedule delay, cost overrun and safety-risk prediction with explainable factors.',
    more: 'Gradient-boosted models forecast delay, overrun and safety risk per project, and every prediction ships with its top contributing factors so a PM can act on it, not just read it.',
    tags: 'ML · XGBoost',
  },
  {
    name: 'CarrierFlow',
    body: 'Insurance market & regulatory change management: versioned configs, approval workflows, staged deployment.',
    more: 'Rate and rule changes move through versioned configurations with approval gates, then deploy in stages per market. React front end on a Ruby on Rails core.',
    tags: 'React · Ruby on Rails',
  },
  {
    name: 'PolicyLab',
    body: 'Insurance experimentation platform: quote simulation, feature flags, progressive rollout, automated rollback.',
    more: 'Simulates quote outcomes before a change ships, then rolls it out behind flags to a growing slice of traffic. Regressions trip an automated rollback instead of a 2 a.m. page.',
    tags: 'Feature flags · A/B rollout',
  },
  {
    name: 'ChainGuard',
    body: 'Smart-contract security audit SaaS: scan pipelines, vulnerability dashboards, exploit-visualization code viewer.',
    more: 'Audit scans stream progress over WebSockets into live dashboards, and a purpose-built code viewer walks through an exploit path line by line so a finding is understood, not just listed.',
    tags: 'Security UI · WebSockets',
  },
  {
    name: 'SecureFlow',
    body: 'Security findings triage at scale: virtualized tables for thousands of records, a documented design system.',
    more: 'Virtualized tables keep triage smooth at thousands of findings, and the whole UI is built on a documented component design system so it scales past one screen.',
    tags: 'Design system · performance',
  },
  {
    name: 'SignalPilot',
    body: 'Customer-data onboarding & conversion platform: schema mapping, consent management, server-side conversion APIs.',
    more: 'Maps messy customer schemas into a clean model, tracks consent per record, and forwards conversions server-side to ad platforms so measurement survives the death of third-party cookies.',
    tags: 'MarTech · CDP · privacy',
  },
  {
    name: 'Incident Command',
    body: 'Production monitoring & incident management: real-time dashboards, request tracing, incident timelines.',
    more: 'OpenTelemetry traces feed real-time dashboards. Incidents get a timeline as they happen, and the postmortem writes itself from the events instead of from memory.',
    tags: 'Observability · OpenTelemetry',
  },
];

/* ============ page ============ */

export default function HomePage() {
  return (
    <div className={styles.page}>
      {/* NAV */}
      <nav className={styles.nav}>
        <div className={styles.wrap}>
          <Link href="/" className={styles.navMark}>
            Jash<span>Techno</span>
          </Link>
          <div className={styles.navLinks}>
            <a href="#studies">The work</a>
            <a href="#lab">Nights &amp; weekends</a>
            <a href="#about">About</a>
            <Link href="/contact">Start a project</Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <header className={styles.hero}>
        <div className={styles.wrap}>
          <p className={styles.heroKicker}>JashTechno is a one-person software studio. This is what one person shipped.</p>
          <h1 className={styles.heroTitle}>
            I spent <span className={styles.hl}>three years</span> automating one company.
            <br />
            This page is <em>the receipts.</em>
          </h1>
          <p className={styles.heroSub}>
            A property-management company across three states runs its daily operations on
            software I built alone: the AI that reads their documents, the agent that calls
            their leads, the memory that answers their questions.{' '}
            <strong>Everything below is in production, and you can test some of it from
            your phone.</strong>
          </p>
          <p className={`${styles.heroNote} ${styles.hand}`}>
            <HandArrow flip /> yes, the whole company
          </p>
          <div className={styles.heroLinks}>
            <a href="#studies" className={styles.linkUnderline}>
              Read the three case studies
              <WobblyUnderline />
            </a>
            <a href="#phone" className={styles.linkUnderline}>
              Or just call my AI
              <WobblyUnderline />
            </a>
            <Link href="/works/portfolio" className={styles.linkQuiet}>
              Hiring? Full portfolio
            </Link>
          </div>
        </div>
      </header>

      {/* FIGURES */}
      <section className={styles.figures}>
        <div className={styles.wrap}>
          <div className={styles.figuresInner}>
            {FIGURES.map((f) => (
              <div key={f.label} className={styles.figure}>
                <span className={styles.figureValue}>
                  {f.value}
                  <em>{f.suffix}</em>
                </span>
                <span className={styles.figureLabel}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PIPELINE */}
      <section className={styles.section}>
        <div className={styles.wrap}>
          <div className={styles.pipelineHead}>
            <h2 className={styles.serif}>Here&apos;s one of them, running right now.</h2>
            <span className={`${styles.pipelineNote} ${styles.hand}`}>it works while I sleep</span>
          </div>
          <div className={styles.chainTrack}>
            <div className={styles.chain}>
              {PIPELINE.map((node, i) => (
                <div key={node.step} style={{ display: 'contents' }}>
                  <div className={styles.node}>
                    <span className={styles.nodeStep}>{node.step}</span>
                    <span className={styles.nodeName}>{node.name}</span>
                  </div>
                  {i < PIPELINE.length - 1 && <div className={styles.wire}></div>}
                </div>
              ))}
            </div>
          </div>
          <p className={styles.pipelineCaption}>
            A lead emails about a rental. Within minutes the system has read it, matched the
            property, found a calendar slot, and an AI voice agent is on the phone booking
            the showing. Nobody touches it. The full story is in{' '}
            <a href="#study-voice">case study 03</a>.
          </p>
        </div>
      </section>

      {/* CASE STUDIES */}
      <section className={`${styles.section} ${styles.sectionAlt}`} id="studies">
        <div className={styles.wrap}>
          <p className={styles.chapter}>The work, written to be verified</p>
          <h2 className={styles.sectionTitle}>
            Three systems. One client. <em>Three years.</em>
          </h2>
          <p className={styles.sectionIntro}>
            From 2023 to 2026 I was the sole engineer for Value Real Estate Management, a
            multi-state residential portfolio across New Jersey, Pennsylvania, and Texas
            with roughly 203 scattered-site rentals plus 219 multifamily units. No platform
            team, no staging environment handed to me, no infrastructure to inherit. Every
            number below is a real measurement. No client records, addresses, or names
            appear anywhere.
          </p>

          {/* Study 01 */}
          <article className={styles.study} id="study-pipeline">
            <p className={styles.studyIndex}>Case study 01</p>
            <h3 className={styles.studyTitle}>It started with a flood of paperwork.</h3>
            <p className={styles.studyProblem}>
              Property documents arrive constantly. Each one had to be read by a person who
              worked out which property it belonged to, what deadline it carried, and what
              needed to happen next. Across hundreds of properties in three states, that
              reading work never stopped, and a missed deadline costs real money.
            </p>

            <a
              href="https://youtu.be/8PYxVx3SHuQ"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.demoCard}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://img.youtube.com/vi/8PYxVx3SHuQ/hqdefault.jpg"
                alt="PropFlow demo video preview"
                width={480}
                height={360}
              />
              <span>
                <span className={styles.playBtn} />
              </span>
            </a>
            <br />
            <span className={`${styles.demoCaption} ${styles.hand}`}>
              the 2-minute demo, real software <HandArrow flip />
            </span>

            <h4 className={styles.subhead}>How it works</h4>
            <p className={styles.archText}>
              An incoming document hits an n8n webhook, goes through OCR and extraction, and
              lands in a Databricks Delta table. A structural pre-classifier runs before any
              model is called. A Microsoft Foundry agent then classifies the document,
              extracts the property, identifies the deadline, and determines the action,
              executing it through controlled MCP and API tools. Anything risky stops for
              human approval before it reaches the CRM, the tracker, or email. MLflow traces
              every run: token usage, cost, latency, extraction accuracy, tool-call success
              rate, and human overrides.
            </p>
            <PipelineFigure />

            <blockquote className={styles.principle}>
              The model interprets. Deterministic code decides what may change.
            </blockquote>

            <h4 className={styles.subhead}>The decisions that mattered</h4>
            <Decision title="Schema drift was the hard problem, so the schema became versioned">
              New document classes kept producing fields that did not exist in the Delta
              schema, and each one broke downstream agent and evaluation jobs. I stopped
              treating the extraction payload as one wide mutable table. Stable operational
              columns live separately from variable extracted attributes, the extraction
              schema is versioned, and only validated fields get promoted into the curated
              table. Schema evolution went from a recurring breakage to a predictable step.
            </Decision>
            <Decision title="A structural pre-classifier runs before any model call">
              Most routing questions can be answered from document structure alone. Putting
              a deterministic pre-classifier in front of the agent cut model invocations 25×
              and removed a recurring metered API cost entirely.
            </Decision>
            <Decision title="Agent config is versioned separately from the tools">
              The Foundry agent configuration and the MCP tool layer version independently,
              so a prompt or model change never touches the execution layer. I can promote a
              new agent version, compare it in MLflow against the old one on latency, cost,
              and task accuracy, and roll it back without redeploying a single tool.
            </Decision>
            <Decision title="Risk determines who approves, not convenience">
              The agent proposes; for anything that changes money, records, or outbound
              communication in a way that is hard to reverse, a person approves. Every
              override is traced, which turns human corrections into evaluation data.
            </Decision>

            <Outcome
              items={[
                'Model invocations cut 25×.',
                'A recurring metered API cost removed entirely.',
                'The operations dashboard went from about 120 seconds to under one second.',
              ]}
            />
          </article>

          {/* Study 02 */}
          <article className={styles.study} id="study-memory">
            <p className={styles.studyIndex}>Case study 02</p>
            <h3 className={styles.studyTitle}>Then the company needed a memory.</h3>
            <p className={styles.studyProblem}>
              The company&apos;s institutional knowledge lived in five email accounts, 35
              chat groups, and thousands of photographed documents. Answering one
              operational question could mean forty minutes of inbox scrolling, and the
              answer&apos;s source was whatever someone remembered.
            </p>

            <h4 className={styles.subhead}>How it works</h4>
            <p className={styles.archText}>
              378,675 records indexed: 263,957 emails across five accounts, 114,718 chat
              messages across 35 groups, and 15,138 images OCR&apos;d into 5.1 million
              searchable characters. Storage is PostgreSQL with weighted full-text ranking
              and mandatory source attribution on every row, returning sub-second ranked
              results on a 1 vCPU / 4 GB host. Twelve MCP servers expose controlled tools
              over the corpus, surfaced through a Claude-artifact dashboard and a NocoDB
              live view.
            </p>
            <MemoryFigure />

            <blockquote className={styles.principle}>
              A confident wrong answer is the most expensive output an AI system produces.
            </blockquote>

            <h4 className={styles.subhead}>The decisions that mattered</h4>
            <Decision title="Deduplicate on message identity, because Gmail lies about counts">
              Gmail exports duplicate every message once per label. A naive import would
              have tripled the corpus and silently corrupted every downstream count. Import
              deduplicates on message identity before anything else touches the data. An
              integration that silently drops or multiplies records is worse than one that
              fails loudly.
            </Decision>
            <Decision title="Trust the bytes, not the declared charset">
              Mail that declared one character set while using another corrupted indexed
              text. An adversarial test archive, built to contain exactly these pathologies,
              caught it before production did.
            </Decision>
            <Decision title="Bind filters to real columns, not to text matching">
              The first version of the retrieval tool offered only full-text search, and it
              confidently returned plausible wrong answers. Binding filters to real enum
              columns fixed a correctness problem that no amount of prompt tuning would
              have. Three rules came out of it: expose real columns rather than text
              matching, ship a discovery tool so callers filter on values that exist, and
              make provenance mandatory in the response shape.
            </Decision>

            <Outcome
              items={[
                'A question that took a staff member forty minutes of inbox scrolling now takes seconds.',
                'Every answer carries its source. Nothing is quotable without attribution.',
                'Sub-second ranked retrieval on a 1 vCPU / 4 GB host.',
              ]}
            />
          </article>

          {/* Study 03 */}
          <article className={styles.study} id="study-voice">
            <p className={styles.studyIndex}>Case study 03</p>
            <h3 className={styles.studyTitle}>Then the phone had to answer itself.</h3>
            <p className={styles.studyProblem}>
              Rental leads go cold in minutes, not days. The team could not call every
              inquiry back fast enough, at any hour, in any volume. The fix was an outbound
              agent that calls within minutes of a lead arriving, and today it handles
              about 1,000 real conversations a month.
            </p>

            <h4 className={styles.subhead}>How it works</h4>
            <p className={styles.archText}>
              The agent runs live on Vapi, Twilio, and OpenAI. It parses an inbound lead,
              places a call within minutes, runs a three-question pre-screen with branch
              routing, reads live calendar availability, and books the appointment.
              Regulatory constraints and address pronunciation are encoded in the agent
              itself.
            </p>
            <VoiceFigure />

            <h4 className={styles.subhead}>The decisions that mattered</h4>
            <Decision title="The first branch I built is the one that refuses to call">
              Source listings take hours to sync. If the agent dials a prospect about a
              property it has no data for, the call does damage. A router checks for data
              first, and when it is missing, alerts a human instead of dialling. It was
              tested against a real unsynced record before go-live.
            </Decision>
            <Decision title="Instrument before rewriting">
              A customer reported what looked like a 50% slot-delivery failure rate. I built
              a purpose-made tool to instrument the call API and traced every case: most
              were records with no availability by design, plus two real router misses.
              Without that instrumentation I would have rewritten a working pipeline to fix
              a problem that was mostly not there.
            </Decision>
            <Decision title="Encode the rules where the conversation happens">
              Calling regulations and the pronunciation of local street names live inside
              the agent configuration, not in a wiki nobody reads mid-call. The agent cannot
              drift from the rules because the rules are part of it.
            </Decision>

            <Outcome
              items={[
                'About 1,000 real conversations a month, in production.',
                'Leads called back within minutes of arriving, at any hour.',
                'Two real router misses found and fixed through instrumentation, not rewrites.',
              ]}
            />
          </article>
        </div>
      </section>

      {/* PHONE CENTERPIECE */}
      <section className={styles.phone} id="phone">
        <div className={styles.wrap}>
          <p className={styles.phoneLead}>Don&apos;t take my word for any of this.</p>
          <a href="tel:+18882606707" className={styles.phoneNumber}>
            +1 888 260 6707
          </a>
          <br />
          <span className={`${styles.phoneNote} ${styles.hand}`}>
            go ahead, it picks up <HandArrow />
          </span>
          <p className={styles.phoneSub}>
            That&apos;s the voice agent from case study 03, live. Ask it about renting a
            place.
          </p>
        </div>
      </section>

      {/* LAB */}
      <section className={`${styles.section} ${styles.sectionAlt}`} id="lab">
        <div className={styles.wrap}>
          <p className={styles.chapter}>Nights and weekends</p>
          <h2 className={styles.sectionTitle}>
            Twelve more systems, built to <em>learn a field properly.</em>
          </h2>
          <p className={styles.sectionIntro}>
            When I want to understand a domain, I build production-grade software in it:
            LLM evaluation, ML infrastructure, insurance, security, construction. These are
            engineering builds, not client work, and I&apos;m glad to walk through any of
            them in as much depth as you want.
          </p>
          <p className={`${styles.wallNote} ${styles.hand}`}>
            click any card, it flips over <HandArrow />
          </p>
          <div className={styles.cardWall}>
            {LAB.map((l) => (
              <FlipCard key={l.name} name={l.name} body={l.body} more={l.more} tags={l.tags} />
            ))}
          </div>
        </div>
      </section>

      {/* CREATIVE */}
      <section className={styles.section}>
        <div className={styles.wrap}>
          <p className={styles.chapter}>The other half</p>
          <h2 className={styles.sectionTitle}>
            The creative work is <em>not a hobby line.</em>
          </h2>
          <p className={styles.sectionIntro}>
            The same hands that write the pipelines also model, compose, and shoot. It&apos;s
            why the software doesn&apos;t just run, it feels finished.
          </p>
          <div className={styles.triptych}>
            <Link href="/coffee-shop" className={styles.craft}>
              <h3>Modeled it.</h3>
              <p>
                A navigable 3D café, every chair and cup built in Blender, running on
                Three.js in your browser.
              </p>
              <span className={styles.craftGo}>Walk around it</span>
            </Link>
            <div className={styles.craft}>
              <h3>Scored it.</h3>
              <p>
                The music in that room is original: composed, produced, mixed, and mastered
                in my own studio.
              </p>
            </div>
            <div className={styles.craft}>
              <h3>Shot it.</h3>
              <p>
                Real-estate photography and drone videography for the same properties the
                software manages.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className={`${styles.section} ${styles.sectionAlt}`} id="about">
        <div className={styles.wrap}>
          <p className={styles.chapter}>Who&apos;s behind it</p>
          <h2 className={styles.sectionTitle}>
            One studio. One builder. <em>Zero handoffs.</em>
          </h2>
          <div className={styles.aboutGrid} style={{ marginTop: 44 }}>
            <div className={styles.aboutText}>
              <p>
                JashTechno is run by <strong>Palleti Jashwanth</strong>, Jas. 5+ years of
                production engineering, including 3+ years at <strong>State Street</strong>{' '}
                on a secure financial analytics platform handling more than{' '}
                <strong>a million transactions a day</strong>, plus an M.S. in Computer
                Science.
              </p>
              <p>
                When you hire the studio, the person you talk to is the person who designs,
                builds, ships, and maintains your system. No account managers, no outsourced
                team. <strong>Your problem goes straight to the person solving it.</strong>
              </p>
            </div>
            <div className={styles.stackCard}>
              <h3>What I reach for</h3>
              <ul className={styles.stackList}>
                <li>
                  <span className={styles.k}>AI</span>
                  <span className={styles.v}>Claude · OpenAI · LangGraph · MCP</span>
                </li>
                <li>
                  <span className={styles.k}>Data</span>
                  <span className={styles.v}>Databricks · Delta Lake · MLflow</span>
                </li>
                <li>
                  <span className={styles.k}>Agents</span>
                  <span className={styles.v}>n8n · Foundry · Vapi · Twilio</span>
                </li>
                <li>
                  <span className={styles.k}>Frontend</span>
                  <span className={styles.v}>React · Next.js · TypeScript · Three.js</span>
                </li>
                <li>
                  <span className={styles.k}>Backend</span>
                  <span className={styles.v}>Python · FastAPI · PostgreSQL · pgvector</span>
                </li>
                <li>
                  <span className={styles.k}>Infra</span>
                  <span className={styles.v}>AWS · GCP · Docker · Kubernetes</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className={styles.cta}>
        <div className={styles.wrap}>
          <h2>
            Have a workflow your team does <em>by hand?</em>
          </h2>
          <p>
            Tell me about it. The first conversation is free, and you&apos;ll leave with a
            plan either way.
          </p>
          <a href="mailto:jash@jashtechno.com" className={styles.ctaMail}>
            jash@jashtechno.com
          </a>
          <p className={styles.ctaAlt}>
            or <a href="mailto:jashwanthpalleti@gmail.com">jashwanthpalleti@gmail.com</a>
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.wrap}>
          <span>© 2026 JashTechno · New Jersey, USA</span>
          <div className={styles.footerLinks}>
            <a href="mailto:jashwanthpalleti@gmail.com">Email</a>
            <a
              href="https://github.com/jashwanthpalleti"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <Link href="/coffee-shop">3D demo</Link>
            <Link href="/works/portfolio">Portfolio</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}