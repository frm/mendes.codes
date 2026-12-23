# mendes.codes

Fernando Mendes's site: writing, talks and about, with black ink drifting through water behind it.

Next.js and [Payload](https://payloadcms.com) in one app, Postgres for the content, Netlify for hosting.

## Run it

You need Node 22 and a Postgres database.

```sh
cp .env.example .env   # fill in DATABASE_URL and PAYLOAD_SECRET
npm install
npm run migrate        # creates the tables
npm run seed           # adds the posts, talks and pages (only into an empty database)
npm run dev
```

The site is at http://localhost:3000 and the CMS at http://localhost:3000/admin. The first visit to the CMS asks you to
create the login.

## Put it online

1. Create a Postgres database. Neon's free plan is enough.
2. Point your local `.env` at it, run `npm run migrate` and `npm run seed`, then `npm run dev` and create your login at
   `/admin`. **Do this before the first deploy.** Until a login exists, whoever opens `/admin` first can create it.
3. On Netlify, set `DATABASE_URL` and `PAYLOAD_SECRET` for builds and functions. Once the domain points here, set
   `SITE_URL` to `https://mendes.codes`.
4. Deploy. The build runs new migrations and then builds the pages.

Pictures uploaded in the CMS go to Netlify Blobs, with no setup. Locally they go to `media/`.

Every page is built ahead of time, and rebuilt when something is published in the CMS. Visitors never touch the database.

## Where things are

| Path                                           | What                                                                                             |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `src/collections`, `src/globals`, `src/blocks` | What the CMS can edit                                                                            |
| `src/components/PostBody.tsx`                  | Turns a post into a page. `designs` lists the post designs                                       |
| `src/toys`                                     | The things readers can play with. `toys.json` holds their markup, the scripts bring them to life |
| `src/ink/ink.js`                               | The ink                                                                                          |
| `src/styles`                                   | Styles, with the accents and the code colours that go with them at the top of `base.css`         |
| `src/seed`                                     | The first content, used once                                                                     |

### Add a toy

1. Add its markup and a label to `src/toys/toys.json`.
2. Write `src/toys/<script>.js` with a `mount(post, signal)` function. `signal` fires when the reader leaves, so stop
   timers and listeners then. List the script in `src/components/Play.tsx`.
3. Import its styles in `src/app/(site)/writing/[slug]/page.tsx`.

It then shows up under Toy in the CMS editor.

### Change what the CMS stores

After changing a collection or a global, run `npm run types` and `npm run migrate:create`, and commit both. New kinds of
blocks inside a post's text need only `npm run types`.
