# Doors to Therapy

The code for doorstotherapy.com: plain-language guides for people looking for mental health care.
It's a static site built with [Astro](https://astro.build) and hosted free on Cloudflare Pages.

---

## Going live: the short version

Cloudflare renames menus now and then, so a label may read slightly differently. You do four things once. After that, new guides go live by themselves when they're merged.

1. Make a free Cloudflare account.
2. Buy the domain.
3. Connect GitHub, so the code has a home.
4. Point Cloudflare Pages at the code and attach the domain.

### 1. Make a free Cloudflare account

Sign up at cloudflare.com with the email you want to own the site. The free plan is all this site needs.
Turn on two-step sign-in in your profile right away, since this account will control your domain.

### 2. Buy the domain

The easiest place is Cloudflare itself: in the dashboard, open **Domain Registration > Register Domains** and search for `doorstotherapy.com`.
Cloudflare sells domains at cost, with no markup, and the DNS is set up for you. Check the yearly price at checkout.

If you'd rather buy it somewhere else (Namecheap, for example), that works too: add the domain to Cloudflare afterwards
(**Add a domain**, free plan) and change the nameservers at the registrar to the two Cloudflare gives you.

### 3. Connect GitHub

GitHub stores the site's code, and Cloudflare rebuilds the site every time it changes.

1. Make a free account at github.com if you don't have one.
2. Connect GitHub to Claude, so I can create the repository and push the code for you.
3. The repository can be private. Cloudflare can still read it.

### 4. Deploy on Cloudflare Pages

1. In the Cloudflare dashboard, open **Workers & Pages > Create > Pages > Connect to Git**.
2. Allow Cloudflare to see your GitHub account, then pick the `doors-to-therapy` repository.
3. Use these build settings:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `22`
4. Click **Save and Deploy**. The first build takes a minute or two, and you get a free `*.pages.dev` address to check it.
5. Open the project's **Custom domains** tab, add `doorstotherapy.com` (and `www.doorstotherapy.com`), and follow the prompts.

From then on, every change merged into the main branch goes live automatically. Other branches get their own preview links.

### After launch

- **Google Search Console:** add `doorstotherapy.com` as a Domain property. Cloudflare can add the verification record for you.
  Then submit `https://doorstotherapy.com/sitemap.xml` under **Sitemaps**.
- **Bing Webmaster Tools:** import the site from Search Console in one click.
- **Analytics (optional):** Cloudflare Web Analytics is free and cookie-free. If you add any analytics, update the privacy page first.
  Never add Meta, TikTok or other ad-tracking pixels to a health site.

---

## Preview mode (on now)

`preview.enabled` in `src/site.config.ts` is `true` for the proof of concept. While it's on, draft guides show with a
"Draft, pending clinical review" banner, every page is noindex, robots.txt blocks crawlers, and a ribbon says it's a preview.
**Turn it off before attaching doorstotherapy.com.**

## The Find Care directory

Listings live in `src/data/phoenix-clinics.json` (pages in `src/pages/find-care/`). A listing appears only when
`published` is `true`, which means it was checked against two sources. Serenity listings have `featured: true` and are
labeled "Featured: the site owner's employer". The method is on `/find-care/how-it-works/`.

## Before the first guide goes live

- [ ] Tell Serenity about the site and get its social media and outside-activity policy in writing.
- [ ] Set `preview.enabled` to `false` in `src/site.config.ts`.
- [ ] Line up a clinical reviewer and add them to `reviewers` in `src/site.config.ts`.
- [ ] Paste your Beehiiv form codes into `newsletter.embeds` in `src/site.config.ts` (one form per placement).
- [ ] Add your Beehiiv public page link to `newsletter.publicUrl`.
- [ ] Read the privacy policy and disclosure pages and change anything that isn't true for you.
- [ ] Optional: add your full name and a contact email in `src/site.config.ts`.
- [ ] Optional: add a social sharing image and an `og:image` tag in `src/layouts/BaseLayout.astro`.

---

## How the site is organized

| Where | What it is |
| --- | --- |
| `src/site.config.ts` | Site name, your name and title, Serenity details, newsletter forms, reviewers, sections |
| `src/content/guides/*.md` | One file per guide |
| `src/pages/` | Home, guides index, section hubs, About, Newsletter, Disclosure, Medical disclaimer, Editorial policy, Medical review, Privacy, 404, sitemap and robots.txt |
| `src/components/` | Crisis box, employer note, Serenity call to action, Beehiiv form, cards |
| `src/styles/global.css` | All the styling: colors, fonts, layout |
| `public/_headers` | Security and caching headers for Cloudflare Pages |

URLs follow the site map in the launch research doc: `/when-meds-dont-work/antidepressants-not-working/`, `/tms/`, `/insurance/` and so on.
A section page like `/tms/` only appears once it has at least one live guide, so there are no empty pages.

## Writing and publishing a guide

Each guide is a Markdown file in `src/content/guides/`. The top of the file holds its settings:

```yaml
title: "Does TMS hurt? What it feels like, session by session"
description: "140 to 160 characters for Google's search results."
section: tms            # getting-care, when-meds-dont-work, tms, ketamine, insurance or compare
targetKeyword: does tms hurt
updated: 2026-12-10
draft: true             # stays off the live site until you set it to false
medical: true           # medical guides also need a finished clinical review, or Parker's OK in unreviewedGuides
review:
  status: reviewed
  reviewerId: jdoe      # must match a reviewer in site.config.ts
  date: 2026-12-09
serenityCta: TMS        # optional; shows the Serenity box with "my employer"
shortAnswer:            # 2 to 4 bullets in "The short answer" box at the top (clinician reviews these too)
  - "For most people TMS feels uncomfortable more than painful."
faq:                    # optional follow-up questions, shown as plain text near the end
  - q: "Can I drive myself home after TMS?"
    a: "Usually, yes..."
related:                # optional: 2 guide file names (without .md) for the "Read next" block
  - what-does-tms-help-with
sources:
  - title: "Source name"
    url: "https://..."
    verified: true
```

Every guide also gets a "Read next" block and an author box automatically. The author box shows `author.photo` from `site.config.ts` once you add a real photo of yourself to `public/` (it shows your initial until then).

A guide goes live only when **both** are true: `draft: false`, and (for medical guides) `review.status: reviewed` with a listed reviewer and a date.
The one exception is a guide Parker has approved in `unreviewedGuides` in `src/site.config.ts`. It shows a "Not medically reviewed" label.
The "Medically reviewed by" line, the noindex tag and the sitemap all follow these settings automatically.

### Guardrails built into the build

The build stops with a clear message if:

- a guide mentions Serenity without "(my employer)" right after it, so every mention carries the FTC disclosure;
- `serenityCta` is set to Spravato, because Serenity doesn't offer it;
- `serenityCta` names a service that isn't in `serenity.services` in the config.

Every page gets the 988 crisis box, the medical disclaimer and a Disclosure link in its footer. The employer disclosure itself shows only where Serenity is mentioned (in the short note near the top of guides that mention it, and on the directory pages), not on the home page.

### SEO check on pull requests

Every pull request gets an "SEO check" (`.github/workflows/seo-check.yml`). It turns red when the pull request adds:

- a title over 60 characters, not counting the site name;
- a description shorter than 140 or longer than 160 characters;
- a missing title or description, or one that another page already uses;
- a broken link;
- a page that's missing from the sitemap, or a sitemap entry that leads nowhere.

Problems already on the live site don't turn it red. The length limits are our own targets, not Google rules, so a red check
over a length doesn't stop you from merging. Drafts aren't on the site yet, so a guide is checked when it's set to `draft: false`.
To list every problem on the site, run `npm run build` and then `npm run check:seo`.

### Writing rules (from the research doc's compliance checklist)

- Say "FDA-cleared" for TMS devices and name the device.
- Leave Spravato off the site: no guides, listings or filters for it (Parker, Dec 7, 2026). The build stops if a guide mentions it.
- Call IV ketamine for depression off-label.
- Never write cure, guaranteed, painless, no side effects or works for everyone, and never quote a success rate without a source.
- Never use anything from real patient calls. Patient stories only with written consent.
- A person fact-checks every AI-assisted draft before it goes to the reviewer.

---

## Working on the site yourself

You need Node.js 22. Then, in this folder:

```bash
npm install            # once
npm run dev            # live preview at http://localhost:4321, drafts included
npm run build          # the live site, drafts left out, into dist/
npm run build:drafts   # a review build with drafts, marked noindex
npm run check:seo      # list SEO problems in the last build
npm run preview        # look at the last build locally
```

## The sample guide

`antidepressants-not-working.md` is a **sample draft**. It shows the guide layout and is marked for clinical review.
It is not final medical content and won't appear on the live site until a clinician has reviewed it and its sources are checked.

## Stock photos

All photos are listed in `src/data/images.ts` with the photographer and the Unsplash page that shows the license
(Unsplash License: free for commercial use, no credit required). Only use photos marked "Free to use under the
Unsplash License", never Unsplash+, and avoid photos of real people in clinical settings or in distress.

- Give a guide a photo with `image: <key>` in its front matter. It shows at the top of the guide, on its card and as
  the share image.
- Photos load from Unsplash's image CDN, resized for each slot (`src/components/Photo.astro`), lazy-loaded below the
  fold, with `referrerpolicy="no-referrer"`.
