import { rename, rm, writeFile } from 'node:fs/promises';
import { PROFILE_INFO } from '../src/data/portfolioData.ts';

const dayMs = 24 * 60 * 60 * 1000;

function readAttribute(tag, name) {
  return tag.match(new RegExp('(?:^|\\s)' + name + '="([^"]+)"'))?.[1];
}

function readDays(html, from, to) {
  const countsById = new Map();
  for (const [, tag, label] of html.matchAll(/(<tool-tip\b[^>]*>)\s*([^<]+)\s*<\/tool-tip>/g)) {
    const id = readAttribute(tag, 'for');
    const count = label.trim().match(/^(No|[\d,]+) contributions? on /)?.[1];
    if (id && count) countsById.set(id, count === 'No' ? 0 : Number(count.replaceAll(',', '')));
  }

  const daysByDate = new Map();
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = readAttribute(tag, 'data-date');
    if (!date || date < from || date > to) continue;

    const level = readAttribute(tag, 'data-level');
    const count = countsById.get(readAttribute(tag, 'id'));
    if (!/^[0-4]$/.test(level ?? '') || count === undefined || daysByDate.has(date)) {
      throw new Error('GitHub returned an unexpected calendar cell for ' + date);
    }
    daysByDate.set(date, { date, count, level: Number(level) });
  }

  const days = [...daysByDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  const expectedDays = (Date.parse(to) - Date.parse(from)) / dayMs + 1;
  if (days.length !== expectedDays) {
    throw new Error('GitHub calendar for ' + from + ' through ' + to + ' is incomplete.');
  }
  return days;
}

async function fetchYear(login, year, asOf) {
  const from = year + '-01-01';
  const yearEnd = year + '-12-31';
  const to = asOf < yearEnd ? asOf : yearEnd;
  const url = new URL('/users/' + login + '/contributions', 'https://github.com');
  url.search = new URLSearchParams({ from, to: yearEnd });

  const response = await fetch(url, {
    headers: { 'Accept-Language': 'en-US' },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error('GitHub returned HTTP ' + response.status + ' for ' + year);
  return [year, readDays(await response.text(), from, to)];
}

const profile = new URL(PROFILE_INFO.socials.github);
const [login, ...remainingPath] = profile.pathname.split('/').filter(Boolean);
if (profile.origin !== 'https://github.com' || !/^[a-z\d][a-z\d-]{0,38}$/i.test(login ?? '') || remainingPath.length) {
  throw new Error('Set a GitHub profile URL in src/data/portfolioData.ts.');
}

const asOf = new Date().toISOString().slice(0, 10);
const currentYear = Number(asOf.slice(0, 4));
const years = Object.fromEntries(await Promise.all(
  [currentYear, currentYear - 1, currentYear - 2].map((year) => fetchYear(login, year, asOf)),
));

const destination = new URL('../public/github-contributions.json', import.meta.url);
const temporary = new URL('../public/.github-contributions-' + process.pid + '.tmp', import.meta.url);
try {
  await writeFile(temporary, JSON.stringify({ login, asOf, years }) + '\n');
  await rename(temporary, destination);
} finally {
  await rm(temporary, { force: true });
}

for (const [year, days] of Object.entries(years)) {
  const total = days.reduce((sum, day) => sum + day.count, 0);
  console.log(year + ': ' + total + ' contributions across ' + days.length + ' days');
}
