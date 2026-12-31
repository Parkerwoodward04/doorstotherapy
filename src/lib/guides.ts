import { getCollection, type CollectionEntry } from 'astro:content';
import { reviewers, preview, unreviewedGuides, type SectionId } from '../site.config';

export type Guide = CollectionEntry<'guides'>;

/** Drafts show in `npm run dev`, in `npm run build:drafts`, and while preview mode is on (see site.config.ts). */
export const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === 'true' || preview.enabled;

/** True once a listed clinician has reviewed the guide. */
export function isReviewed(g: Guide): boolean {
  const r = g.data.review;
  return r.status === 'reviewed' && !!r.date && reviewers.some((x) => x.id === r.reviewerId);
}

/**
 * A guide can go live only if it is not a draft and, when medical, a listed clinician has reviewed it
 * or Parker has approved it to run with a "Not medically reviewed" label (unreviewedGuides in site.config.ts).
 */
export function isLive(g: Guide): boolean {
  if (g.data.draft) return false;
  return !g.data.medical || isReviewed(g) || unreviewedGuides.includes(g.id);
}

export async function getGuides(opts: { includeDrafts?: boolean } = {}): Promise<Guide[]> {
  const include = opts.includeDrafts ?? showDrafts;
  const all = await getCollection('guides', (g) => include || isLive(g));
  return all.sort((a, b) => b.data.updated.valueOf() - a.data.updated.valueOf());
}

export function guideUrl(g: Guide): string {
  return `/${g.data.section}/${g.id}/`;
}

export function guidesInSection(guides: Guide[], s: SectionId): Guide[] {
  return guides.filter((g) => g.data.section === s);
}

export function reviewerFor(g: Guide) {
  return reviewers.find((r) => r.id === g.data.review.reviewerId);
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

/**
 * FTC check: every "Serenity" in a guide's text must say "(my employer)" right after it.
 * Returns the offending snippets so the build can stop with a clear message.
 */
export function undisclosedSerenityMentions(body: string): string[] {
  const out: string[] = [];
  const re = /Serenity(?:\s+Mental\s+Health\s+Centers)?(?!\s*\(my employer\)|\s+Mental)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) out.push(body.slice(Math.max(0, m.index - 30), m.index + 50).replace(/\s+/g, ' '));
  return out;
}

export function mentionsSerenity(g: Guide): boolean {
  return !!g.data.serenityCta || /Serenity/.test(g.body ?? '');
}
