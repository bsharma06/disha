import { useState } from 'react';
import { ChevronDown, ExternalLink, Gift, Crown, Info } from 'lucide-react';
import type { Resource } from '../lib/schema.ts';
import type { Strings } from '../lib/i18n.ts';
import { RESOURCE_ICON } from '../lib/icons.ts';

type SectionId = 'free' | 'premium';
const OPEN_KEY = 'disha:resources-open';

/**
 * Sections start expanded. If the user collapses or expands one, that choice
 * is saved on the device and applies to every node drawer. The drawer only
 * renders after a click (never on the server), so reading storage in the
 * initial state is safe and avoids a collapse flicker.
 */
function useSectionOpen(id: SectionId) {
  const read = (): Partial<Record<SectionId, boolean>> => {
    try {
      return JSON.parse(localStorage.getItem(OPEN_KEY) ?? '{}');
    } catch {
      return {};
    }
  };
  const [open, setOpen] = useState<boolean>(() => (typeof window === 'undefined' ? true : read()[id] ?? true));
  const save = (value: boolean) => {
    setOpen(value);
    try {
      localStorage.setItem(OPEN_KEY, JSON.stringify({ ...read(), [id]: value }));
    } catch {
      /* storage blocked: keep the choice for this session only */
    }
  };
  return [open, save] as const;
}

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

function ResourceRow({ r, s }: { r: Resource; s: Strings }) {
  const Icon = RESOURCE_ICON[r.type];
  const meta = [s.resourceType[r.type], r.provider, r.language && s.resourceLang[r.language]].filter(Boolean);
  const premium = r.access === 'premium';
  return (
    <li>
      <a
        href={r.url}
        target="_blank"
        // Paid or sponsored links must not pass ranking signals (and say so).
        rel={premium || r.sponsored ? 'noopener noreferrer sponsored nofollow' : 'noopener noreferrer'}
        className="flex items-center gap-3 rounded-xl border border-zinc-200 p-3 text-sm transition hover:border-zinc-900"
      >
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-lg ${
            premium ? 'bg-violet-50 text-violet-600' : r.type === 'official' ? 'bg-zinc-100 text-zinc-700' : 'bg-orange-50 text-orange-600'
          }`}
        >
          <Icon size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-medium leading-snug text-zinc-800">{r.title}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-zinc-500">
            {meta.join(' · ')}
            {premium && r.price_inr != null && (
              <span className="rounded bg-violet-50 px-1.5 py-0.5 font-medium text-violet-600">{inr.format(r.price_inr)}</span>
            )}
            {r.sponsored && (
              <span className="rounded bg-amber-50 px-1.5 py-0.5 font-medium text-amber-800">{s.sponsored}</span>
            )}
          </span>
        </span>
        <ExternalLink size={14} className="shrink-0 text-zinc-400" />
      </a>
    </li>
  );
}

function Section({
  id,
  icon: Icon,
  tint,
  title,
  items,
  empty,
  note,
  s,
}: {
  id: SectionId;
  icon: typeof Gift;
  tint: string;
  title: string;
  items: Resource[];
  empty?: string;
  note?: string;
  s: Strings;
}) {
  const [open, setOpen] = useSectionOpen(id);
  return (
    <details
      className="faq group rounded-2xl border border-zinc-200"
      open={open}
      onToggle={(e) => {
        const now = (e.currentTarget as HTMLDetailsElement).open;
        if (now !== open) setOpen(now);
      }}
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
        <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tint}`}>
          <Icon size={16} />
        </span>
        <span className="flex-1 text-sm font-semibold text-zinc-900">{title}</span>
        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs tabular-nums text-zinc-500">{items.length}</span>
        <ChevronDown size={18} className="faq-chevron shrink-0 text-zinc-400 transition-transform" />
      </summary>
      <div className="px-3 pb-3">
        {note && (
          <p className="mb-2 flex gap-2 rounded-xl bg-zinc-50 p-2.5 text-xs text-zinc-500">
            <Info size={14} className="mt-0.5 shrink-0" />
            {note}
          </p>
        )}
        {items.length ? (
          <ul className="space-y-2">
            {items.map((r) => (
              <ResourceRow key={r.url} r={r} s={s} />
            ))}
          </ul>
        ) : (
          <p className="px-1 py-2 text-sm text-zinc-400">{empty}</p>
        )}
      </div>
    </details>
  );
}

/**
 * Official links (always visible) -> Free resources -> Premium resources (only
 * if any exist). Both sections are collapsible, expanded by default, and
 * remember the user's choice (see useSectionOpen).
 * Order inside each group follows the content file, so editors control ranking.
 */
export default function Resources({ resources, s }: { resources: Resource[]; s: Strings }) {
  const official = resources.filter((r) => r.type === 'official');
  const free = resources.filter((r) => r.type !== 'official' && r.access === 'free');
  const premium = resources.filter((r) => r.access === 'premium');

  return (
    <div className="mt-5 space-y-3">
      {official.length > 0 && (
        <ul className="space-y-2">
          {official.map((r) => (
            <ResourceRow key={r.url} r={r} s={s} />
          ))}
        </ul>
      )}
      <Section
        icon={Gift}
        tint="bg-orange-50 text-orange-600"
        id="free"
        title={s.freeResources}
        items={free}
        empty={s.noFreeResources}
        s={s}
      />
      {premium.length > 0 && (
        <Section
          icon={Crown}
          tint="bg-violet-50 text-violet-600"
          id="premium"
          title={s.premiumResources}
          items={premium}
          note={s.premiumNote}
          s={s}
        />
      )}
    </div>
  );
}
