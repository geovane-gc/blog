# Blog

A minimal personal blog whose posts live in Notion. Publish in Notion and the site updates by itself, with no redeploy.

## Notion setup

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

## Run

```sh
npm install
npm run dev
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

## Customizing

Name, description and profile links are in `lib/site.ts`. The left column is in `components/sidebar.tsx`, the font is set in `app/layout.tsx`, and the accent color is `--color-accent` in `app/global.css`.

The home page always shows the latest published post, and the left column lists every post.

`NOTION_BASE_URL` and `RESEND_API_URL` optionally point at different API hosts, which is useful for testing against a mock.
