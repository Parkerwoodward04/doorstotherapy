/**
 * The find-care directory. Listings live in src/data/<metro>-clinics.json.
 * Rules (from the launch research doc):
 * - Every listing is checked against at least two sources before it is published.
 * - Serenity listings are labeled "Featured (the site owner's employer)".
 * - No reviews, ratings, testimonials, success rates or paid placement.
 */
import phoenixRaw from '../data/phoenix-clinics.json';
import { serenityLink } from '../site.config';

export type Services = {
  tms: boolean | null;
  spravato: boolean | null;
  ivKetamine: boolean | null;
  psychiatry: boolean | null;
  medicationManagement: boolean | null;
  telehealth: boolean | null;
};

export type Clinic = {
  id: string;
  organization: string;
  locationName: string;
  featured: boolean;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string | null;
  website: string;
  services: Services;
  tmsDevices: string[];
  tmsProtocols: string[];
  conditionsListed: string[];
  ages: string | null;
  insuranceNote: string | null;
  freeConsult: boolean | null;
  spravatoConfirmedBy: string | null;
  npi: string | null;
  verification: 'two-source' | 'single-source';
  sources: { title: string; url: string; what: string }[];
  lastVerified: string;
  notes?: string;
  /** Only two-source listings are published. */
  published: boolean;
};

export const metros = {
  phoenix: {
    name: 'Phoenix metro',
    long: 'the Phoenix, Arizona metro area',
    clinics: phoenixRaw as Clinic[],
  },
} as const;

export type MetroId = keyof typeof metros;

/** Featured listings first, then by city, then by name. No one pays to be listed or to rank higher. */
export function sortClinics(list: Clinic[]): Clinic[] {
  return [...list].sort(
    (a, b) =>
      Number(b.featured) - Number(a.featured) ||
      a.city.localeCompare(b.city) ||
      a.organization.localeCompare(b.organization) ||
      a.locationName.localeCompare(b.locationName),
  );
}

export function publishedClinics(metro: MetroId, filter: (c: Clinic) => boolean): Clinic[] {
  return sortClinics(metros[metro].clinics.filter((c) => c.published && filter(c)));
}

export function waitingClinics(metro: MetroId, filter: (c: Clinic) => boolean): number {
  return metros[metro].clinics.filter((c) => !c.published && filter(c)).length;
}

export function clinicWebsite(c: Clinic, campaign: string): string {
  return c.featured ? serenityLink(c.website, campaign) : c.website;
}

export function mapLink(c: Clinic): string {
  const q = `${c.address}, ${c.city}, ${c.state} ${c.zip}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export function telLink(phone: string): string {
  return `tel:+1${phone.replace(/\D/g, '')}`;
}

export function mentionsMedicare(c: Clinic): boolean {
  return /medicare/i.test(c.insuranceNote ?? '');
}

/**
 * Insurers the clinic itself names on its website (from insuranceNote), for the insurance filter.
 * Words after "except" or "does not accept" are dropped so a plan a clinic turns away never matches.
 */
export const insurers = [
  { id: 'aetna', label: 'Aetna', re: /aetna/i },
  { id: 'bcbs', label: 'Blue Cross Blue Shield', re: /blue cross|bcbs|anthem/i },
  { id: 'cigna', label: 'Cigna', re: /cigna/i },
  { id: 'humana', label: 'Humana', re: /humana/i },
  { id: 'medicare', label: 'Medicare', re: /medicare/i },
  { id: 'tricare', label: 'TRICARE', re: /tricare|triwest/i },
  { id: 'uhc', label: 'UnitedHealthcare', re: /unitedhealthcare|\buhc\b|optum/i },
] as const;

export function insurersNamed(c: Clinic): string[] {
  const note = (c.insuranceNote ?? '')
    .split(/;/)
    .map((part) => part.replace(/\b(except|does not accept|doesn't accept|does not cover|not accepted)\b.*$/i, ''))
    .join(';');
  return insurers.filter((i) => i.re.test(note)).map((i) => i.id);
}

/** Counts for the "at a glance" panel at the top of a directory page. */
export function glance(list: Clinic[]) {
  const cities = new Map<string, number>();
  for (const c of list) cities.set(c.city, (cities.get(c.city) ?? 0) + 1);
  return {
    locations: list.length,
    practices: new Set(list.map((c) => c.organization)).size,
    cities: [...cities.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    deepTms: list.filter(isDeepTms).length,
    medicare: list.filter((c) => insurersNamed(c).includes('medicare')).length,
    namesInsurers: list.filter((c) => insurersNamed(c).length > 0).length,
    lastCheck: latestCheck(list),
  };
}

export function isDeepTms(c: Clinic): boolean {
  return c.tmsDevices.some((d) => /deep|brainsway/i.test(d)) || c.tmsProtocols.some((p) => /deep/i.test(p));
}

export function latestCheck(list: Clinic[]): string {
  return list.map((c) => c.lastVerified).sort().at(-1) ?? '';
}

/** schema.org ItemList of MedicalClinic entries, for search engines. */
export function clinicListSchema(name: string, url: string, list: Clinic[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url,
    itemListElement: list.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'MedicalClinic',
        name: `${c.organization} (${c.locationName})`,
        url: c.website,
        ...(c.phone && { telephone: c.phone }),
        address: {
          '@type': 'PostalAddress',
          streetAddress: c.address,
          addressLocality: c.city,
          addressRegion: c.state,
          postalCode: c.zip,
          addressCountry: 'US',
        },
      },
    })),
  };
}

export function formatCheck(iso: string): string {
  return new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}
