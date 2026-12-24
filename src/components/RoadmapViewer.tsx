import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  MarkerType,
  type Node,
  type Edge,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Map as MapIcon,
  List,
  Info,
  Share2,
  RotateCcw,
  UserCheck,
  Circle,
  Clock,
  CircleCheckBig,
  SkipForward,
  ExternalLink,
  Landmark,
  ShieldCheck,
  ShieldExclamationPoint,
  Languages,
  IndianRupee,
  type LucideIcon,
} from 'lucide-react';
import type { ViewNode, ViewRoadmap } from '../lib/viewmodel.ts';
import type { Locale } from '../lib/schema.ts';
import { t, type Strings } from '../lib/i18n.ts';
import { TYPE_ICON, TYPE_TINT, BADGE_ICON } from '../lib/icons.ts';
import type { ExamCycle } from '../lib/schema.ts';
import Sheet from './Sheet.tsx';
import EligibilityChecker from './EligibilityChecker.tsx';

type Status = 'preparing' | 'done' | 'skip';
type Progress = Record<string, Status>;

const NODE_W = 210;
/** Approximate rendered node height, used only to size the canvas. */
const NODE_H = 72;
const CANVAS_PAD = 32;

const STATUS_META: Record<Status, { icon: LucideIcon; color: string }> = {
  preparing: { icon: Clock, color: 'text-amber-500' },
  done: { icon: CircleCheckBig, color: 'text-emerald-500' },
  skip: { icon: SkipForward, color: 'text-zinc-400' },
};

const EDGE_STYLE: Record<ViewNode['route'], React.CSSProperties> = {
  recommended: { stroke: 'var(--edge-main)', strokeWidth: 1.75 },
  alternative: { stroke: 'var(--edge-alt)', strokeWidth: 1.75, strokeDasharray: '6 5' },
  flexible: { stroke: 'var(--edge-flex)', strokeWidth: 1.5, strokeDasharray: '2 5' },
};

/* ------------------------------------------------------------------ state */

function useProgress(slug: string) {
  const key = `disha:progress:${slug}`;
  const [progress, setProgress] = useState<Progress>({});
  useEffect(() => {
    try {
      setProgress(JSON.parse(localStorage.getItem(key) ?? '{}'));
    } catch {
      /* corrupt or blocked storage: start fresh */
    }
  }, [key]);
  const persist = (next: Progress) => {
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* storage full or disabled; keep in memory */
    }
    return next;
  };
  const set = useCallback(
    (id: string, s: Status | null) =>
      setProgress((prev) => {
        const next = { ...prev };
        if (s) next[id] = s;
        else delete next[id];
        return persist(next);
      }),
    [key],
  );
  const reset = useCallback(() => setProgress(persist({})), [key]);
  return { progress, set, reset };
}

/* ------------------------------------------------------------ small parts */

function IconButton({
  label,
  onClick,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      data-tip={label}
      className={`grid size-9 place-items-center rounded-lg transition ${
        active ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'
      }`}
    >
      {children}
    </button>
  );
}

function TypeTile({ type, size = 'md' }: { type: ViewNode['type']; size?: 'sm' | 'md' | 'lg' }) {
  const Icon = TYPE_ICON[type];
  const box = size === 'lg' ? 'size-11 rounded-xl' : size === 'md' ? 'size-8 rounded-lg' : 'size-7 rounded-lg';
  return (
    <span className={`grid shrink-0 place-items-center ${box} ${TYPE_TINT[type]}`}>
      <Icon size={size === 'lg' ? 22 : 16} />
    </span>
  );
}

function BadgeChips({ node, s, compact }: { node: ViewNode; s: Strings; compact?: boolean }) {
  if (!node.badges.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {node.badges.map((b) => {
        const Icon = BADGE_ICON[b];
        return (
          <span
            key={b}
            title={s.badges[b]}
            className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600"
          >
            <Icon size={12} />
            {!compact && s.badges[b]}
          </span>
        );
      })}
    </div>
  );
}

function StatusDot({ status }: { status?: Status }) {
  if (!status) return null;
  const { icon: Icon, color } = STATUS_META[status];
  return <Icon size={18} className={`${color} shrink-0`} aria-hidden="true" />;
}

function PayPill({ node, s }: { node: ViewNode; s: Strings }) {
  if (node.fact?.payLevel == null) return null;
  return (
    <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700">
      <IndianRupee size={11} />
      {s.payLevel} {node.fact.payLevel}
    </span>
  );
}

/* ------------------------------------------------------------- graph node */

type FlowData = { node: ViewNode; status?: Status; s: Strings };

function RoadmapNode({ data }: NodeProps<Node<FlowData>>) {
  const { node, status, s } = data;
  const alt = node.route !== 'recommended';
  return (
    <div
      className={`group rounded-xl border bg-white px-3 py-2.5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:border-zinc-900 hover:shadow-md ${
        alt ? 'border-dashed border-zinc-300' : 'border-zinc-200'
      } ${status === 'skip' ? 'opacity-45' : ''} ${status === 'done' ? 'border-emerald-300 bg-emerald-50/40' : ''}`}
      style={{ width: NODE_W }}
    >
      <Handle type="target" position={Position.Top} className="!size-1.5 !border-0 !bg-transparent" />
      <div className="flex items-center gap-2.5">
        <TypeTile type={node.type} size="sm" />
        <div className="min-w-0 flex-1 text-[13px] font-semibold leading-snug text-zinc-900">{node.title}</div>
        <StatusDot status={status} />
      </div>
      {(node.fact?.payLevel != null || node.badges.length > 0) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-[38px]">
          <PayPill node={node} s={s} />
          <BadgeChips node={node} s={s} compact />
        </div>
      )}
      <Handle type="source" position={Position.Bottom} className="!size-1.5 !border-0 !bg-transparent" />
      {/* Side handles for links between nodes on the same row. */}
      <Handle id="r" type="source" position={Position.Right} className="!size-1.5 !border-0 !bg-transparent" />
      <Handle id="l" type="target" position={Position.Left} className="!size-1.5 !border-0 !bg-transparent" />
    </div>
  );
}

const nodeTypes = { roadmap: RoadmapNode };

/* ---------------------------------------------------------------- legend */

function LegendRows({ s }: { s: Strings }) {
  const row = (style: React.CSSProperties, label: string) => (
    <li className="flex items-center gap-3">
      <svg width="32" height="6" aria-hidden="true" className="shrink-0">
        <line x1="0" y1="3" x2="32" y2="3" style={style} />
      </svg>
      <span>{label}</span>
    </li>
  );
  return (
    <ul className="space-y-2 text-sm text-zinc-600">
      {row(EDGE_STYLE.recommended, s.recommended)}
      {row(EDGE_STYLE.alternative, s.alternative)}
      {row(EDGE_STYLE.flexible, s.flexible)}
      <li className="flex items-center gap-3 border-t border-zinc-100 pt-2">
        <span className="flex w-8 justify-center gap-0.5">
          <Clock size={14} className="text-amber-500" />
          <CircleCheckBig size={14} className="text-emerald-500" />
        </span>
        <span>{s.progress}</span>
      </li>
    </ul>
  );
}

/* --------------------------------------------------------------- drawer */

const STATUS_OPTIONS: { value: Status | null; icon: LucideIcon; key: keyof Strings }[] = [
  { value: null, icon: Circle, key: 'statusNone' },
  { value: 'preparing', icon: Clock, key: 'statusPreparing' },
  { value: 'done', icon: CircleCheckBig, key: 'statusDone' },
  { value: 'skip', icon: SkipForward, key: 'statusSkip' },
];

function Drawer({
  node,
  status,
  onStatus,
  onClose,
  s,
}: {
  node: ViewNode;
  status?: Status;
  onStatus: (s: Status | null) => void;
  onClose: () => void;
  s: Strings;
}) {
  const current = STATUS_OPTIONS.find((o) => o.value === (status ?? null))!;

  const footer = (
    <div className="flex items-center justify-between gap-3">
      <div className="text-sm">
        <div className="font-medium text-zinc-900">{s[current.key] as string}</div>
        <div className="text-xs text-zinc-400">{s.progressNote}</div>
      </div>
      <div className="flex rounded-xl bg-zinc-100 p-1" role="group" aria-label={s.progress}>
        {STATUS_OPTIONS.map(({ value, icon: Icon, key }) => {
          const active = (status ?? null) === value;
          const tint = value ? STATUS_META[value].color : 'text-zinc-500';
          return (
            <button
              key={key}
              type="button"
              onClick={() => onStatus(value)}
              aria-label={s[key] as string}
              aria-pressed={active}
              data-tip={s[key] as string}
              className={`grid size-10 place-items-center rounded-lg transition ${
                active ? `bg-white shadow-sm ${tint}` : 'text-zinc-400 hover:text-zinc-700'
              }`}
            >
              <Icon size={20} />
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <Sheet
      icon={<TypeTile type={node.type} size="lg" />}
      title={node.title}
      subtitle={
        (node.fact?.payLevel != null || node.badges.length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5">
            <PayPill node={node} s={s} />
            <BadgeChips node={node} s={s} />
          </div>
        )
      }
      closeLabel={s.close}
      onClose={onClose}
      footer={footer}
    >
      {node.fallback && (
        <p className="mb-2 inline-flex items-center gap-1.5 text-xs text-zinc-400">
          <Languages size={13} /> {s.translationFallback}
        </p>
      )}
      <div className="node-body" dangerouslySetInnerHTML={{ __html: node.html }} />

      {node.fact && (
        <a
          href={node.fact.source}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-4 flex items-start gap-2.5 rounded-xl p-3 text-xs ${
            node.fact.verifiedOn ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'
          }`}
        >
          {node.fact.verifiedOn ? (
            <ShieldCheck size={16} className="shrink-0" />
          ) : (
            <ShieldExclamationPoint size={16} className="shrink-0" />
          )}
          <span className="flex-1">{node.fact.verifiedOn ? `${s.verifiedOn} ${node.fact.verifiedOn}` : s.unverified}</span>
          <ExternalLink size={14} className="shrink-0 opacity-60" />
        </a>
      )}

      {node.resources.length > 0 && (
        <ul className="mt-5 space-y-2">
          {[...node.resources]
            .sort((a, b) => Number(b.kind === 'official') - Number(a.kind === 'official'))
            .map((r) => (
              <li key={r.url}>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-zinc-200 p-3 text-sm transition hover:border-zinc-900"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-700">
                    {r.kind === 'official' ? <Landmark size={16} /> : <ExternalLink size={16} />}
                  </span>
                  <span className="min-w-0 flex-1 font-medium text-zinc-800">{r.title}</span>
                  <ExternalLink size={14} className="text-zinc-400" />
                </a>
              </li>
            ))}
        </ul>
      )}
    </Sheet>
  );
}

/* ------------------------------------------------------------- timeline */

/** Vertical timeline of the same graph: readable on small phones and without JS. */
function Timeline({
  roadmap,
  progress,
  onOpen,
  s,
}: {
  roadmap: ViewRoadmap;
  progress: Progress;
  onOpen: (id: string) => void;
  s: Strings;
}) {
  // Follow the map: top to bottom, then left to right.
  const ordered = [...roadmap.nodes].sort((a, b) => a.position.y - b.position.y || a.position.x - b.position.x);
  return (
    <ol className="relative">
      <span className="absolute bottom-6 left-[19px] top-6 w-px bg-zinc-200" aria-hidden="true" />
      {ordered.map((n) => {
        const st = progress[n.id];
        const alt = n.route !== 'recommended';
        return (
          <li key={n.id} className="relative flex gap-3 pb-3">
            <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full bg-white ring-4 ring-white">
              <TypeTile type={n.type} />
            </span>
            <button
              type="button"
              onClick={() => onOpen(n.id)}
              className={`flex min-w-0 flex-1 items-center gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[0.99] ${
                alt ? 'border-dashed border-zinc-300' : 'border-zinc-200'
              } ${st === 'done' ? 'border-emerald-200 bg-emerald-50/40' : 'bg-white'} ${st === 'skip' ? 'opacity-50' : ''}`}
            >
              <div className="min-w-0 flex-1">
                <div className="font-semibold leading-snug text-zinc-900">{n.title}</div>
                {(n.fact?.payLevel != null || n.badges.length > 0) && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <PayPill node={n} s={s} />
                    <BadgeChips node={n} s={s} />
                  </div>
                )}
              </div>
              <StatusDot status={st} />
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------------------------------------------------------- root */

function ProgressRing({ value }: { value: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true" className="-rotate-90">
      <circle cx="18" cy="18" r={r} fill="none" strokeWidth="4" style={{ stroke: 'var(--ring-track)' }} />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        style={{ stroke: 'var(--ring-fill)', transition: 'stroke-dashoffset 300ms ease' }}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value)}
      />
    </svg>
  );
}

export default function RoadmapViewer({
  roadmap,
  locale,
  cycle = null,
}: {
  roadmap: ViewRoadmap;
  locale: Locale;
  /** Exam-cycle facts; when present, the toolbar offers the eligibility checker. */
  cycle?: ExamCycle | null;
}) {
  const [eligibilityOpen, setEligibilityOpen] = useState(false);
  const closeEligibility = useCallback(() => setEligibilityOpen(false), []);
  const closeNode = useCallback(() => setSelected(null), []);
  const s = t(locale);
  const { progress, set: setStatus, reset } = useProgress(roadmap.slug);
  const [selected, setSelected] = useState<string | null>(null);
  const [legendOpen, setLegendOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  // Server render shows the timeline (SEO, no-JS, phones); wide screens switch to the map after mount.
  const [view, setView] = useState<'list' | 'graph'>('list');
  useEffect(() => {
    if (window.matchMedia('(min-width: 768px)').matches) setView('graph');
  }, []);

  const byId = useMemo(() => new Map(roadmap.nodes.map((n) => [n.id, n])), [roadmap]);

  // Size the canvas to the graph (like a page section) instead of a fixed box,
  // so nodes render near 100% and the page, not the canvas, scrolls.
  const bounds = useMemo(() => {
    const xs = roadmap.nodes.map((n) => n.position.x);
    const ys = roadmap.nodes.map((n) => n.position.y);
    return { w: Math.max(...xs) - Math.min(...xs) + NODE_W, h: Math.max(...ys) - Math.min(...ys) + NODE_H };
  }, [roadmap]);
  const [canvasW, setCanvasW] = useState(0);
  const measure = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setCanvasW(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect(); // React 19 ref-callback cleanup
  }, []);
  const zoom = canvasW ? Math.min(1, (canvasW - CANVAS_PAD * 2) / bounds.w) : 1;
  const canvasH = Math.round(bounds.h * zoom + CANVAS_PAD * 2);
  const done = roadmap.nodes.filter((n) => progress[n.id] === 'done').length;

  const nodes: Node<FlowData>[] = useMemo(
    () =>
      roadmap.nodes.map((n) => ({
        id: n.id,
        type: 'roadmap',
        position: n.position,
        data: { node: n, status: progress[n.id], s },
        draggable: false,
        connectable: false,
      })),
    [roadmap, progress, s],
  );

  const edges: Edge[] = useMemo(
    () =>
      roadmap.edges.map((e) => {
        const a = byId.get(e.from)!.position;
        const b = byId.get(e.to)!.position;
        const sameRow = Math.abs(a.y - b.y) < NODE_H && b.x > a.x;
        return {
        id: `${e.from}-${e.to}`,
        source: e.from,
        target: e.to,
        ...(sameRow ? { sourceHandle: 'r', targetHandle: 'l' } : {}),
        type: 'smoothstep',
        style: EDGE_STYLE[e.route],
        markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14, color: EDGE_STYLE[e.route].stroke as string },
        };
      }),
    [roadmap, byId],
  );

  const share = async () => {
    const data = { title: roadmap.title, url: window.location.href };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(data.url);
      setToast(s.linkCopied);
      setTimeout(() => setToast(null), 1800);
    } catch {
      /* user cancelled the share sheet */
    }
  };

  const selectedNode = selected ? byId.get(selected) : undefined;

  return (
    <div>
      {/* toolbar */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5" aria-live="polite">
          <ProgressRing value={roadmap.nodes.length ? done / roadmap.nodes.length : 0} />
          <span className="hidden text-sm text-zinc-600 sm:inline">{s.progressOf(done, roadmap.nodes.length)}</span>
          <span className="text-sm font-medium tabular-nums text-zinc-600 sm:hidden" title={s.progressOf(done, roadmap.nodes.length)}>
            {done}/{roadmap.nodes.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <div className="flex rounded-xl bg-zinc-100 p-1" role="group">
            <IconButton label={s.graphView} active={view === 'graph'} onClick={() => setView('graph')}>
              <MapIcon size={18} />
            </IconButton>
            <IconButton label={s.listView} active={view === 'list'} onClick={() => setView('list')}>
              <List size={18} />
            </IconButton>
          </div>
          <div className="relative">
            <IconButton label={s.legend} active={legendOpen} onClick={() => setLegendOpen((o) => !o)}>
              <Info size={18} />
            </IconButton>
            {legendOpen && (
              <div className="anim-fade absolute right-0 top-11 z-30 w-64 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xl">
                <LegendRows s={s} />
              </div>
            )}
          </div>
          {cycle && (
            <button
              type="button"
              onClick={() => setEligibilityOpen(true)}
              aria-label={s.eligibilityTitle}
              aria-haspopup="dialog"
              data-tip={s.eligibilityTitle}
              className="grid size-9 place-items-center rounded-lg bg-orange-50 text-orange-600 transition hover:bg-orange-100"
            >
              <UserCheck size={18} />
            </button>
          )}
          <IconButton label={s.share} onClick={share}>
            <Share2 size={18} />
          </IconButton>
          {Object.keys(progress).length > 0 && (
            <IconButton label={s.resetProgress} onClick={reset}>
              <RotateCcw size={17} />
            </IconButton>
          )}
        </div>
      </div>

      {view === 'graph' ? (
        <div
          ref={measure}
          className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50/60"
          style={{ height: canvasH }}
        >
          <ReactFlow
            key={canvasH}
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodeClick={(_, n) => setSelected(n.id)}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            fitView
            fitViewOptions={{ padding: CANVAS_PAD / Math.max(canvasW, 1), maxZoom: 1 }}
            zoomOnScroll={false}
            preventScrolling={false}
            minZoom={0.3}
            maxZoom={1.6}
          >
            <Background variant={BackgroundVariant.Dots} gap={20} size={1.2} />
            <Controls showInteractive={false} position="bottom-right" />
          </ReactFlow>
        </div>
      ) : (
        <Timeline roadmap={roadmap} progress={progress} onOpen={setSelected} s={s} />
      )}

      {cycle && eligibilityOpen && (
        <Sheet
          icon={
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600">
              <UserCheck size={22} />
            </span>
          }
          title={s.eligibilityTitle}
          subtitle={<p className="text-xs text-zinc-500">{s.eligibilityPrivacy}</p>}
          closeLabel={s.close}
          onClose={closeEligibility}
        >
          <EligibilityChecker
            cycle={cycle}
            locale={locale}
            postTitles={Object.fromEntries(roadmap.nodes.map((n) => [n.id, n.title]))}
          />
        </Sheet>
      )}

      {selectedNode && (
        <Drawer
          node={selectedNode}
          status={progress[selectedNode.id]}
          onStatus={(st) => setStatus(selectedNode.id, st)}
          onClose={closeNode}
          s={s}
        />
      )}

      {toast && (
        <div className="anim-fade fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-zinc-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
