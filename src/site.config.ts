/**
 * Site settings for doorstotherapy.com.
 * Most day-to-day changes (your name, the newsletter form, the reviewer) happen here.
 */

export const site = {
  name: 'Doors to Therapy',
  url: 'https://doorstotherapy.com',
  tagline: 'Plain-language guides for finding mental health care, written from the patient side of the phone.',
  description:
    'Plain-language guides for people looking for mental health care: what to do when meds stop working, TMS, ketamine, insurance and your first psychiatry appointment.',
  locale: 'en_US',
  // Optional: an address readers can write to. Leave empty to hide it.
  contactEmail: '',
};

/**
 * Preview mode, for the proof of concept on the workers.dev preview address.
 * While enabled: draft guides are shown with a "Draft, pending clinical review" banner,
 * every page is marked noindex, and robots.txt asks search engines to stay out.
 * Parker chose this on Dec 7, 2026. Set enabled to false before attaching doorstotherapy.com.
 */
export const preview = {
  // Turned off Dec 14, 2026 when Parker said yes to publishing the first three guides.
  enabled: false,
  note: 'Preview site. Not public yet: articles marked as drafts are waiting for clinical review.',
};

export const author = {
  name: 'Parker',
  // Parker's own words: he may use the title "Patient Care Team Lead".
  role: 'Patient Care Team Lead at Serenity Mental Health Centers',
  isClinician: false,
  url: '/about/',
  // Shown in the author box at the end of each guide. Keep it free of Serenity's name:
  // the disclosure appears wherever Serenity itself is mentioned.
  bio: "I lead a team that answers the phone for people trying to start psychiatric care. I write down the questions I hear most and answer them in plain words. I'm not a clinician, so each medical guide says whether one has reviewed it.",
  // A real photo of Parker only (never a stock face). Put the file in public/ and set e.g. '/parker.jpg'.
  // While empty, the author box shows his initial.
  photo: '',
};

/**
 * Serenity Mental Health Centers: the site owner's employer.
 * Every mention must carry the "my employer" disclosure (FTC Endorsement Guides).
 * No Serenity logo, trademarks or "official" / "endorsed by" claims anywhere.
 */
export const serenity = {
  name: 'Serenity Mental Health Centers',
  url: 'https://serenitymentalhealthcenters.com/',
  // Services Parker confirmed or Serenity's own site lists.
  // Serenity offers IV ketamine but NOT Spravato (Parker, Nov 29, 2026).
  // Never send Spravato readers to Serenity.
  services: ['psychiatry', 'medication management', 'TMS', 'IV ketamine', 'ADHD care'],
};

/**
 * Beehiiv signup forms for "Secrets of Therapy".
 * In Beehiiv: Grow > Subscribe forms > create a form > Get embed code.
 * Make one form per placement so Beehiiv shows where each subscriber came from,
 * then paste each form's full embed code between the backticks below.
 */
/**
 * Analytics. Rampify is cookie-free (sessionStorage only) and records page visits, their source,
 * clicks on links marked with data-conversion, and guides read to the end. Set rampifySiteId to '' to switch it off.
 * The privacy page describes it: update that page first if you change or add analytics.
 */
export const analytics = {
  rampifySiteId: '3df4a366-d7e3-43d0-9b7f-a9bef2624c42',
  // A guide counts as read ("guide_read" in Rampify) when someone reaches the end of its text and has had
  // the page on screen for at least this many seconds. Set to 0 to switch it off. See ReadTracker.astro.
  guideReadSeconds: 30,
};

export const newsletter = {
  name: 'Secrets of Therapy',
  // Turn the "New guides in your inbox" box on the homepage, guides list and end of guides on or off.
  // Off (Dec 14, 2026) until there's a signup form that submits directly on doorstotherapy.com.
  showSignupBoxes: false,
  pitch: 'One short email when a new guide goes up, plus honest notes on mental health and ambition. No spam, unsubscribe anytime.',
  // Your public Beehiiv page, e.g. https://secretsoftherapy.beehiiv.com/ (used as a fallback link).
  publicUrl: 'https://secretsoftherapy.beehiiv.com/',
  // Beehiiv subscribe form "New subscribe form", created Dec 15, 2026 (used in both places).
  embeds: {
    newsletterPage: `<script async src="https://subscribe-forms.beehiiv.com/v3/loader.js" data-beehiiv-form="42e8aa13-c5c0-42ae-8670-51f2b5b7fa8c"></script>`,
    articleEnd: `<script async src="https://subscribe-forms.beehiiv.com/v3/loader.js" data-beehiiv-form="42e8aa13-c5c0-42ae-8670-51f2b5b7fa8c"></script>`,
  },
};

/**
 * Clinical reviewers. Add one before any medical guide can go live.
 * Example: { id: 'jdoe', name: 'Jane Doe', credential: 'MD', bio: '...', affiliations: '...' }
 */
export const reviewers: Array<{
  id: string;
  name: string;
  credential: string;
  bio: string;
  affiliations: string;
}> = [];

/**
 * Medical guides that may go live without a clinical review, by file name.
 * Parker approved the insurance and first appointment guides on Dec 30, 2026, and the TMS questions, therapy vs.
 * psychiatry vs. TMS, Does TMS hurt, and antidepressants guides on Dec 31, 2026, because Parker has no clinical reviewer.
 * Parker approved the guide to what TMS helps with on Jan 1, 2027, with every cleared use linked to its FDA record.
 * Each one shows a "Not medically reviewed" label until a listed reviewer has signed it off.
 * Don't add a guide here without Parker's yes.
 */
export const unreviewedGuides = ['tms-questions-before-booking', 'does-insurance-cover-tms', 'first-psychiatrist-appointment', 'therapy-vs-psychiatry-vs-tms', 'does-tms-hurt', 'antidepressants-not-working', 'what-does-tms-help-with'];

/** Guide sections, following the site map in the launch research doc. */
export const sections = {
  'getting-care': {
    title: 'Getting care',
    door: 'I need a psychiatrist',
    blurb: 'Your first appointment, what happens when you call a clinic, wait times and what to bring.',
    // Search results description for the section page (140 to 160 characters). Falls back to the blurb.
    description: 'Plain-language guides to getting mental health care: what happens when you call a clinic, getting a psychiatry appointment and what to bring to the first one.',
  },
  'when-meds-dont-work': {
    title: "When meds don't work",
    door: "My meds aren't working",
    blurb: 'What to do when antidepressants stop helping, and the next steps people ask about.',
  },
  tms: {
    title: 'TMS',
    door: "I'm curious about TMS",
    blurb: 'What TMS is, what it feels like, how long it takes and what it costs.',
    description: 'Plain-language TMS guides for people in Arizona: the questions to ask a TMS clinic before you book, and how to fit sessions around work and family.',
  },
  ketamine: {
    title: 'Ketamine',
    door: 'I want to understand ketamine',
    blurb: 'IV ketamine for depression: what it is, what it is not, and the questions to ask.',
  },
  insurance: {
    title: 'Insurance',
    door: 'I have insurance questions',
    blurb: 'What your plan covers, prior authorization and what to do after a denial.',
    description: 'Plain-language insurance guides for TMS and mental health care: prior authorization, appealing a denial and what to check before your deductible resets.',
  },
  compare: {
    title: 'Compare options',
    door: 'I want to compare options',
    blurb: 'Side-by-side guides to treatments and ways of getting care.',
  },
} as const;

export type SectionId = keyof typeof sections;
export const sectionIds = Object.keys(sections) as SectionId[];

/** Every link to Serenity carries these tags so clicks from this site can be counted. */
export function serenityLink(url: string, campaign: string): string {
  const u = new URL(url);
  u.searchParams.set('utm_source', 'doorstotherapy');
  u.searchParams.set('utm_medium', 'referral');
  u.searchParams.set('utm_campaign', campaign);
  return u.href;
}

export const crisis = {
  line: 'If you are in crisis or thinking about suicide, call or text 988, or chat at 988lifeline.org. In an emergency, call 911.',
};
