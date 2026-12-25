/**
 * Build-time "last updated" date for a roadmap: the date of the last Git commit
 * that touched its content folder or exam-cycle file. Returns null outside a Git
 * checkout (e.g. a tarball build), and the page then hides the date rather than
 * showing a made-up one.
 */
import { execFileSync } from 'node:child_process';

export function lastUpdated(paths: string[]): string | null {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...paths], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null;
  } catch {
    return null;
  }
}
