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
        className="group/row flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition hover:bg-zinc-50"
      >
        <span
          className={`grid size-7 shrink-0 place-items-center rounded-md ${
            premium ? 'bg-violet-50 text-violet-600' : r.type === 'official' ? 'bg-zinc-100 text-zinc-700' : 'bg-orange-50 text-orange-600'
          }`}
        >
          <Icon size={14} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-1 font-medium leading-snug text-zinc-800" title={r.title}>
            {r.title}
          </span>
          <span className="flex flex-wrap items-center gap-x-1.5 text-xs leading-snug text-zinc-500">
            {meta.join(' · ')}
            {premium && r.price_inr != null && (
              <span className="rounded bg-violet-50 px-1 font-medium text-violet-600">{inr.format(r.price_inr)}</span>
            )}
            {r.sponsored && <span className="rounded bg-amber-50 px-1 font-medium text-amber-800">{s.sponsored}</span>}
          </span>
        </span>
        <ExternalLink size={13} className="shrink-0 text-zinc-300 group-hover/row:text-zinc-500" />
      </a>
    </li>
  );
}

function List({ items, s }: { items: Resource[]; s: Strings }) {
  return (
    <ul className="space-y-0.5">
      {items.map((r) => (
        <ResourceRow key={r.url} r={r} s={s} />
      ))}
    </ul>
  );
}

function Section({
  id,
  icon: Icon,
  tint,
  title,
  items,
  note,
  s,
}: {
  id: SectionId;
  icon: typeof Gift;
  tint: string;
  title: string;
  items: Resource[];
  note?: string;
  s: Strings;
}) {
  const [open, setOpen] = useSectionOpen(id);
  return (
    <details
      className="faq group border-t border-zinc-100 first:border-t-0"
      open={open}
      onToggle={(e) => {
        const now = (e.currentTarget as HTMLDetailsElement).open;
        if (now !== open) setOpen(now);
      }}
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-2 hover:bg-zinc-50">
        <Icon size={15} className={`shrink-0 ${tint}`} />
        <span className="flex-1 text-xs font-semibold uppercase tracking-wide text-zinc-500">{title}</span>
        <span className="text-xs tabular-nums text-zinc-400">{items.length}</span>
        <ChevronDown size={16} className="faq-chevron shrink-0 text-zinc-400 transition-transform" />
      </summary>
      <div className="pb-1.5">
        {note && (
          <p className="mx-2 mb-1.5 flex gap-1.5 text-xs text-zinc-500">
            <Info size={13} className="mt-0.5 shrink-0" />
            {note}
          </p>
        )}
        <List items={items} s={s} />
      </div>
    </details>
  );
}

/**
 * One compact card: official links (always visible), then Free resources and
 * Premium resources as collapsible groups. A group only appears when it has
 * items. Groups are expanded by default and remember the user's choice (see
 * useSectionOpen). Order inside each group follows the content file, so
 * editors control ranking.
 */
export default function Resources({ resources, s }: { resources: Resource[]; s: Strings }) {
  const official = resources.filter((r) => r.type === 'official');
  const free = resources.filter((r) => r.type !== 'official' && r.access === 'free');
  const premium = resources.filter((r) => r.access === 'premium');
  if (!resources.length) return null;

  return (
    <div className="mt-5 rounded-2xl border border-zinc-200 p-1.5">
      {official.length > 0 && (
        <div className={free.length || premium.length ? 'border-b border-zinc-100 pb-1.5' : ''}>
          <List items={official} s={s} />
        </div>
      )}
      <div className={official.length && (free.length || premium.length) ? 'pt-1' : ''}>
        {free.length > 0 && (
          <Section icon={Gift} tint="text-orange-600" id="free" title={s.freeResources} items={free} s={s} />
        )}
        {premium.length > 0 && (
          <Section
            icon={Crown}
            tint="text-violet-600"
            id="premium"
            title={s.premiumResources}
            items={premium}
            note={s.premiumNote}
            s={s}
          />
        )}
      </div>
    </div>
  );
}
