/**
 * Client-side eligibility checker. Runs entirely in the browser: date of birth
 * and category never leave the device. All rules come from exam-cycle YAML;
 * nothing here encodes exam-specific policy.
 */
import type { Category, ExamCycle, Qualification } from './schema.ts';

export interface Applicant {
  dob: string; // YYYY-MM-DD
  category: Category;
  qualification: Qualification;
}

export type AgeVerdict =
  | { status: 'ok'; ageOnRefDate: number; upperLimit: number; agesOutAfter: string }
  | { status: 'too-young'; ageOnRefDate: number; minimum: number }
  | { status: 'too-old'; ageOnRefDate: number; upperLimit: number }
  | { status: 'unknown'; reason: 'no-ref-date' | 'no-age-rule' };

export interface PostVerdict {
  node: string;
  name: string;
  qualificationOk: boolean;
  age: AgeVerdict;
  eligible: boolean | null; // null = cannot decide from the data we have
}

const QUAL_RANK: Record<Qualification, number> = { '10th': 0, '12th': 1, graduate_any: 2, postgraduate_any: 3 };

/** Whole years completed on `onDate` by someone born on `dob`. Both are YYYY-MM-DD. */
export function ageOn(dob: string, onDate: string): number {
  const [by, bm, bd] = dob.split('-').map(Number);
  const [ry, rm, rd] = onDate.split('-').map(Number);
  let age = ry - by;
  if (rm < bm || (rm === bm && rd < bd)) age -= 1;
  return age;
}

/** The last date on which someone born on `dob` is still `limit` years old (the day before they turn limit+1). */
function lastDayAtOrUnder(dob: string, limit: number): string {
  const [y, m, d] = dob.split('-').map(Number);
  const next = new Date(Date.UTC(y + limit + 1, m - 1, d));
  next.setUTCDate(next.getUTCDate() - 1);
  return next.toISOString().slice(0, 10);
}

export function meetsQualification(have: Qualification, required: Qualification[]): boolean {
  return required.some((r) => QUAL_RANK[have] >= QUAL_RANK[r]);
}

export function checkCycle(cycle: ExamCycle, a: Applicant): PostVerdict[] {
  const qualificationOk = meetsQualification(a.qualification, cycle.qualification);
  return cycle.posts.map((post) => {
    let age: AgeVerdict;
    if (!cycle.age_ref_date) age = { status: 'unknown', reason: 'no-ref-date' };
    else if (!post.age) age = { status: 'unknown', reason: 'no-age-rule' };
    else {
      const ageNow = ageOn(a.dob, cycle.age_ref_date);
      const upper = post.age.max + (post.age.relax[a.category] ?? 0);
      if (ageNow < post.age.min) age = { status: 'too-young', ageOnRefDate: ageNow, minimum: post.age.min };
      else if (ageNow > upper) age = { status: 'too-old', ageOnRefDate: ageNow, upperLimit: upper };
      else age = { status: 'ok', ageOnRefDate: ageNow, upperLimit: upper, agesOutAfter: lastDayAtOrUnder(a.dob, upper) };
    }
    const eligible = !qualificationOk ? false : age.status === 'unknown' ? null : age.status === 'ok';
    return { node: post.node, name: post.name, qualificationOk, age, eligible };
  });
}
