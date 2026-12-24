import { useState } from 'react';
import {
  CalendarDays,
  Users,
  GraduationCap,
  ArrowRight,
  CircleCheckBig,
  CircleX,
  CircleQuestionMark,
  type LucideIcon,
} from 'lucide-react';
import { checkCycle, type PostVerdict } from '../lib/eligibility.ts';
import type { Category, ExamCycle, Locale, Qualification } from '../lib/schema.ts';
import { t } from '../lib/i18n.ts';

const CATEGORIES: Category[] = ['GEN', 'EWS', 'OBC', 'SC', 'ST', 'PwBD'];
const QUALS: Qualification[] = ['10th', '12th', 'graduate_any', 'postgraduate_any'];

const field =
  'mt-1.5 block h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-[15px] text-zinc-900 outline-none transition focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/5';

function Label({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700">
      <Icon size={15} className="text-zinc-400" />
      {children}
    </span>
  );
}

export default function EligibilityChecker({
  cycle,
  locale,
  postTitles = {},
}: {
  cycle: ExamCycle;
  locale: Locale;
  /** Localised post titles keyed by node id; falls back to the English name in the cycle file. */
  postTitles?: Record<string, string>;
}) {
  const s = t(locale);
  const [dob, setDob] = useState('');
  const [category, setCategory] = useState<Category>('GEN');
  const [qualification, setQualification] = useState<Qualification>('graduate_any');
  const [results, setResults] = useState<PostVerdict[] | null>(null);

  const explain = (v: PostVerdict): string => {
    if (!v.qualificationOk) return s.qualMissing;
    switch (v.age.status) {
      case 'ok':
        return s.ageOk(v.age.agesOutAfter);
      case 'too-young':
        return s.tooYoung(v.age.ageOnRefDate, v.age.minimum);
      case 'too-old':
        return s.tooOld(v.age.ageOnRefDate, v.age.upperLimit);
      case 'unknown':
        return v.age.reason === 'no-age-rule' ? s.noAgeRule : s.noRefDate;
    }
  };

  const verdict = (v: PostVerdict) =>
    v.eligible === true
      ? { icon: CircleCheckBig, label: s.eligible, tone: 'text-emerald-600 bg-emerald-50' }
      : v.eligible === false
        ? { icon: CircleX, label: s.notEligible, tone: 'text-red-600 bg-red-50' }
        : { icon: CircleQuestionMark, label: s.undecided, tone: 'text-amber-600 bg-amber-50' };

  // Rendered inside <Sheet>, which supplies the title, icon and privacy note.
  return (
    <div>
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (dob) setResults(checkCycle(cycle, { dob, category, qualification }));
        }}
      >
        <label className="block">
          <Label icon={CalendarDays}>{s.dob}</Label>
          <input type="date" required value={dob} onChange={(e) => setDob(e.target.value)} className={field} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <Label icon={Users}>{s.category}</Label>
            <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className={field}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <Label icon={GraduationCap}>{s.qualification}</Label>
            <select
              value={qualification}
              onChange={(e) => setQualification(e.target.value as Qualification)}
              className={field}
            >
              {QUALS.map((q) => (
                <option key={q} value={q}>
                  {s.qual[q]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 font-medium text-white transition hover:bg-zinc-700 active:scale-[0.98]"
        >
          {s.check}
          <ArrowRight size={18} />
        </button>
      </form>
      <p className="mt-3 text-xs text-zinc-400">{s.combinedRelaxNote}</p>

      {results && (
        <ul className="mt-5 space-y-2" aria-live="polite">
          {results.map((v) => {
            const { icon: Icon, label, tone } = verdict(v);
            return (
              <li key={v.node} className="anim-fade flex items-start gap-3 rounded-2xl border border-zinc-100 bg-zinc-50 p-3.5">
                <span className={`grid size-9 shrink-0 place-items-center rounded-full ${tone}`} title={label}>
                  <Icon size={18} />
                </span>
                <div className="min-w-0">
                  <div className="font-semibold text-zinc-900">{postTitles[v.node] ?? v.name}</div>
                  <div className="text-xs font-medium text-zinc-500">{label}</div>
                  <div className="mt-1 text-xs text-zinc-500">{explain(v)}</div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
