# The Margin

A personal blogging platform built with Next.js, TypeScript, Tailwind CSS, PostgreSQL, Prisma, TipTap, and Lucide. It includes an editorial website, search and filters, RSS, anonymous comments with moderation, and a single-admin studio.

## Deploy on Vercel

This project does not need a locally running website or database for deployment.

1. Push this repository to GitHub.
2. Create a hosted PostgreSQL database. Get its **direct** connection string for migrations and, if available, its **pooled** connection string for Vercel Functions. Prisma Postgres, Neon, and Supabase provide hosted options. Use a separate database for Preview deployments if you enable them.
3. In GitHub, add the direct connection string as the repository Actions secret `DATABASE_URL`. Run **Actions → Apply database migrations → Run workflow**. Select `seed` only if you want the three sample articles and comments on the deployed site. This workflow applies the committed migration without starting a local database.
4. On Vercel's **Add New → Project** screen, select this repository as a Next.js project. Before clicking **Deploy**, enter the Production environment variables below. `package.json` pins Node.js 22 and `npm run build` generates Prisma Client before building.
5. Set these variables for **Production** on the import screen (or in **Project Settings → Environment Variables** before a redeployment):

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | Hosted PostgreSQL **direct** URL. Required by Prisma's schema and CLI. |
   | `DATABASE_URL_POOLED` | Hosted PostgreSQL **pooled** URL. Recommended for serverless application traffic. |
   | `ADMIN_EMAIL` | Your real administrator email. |
   | `ADMIN_PASSWORD` | A long, unique password. |
   | `SESSION_SECRET` | A random secret of at least 32 characters. |
   | `NEXT_PUBLIC_SITE_URL` | Your full production URL, such as `https://your-site.vercel.app`. |
   | `NEXT_PUBLIC_AUTHOR_NAME` | Your display name. |
   | `NEXT_PUBLIC_AUTHOR_BIO` | Short introduction. |
   | `NEXT_PUBLIC_AUTHOR_EMAIL` | Public contact email. |
   | `NEXT_PUBLIC_AUTHOR_IMAGE_URL` | Public image path, default `/portrait.svg`. |
   | `NEXT_PUBLIC_GITHUB_URL` | Optional public profile URL. |
   | `NEXT_PUBLIC_LINKEDIN_URL` | Optional public profile URL. |

6. Click **Deploy**. Visit `/admin/login` at your Vercel URL and sign in with the credentials you set in Vercel. If you connect a custom domain later, update `NEXT_PUBLIC_SITE_URL` and redeploy.

If a Vercel database integration creates `DATABASE_URL` and `DATABASE_URL_POOLED` automatically, verify that both refer to the intended Production database and keep the integration-managed values.

Keep `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, and both database URLs out of `NEXT_PUBLIC_` variables. `.env.example` lists the keys without real secrets. The generated local `.env.local` is ignored by Git and is **not** used by Vercel. Enter your own production credentials in Vercel.

Vercel Preview deployments should use a separate hosted database and their own environment variables. Do not point Preview at the production database. Run migrations against the intended database before the matching deployment. See the [Prisma ORM v6 Vercel guide](https://www.prisma.io/docs/orm/v6/prisma-client/deployment/serverless/deploy-to-vercel) and [Vercel environment variable documentation](https://vercel.com/docs/environment-variables).

## Admin and publishing

There is no public registration or visitor login. One administrator is configured by `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The password is hashed in server memory with bcrypt before comparison. The session uses a signed, HTTP-only, same-site cookie with the `Secure` flag in production. Changes to Vercel variables require a redeployment.

The studio supports drafts, automatic draft saving, publishing, featured articles, categories, tags, SEO fields, cover uploads, and TipTap editing. Visitors can comment with only a name and comment; comments appear after approval. Verified author replies are labeled.

Cover images are compressed in the browser and stored in PostgreSQL so uploads do not rely on a server filesystem. The upload limit is 2.5 MB before compression. For a high-volume blog, object storage is a better long-term home for images. Vercel Functions have a [default 4.5 MB request-body limit](https://vercel.com/docs/functions/limitations).

## Checks

`npm run lint`, `npm run typecheck`, and `npm run build` validate the source. The `prisma/migrations` directory contains the database migration. `npm run db:seed` is idempotent and optional.
