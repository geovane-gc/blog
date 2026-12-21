# Blog

Geovane Cazal's personal blog: a Next.js site that renders posts written in a Notion database. Live at
[geovanegc.vercel.app](https://geovanegc.vercel.app).

## About

Writing happens in Notion; this site only reads from it. Publish a page in Notion and the site updates by itself, with
no redeploy. It holds three kinds of entries (posts, short notes and recommendations with a category and star rating),
plus a contact form that emails the owner without exposing his address. It is built for a single author, and anyone can
reuse it by pointing it at their own Notion database.

## Status

**Complete.** Everything a Notion-backed personal blog needs is implemented and wired: listing, post pages, Notion block
rendering, media proxying, RSS, sitemap and the contact form. `npm run typecheck` passes. There are no automated tests,
and `npm run build` needs real Notion credentials, so the build was not run during this review. Last commit: 2026-11-03.

Implemented ✅
- Home page with the latest post and a sidebar listing every entry, grouped by type (`app/page.tsx`, `components/sidebar.tsx`, `components/post-nav.tsx`)
- Post pages by slug (`app/posts/[slug]/page.tsx`)
- Notion block rendering, code highlighting with sugar-high, zoomable images (`components/notion-blocks.tsx`)
- Charts and diagrams from Mermaid code blocks, math with KaTeX, and embeds for known sites (`lib/mermaid.ts`, `lib/embeds.ts`)
- Post types: Post, Note and Recommendation with category and 0–5 star rating (`lib/notion.ts`, `components/stars.tsx`)
- Fresh links for expiring Notion file uploads (`app/api/notion-file/[blockId]/route.ts`)
- Contact form through Resend with honeypot, minimum fill time, validation and per-IP rate limit (`app/contact/`, `app/api/contact/route.ts`)
- RSS feed, sitemap, robots and a 404 page (`app/rss/route.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/not-found.tsx`)
- Incremental regeneration: changes in Notion go live in about a minute

Known limitations 🚧
- The contact rate limit is in memory, so on serverless hosts it applies per instance
- No CAPTCHA; add one (for example Cloudflare Turnstile) if spam gets through
- No automated tests

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, the official Notion client (`@notionhq/client`),
sugar-high for code highlighting, and Resend's HTTP API for e-mail.

## Getting started

Prerequisites: Node.js and npm, a Notion account, and optionally a Resend account for the contact form.

### Environment variables

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
| --- | --- |
| `NOTION_TOKEN` | Notion internal integration token |
| `NOTION_DATABASE_ID` | The `Posts` database ID or its full URL |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the site (default `http://localhost:3000`) |
| `RESEND_API_KEY` | Resend API key for the contact form |
| `CONTACT_TO_EMAIL` | Where contact messages are delivered |
| `CONTACT_FROM_EMAIL` | Optional sender, once you have a verified domain |

### Notion setup

1. Create a full-page database in Notion called `Posts`, with these properties. The names must match exactly.

   | Property    | Type     | Required | Purpose                                             |
   | ----------- | -------- | -------- | --------------------------------------------------- |
   | `Name`      | Title    | yes      | Post title (any name works for the title column)    |
   | `Published` | Checkbox | yes      | Only ticked posts appear on the site                |
   | `Date`      | Date     | no       | Shown date and sort order, defaults to created time |
   | `Slug`      | Text     | no       | Custom URL, defaults to the title                   |
   | `Summary`   | Text     | no       | Used for SEO and RSS                                |
   | `Type`      | Select   | no       | `Post`, `Note` or `Recommendation`, defaults to Post |
   | `Category`  | Select   | no       | Recommendations only, for example Game or Movie     |
   | `Rating`    | Number   | no       | Recommendations only, 0 to 5 stars                  |

2. Create an internal integration at https://www.notion.so/profile/integrations and copy its token.
3. Open the database, then `...` > `Connections`, and add the integration.
4. Copy `.env.example` to `.env.local` and fill it in. `NOTION_DATABASE_ID` accepts the ID or the full database URL.

### Run

```sh
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run build && npm start   # production build
```

## Deploy

Deploy to Vercel, or any host that supports Next.js incremental regeneration, and set `NOTION_TOKEN`, `NOTION_DATABASE_ID`, `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY` and `CONTACT_TO_EMAIL`.

## Contact form

`/contact` sends messages through [Resend](https://resend.com), so your address never appears on the site. Replying to the email goes straight to the visitor.

1. Create a Resend account with the address that should receive messages, and create an API key.
2. Set `RESEND_API_KEY`, and set `CONTACT_TO_EMAIL` to that same address.

Until you verify a domain in Resend, it only delivers to your own account address. With a verified domain you can set `CONTACT_FROM_EMAIL`, for example `Blog <hello@yourdomain.com>`.

Spam protection is a hidden trap field, a minimum time to fill the form, input validation, and a limit of 3 messages per hour per IP. The limit is kept in memory, so on serverless hosts it applies per running instance. If spam gets through, add a CAPTCHA such as Cloudflare Turnstile.

## How updates work

Pages regenerate at most once every 60 seconds, on the next visit after that window. A change in Notion is live after about a minute, and the first visitor after that may still get the previous version.

Files uploaded to Notion have links that expire after an hour, so uploaded images and videos go through `/api/notion-file/[blockId]`, which asks Notion for a fresh link. Images are served with CDN caching, and videos redirect to the fresh link.

Changing a post's title changes its URL unless `Slug` is set. Set `Slug` on posts whose links you share.

## Charts, math and embeds

- **Charts and diagrams:** add a Notion code block with the language set to `Mermaid`. Notion previews it, and the site renders it to SVG on the server in the site's colors, so the page ships no chart JavaScript. Bar and line charts use `xychart`, pie charts `pie`, and flows `flowchart`. A diagram that does not parse shows as a code block. The block caption becomes the figure caption and the diagram's accessible label.

  ```
  xychart
    title "Monthly spending"
    x-axis [Sep, Oct, Nov, Dec]
    y-axis "BRL" 0 --> 9000
    bar [5200, 6100, 8039, 5365]
  ```

- **Math:** Notion equation blocks and inline equations are rendered with KaTeX.
- **Embeds:** an embed or video block plays inline for YouTube, Vimeo, Loom, Spotify, CodePen, Figma, Flourish, Datawrapper, Google Maps embeds and posts on X. Any other URL shows as a link.

## Customizing

Name, description and profile links are in `lib/site.ts`. The left column is in `components/sidebar.tsx`, the font is set in `app/layout.tsx`, and the accent color is `--color-accent` in `app/global.css`.

The home page always shows the latest published post, and the left column lists every post.

`NOTION_BASE_URL` and `RESEND_API_URL` optionally point at different API hosts, which is useful for testing against a mock.

## Project structure

```
app/          Routes: home, posts/[slug], contact, rss, sitemap, robots, API routes
components/   Sidebar, post view, Notion block renderer, X post embed, contact form
lib/          Notion client and queries (notion.ts), site config (site.ts), Mermaid rendering (mermaid.ts), embed URLs (embeds.ts)
```
