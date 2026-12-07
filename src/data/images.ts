// Stock photos used on the site, with where each came from.
// Every photo is from Unsplash under the Unsplash License (free for commercial use,
// no permission or credit required): https://unsplash.com/license
// Only use photos marked "Free to use under the Unsplash License", never Unsplash+.
// Avoid photos of real people in clinical settings or visible distress.
// Photos are served from Unsplash's image CDN, resized and compressed per request,
// with referrerpolicy="no-referrer" so Unsplash isn't told which page a reader is on.

export interface StockImage {
  /** The photo's file id on images.unsplash.com. */
  file: string;
  /** Alt text: describes the photo, with the page's topic where it fits naturally. */
  alt: string;
  photographer: string;
  /** The photo's page on Unsplash (proof of license). */
  source: string;
  /** Crop focus, passed to Unsplash: center, top, bottom, left, right, faces, entropy. */
  focus?: string;
}

export const images = {
  door: {
    file: 'photo-1519984280670-1833119da5d1',
    alt: 'Four closed doors in red and yellow, side by side, like choosing which kind of mental health care to try first',
    photographer: 'Marco Bianchetti',
    source: 'https://unsplash.com/photos/photo-of-four-closed-doors-0JV2z7Ko2m4',
  },
  phoenix: {
    file: 'photo-1648830258433-c365efb9a469',
    alt: 'View over Phoenix, Arizona from the top of Camelback Mountain',
    photographer: 'Walter Martin',
    source: 'https://unsplash.com/photos/a-view-of-a-city-from-the-top-of-a-mountain-GeO-AHvC7Hc',
  },
  paperwork: {
    file: 'photo-1758523418784-efd368723c42',
    alt: 'Man reading paperwork at his kitchen table with coffee, checking what his insurance covers',
    photographer: 'Vitaly Gariev',
    source: 'https://unsplash.com/photos/man-reading-document-at-kitchen-table-with-coffee-4XBvbznJFno',
  },
  notebook: {
    file: 'photo-1774354669545-6265156237d4',
    alt: 'Person writing questions in a notebook with a cup of coffee before a first psychiatrist appointment',
    photographer: 'Alehandra',
    source: 'https://unsplash.com/photos/a-person-writing-in-a-notebook-with-coffee-QK4Ov_0APVU',
  },
  conversation: {
    file: 'photo-1758273240360-76b908e7582a',
    alt: 'Two women talking in a bright office, like a first conversation about therapy, psychiatry or TMS',
    photographer: 'Vitaly Gariev',
    source: 'https://unsplash.com/photos/two-women-talking-in-a-modern-office-setting-QxkvMblcaJ0',
    focus: 'faces',
  },
  path: {
    file: 'photo-1762183994063-b164870fb023',
    alt: 'Person walking along a sunlit path, looking for the next step when antidepressants are not working',
    photographer: 'Tony Chen',
    source: 'https://unsplash.com/photos/person-walking-on-a-path-bathed-in-sunlight-EZpq5L8vNl8',
  },
  armchair: {
    file: 'photo-1501045661006-fcebe0257c3f',
    alt: 'Comfortable armchair beside a plant in a calm room. TMS is done seated and awake',
    photographer: 'Mitch Moondae',
    source: 'https://unsplash.com/photos/brown-fabric-padded-armchair-beside-green-snake-plant-inside-room-zXFtsdi9dIc',
  },
  sunlitRoom: {
    file: 'photo-1786962036444-5d6023c876a2',
    alt: 'Sunlit room with wooden chairs and a large plant, a calm place to learn what TMS can help with',
    photographer: 'Chris Weiher',
    source: 'https://unsplash.com/photos/sunlit-room-with-chairs-and-plant-9d5JXX4Pl3I',
  },
} satisfies Record<string, StockImage>;

export type ImageKey = keyof typeof images;
export const imageKeys = Object.keys(images) as [ImageKey, ...ImageKey[]];

/** A resized, compressed copy of the photo from Unsplash's image CDN. */
export function imageUrl(key: ImageKey, width: number, height: number): string {
  const img: StockImage = images[key];
  const crop = img.focus ? `&crop=${img.focus}` : '';
  return `https://images.unsplash.com/${img.file}?auto=format&fit=crop${crop}&w=${width}&h=${height}&q=70`;
}
