# Portfolio

Install the locked dependencies with `bun install --frozen-lockfile`. Run `npm run dev` for local development.

## GitHub activity

The heatmap shows the current snapshot year from the public contribution calendar for the GitHub profile in `src/data/portfolioData.ts`. Run `npm run refresh:github` with Node.js 24 or newer to update `public/github-contributions.json`. The script checks that GitHub returned every expected date and keeps the previous snapshot if the refresh fails. Build and publish the site again to show the new data.

## Book a call

Set `GOOGLE_CALENDAR_BOOKING_URL` in `src/data/portfolioData.ts` to the public link from your Google Calendar appointment schedule. The hero, footer, and command menu open that booking page.

With an empty booking URL, the form prepares an email draft addressed to the email in `src/data/portfolioData.ts`. Visitors can open a draft, copy the request into their webmail, or save the proposed time as a tentative calendar event. They send the request themselves and confirm the time by reply.

## Guestbook

The guestbook starts empty. Signed notes are saved in the visitor’s browser.
