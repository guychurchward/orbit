import fetch from 'node-fetch';
import { companies } from '../config/companies.js';
import { staticJobs } from '../data/staticJobs.js';

const BATCH_SIZE = parseInt(process.env.JOB_FETCH_BATCH_SIZE || '10');
const BATCH_DELAY = parseInt(process.env.JOB_FETCH_BATCH_DELAY_MS || '200');

// ── City name → coordinates lookup ───────────────────────────────────────────
const CITY_COORDS = {
  'san francisco':    { lat: 37.779, lng: -122.418 },
  'sf':               { lat: 37.779, lng: -122.418 },
  'south san francisco': { lat: 37.654, lng: -122.408 },
  'mountain view':    { lat: 37.386, lng: -122.084 },
  'palo alto':        { lat: 37.442, lng: -122.143 },
  'menlo park':       { lat: 37.453, lng: -122.182 },
  'redwood city':     { lat: 37.485, lng: -122.236 },
  'san mateo':        { lat: 37.563, lng: -122.322 },
  'sunnyvale':        { lat: 37.369, lng: -122.036 },
  'santa clara':      { lat: 37.354, lng: -121.969 },
  'san jose':         { lat: 37.338, lng: -121.886 },
  'fremont':          { lat: 37.548, lng: -121.989 },
  'oakland':          { lat: 37.804, lng: -122.271 },
  'berkeley':         { lat: 37.872, lng: -122.272 },
  'emeryville':       { lat: 37.830, lng: -122.285 },
  'los angeles':      { lat: 34.052, lng: -118.244 },
  'west hollywood':   { lat: 34.090, lng: -118.362 },
  'santa monica':     { lat: 34.019, lng: -118.492 },
  'culver city':      { lat: 34.021, lng: -118.397 },
  'el segundo':       { lat: 33.919, lng: -118.416 },
  'san diego':        { lat: 32.715, lng: -117.157 },
  'irvine':           { lat: 33.684, lng: -117.826 },
  'new york':         { lat: 40.712, lng:  -74.006 },
  'new york city':    { lat: 40.712, lng:  -74.006 },
  'nyc':              { lat: 40.712, lng:  -74.006 },
  'brooklyn':         { lat: 40.678, lng:  -73.944 },
  'seattle':          { lat: 47.606, lng: -122.332 },
  'bellevue':         { lat: 47.610, lng: -122.201 },
  'austin':           { lat: 30.267, lng:  -97.743 },
  'dallas':           { lat: 32.776, lng:  -96.797 },
  'houston':          { lat: 29.760, lng:  -95.370 },
  'boston':           { lat: 42.360, lng:  -71.059 },
  'cambridge':        { lat: 42.373, lng:  -71.119 },
  'chicago':          { lat: 41.878, lng:  -87.630 },
  'denver':           { lat: 39.739, lng: -104.984 },
  'boulder':          { lat: 40.015, lng: -105.270 },
  'atlanta':          { lat: 33.749, lng:  -84.388 },
  'miami':            { lat: 25.774, lng:  -80.194 },
  'washington':       { lat: 38.907, lng:  -77.037 },
  'raleigh':          { lat: 35.779, lng:  -78.638 },
  'portland':         { lat: 45.523, lng: -122.676 },
  'minneapolis':      { lat: 44.977, lng:  -93.265 },
  'phoenix':          { lat: 33.449, lng: -112.074 },
  'salt lake city':   { lat: 40.760, lng: -111.891 },
  'pittsburgh':       { lat: 40.440, lng:  -79.996 },
  'philadelphia':     { lat: 39.952, lng:  -75.165 },
  'toronto':          { lat: 43.651, lng:  -79.383 },
  'london':           { lat: 51.507, lng:   -0.128 },
  'berlin':           { lat: 52.520, lng:   13.405 },
  'amsterdam':        { lat: 52.370, lng:    4.895 },
  'remote':           { lat: 39.500, lng:  -98.350 }, // geographic centre of US
};

function parseLocation(locStr, fallbackLat, fallbackLng) {
  if (!locStr) return { lat: fallbackLat, lng: fallbackLng };
  const low = locStr.toLowerCase().replace(/,.*$/, '').trim();
  for (const [city, coords] of Object.entries(CITY_COORDS)) {
    if (low.includes(city)) {
      const jitter = (Math.random() - 0.5) * 0.012;
      return { lat: coords.lat + jitter, lng: coords.lng + jitter };
    }
  }
  return { lat: fallbackLat, lng: fallbackLng };
}

// ── Skill inference from title ────────────────────────────────────────────────
const TITLE_SKILL_MAP = [
  { re: /\bml\b|machine.?learn|ai.?eng|artificial/i, skills: ['Python', 'ML', 'PyTorch'] },
  { re: /data.?scien/i,                              skills: ['Python', 'ML', 'SQL'] },
  { re: /data.?eng/i,                                skills: ['Python', 'SQL', 'Spark'] },
  { re: /data.?anal/i,                               skills: ['SQL', 'Python', 'Tableau'] },
  { re: /frontend|front.?end|ui.?eng/i,              skills: ['React', 'JavaScript', 'TypeScript'] },
  { re: /backend|back.?end/i,                        skills: ['Python', 'Node.js', 'SQL'] },
  { re: /full.?stack/i,                              skills: ['React', 'Python', 'SQL'] },
  { re: /ios|swift/i,                                skills: ['Swift', 'iOS', 'Xcode'] },
  { re: /android|kotlin/i,                           skills: ['Kotlin', 'Android', 'Java'] },
  { re: /mobile.?eng/i,                              skills: ['React Native', 'Swift', 'Kotlin'] },
  { re: /devops|sre|site.?reli|platform.?eng/i,      skills: ['Docker', 'Kubernetes', 'AWS'] },
  { re: /cloud.?eng|infrastructure/i,                skills: ['AWS', 'Terraform', 'Kubernetes'] },
  { re: /security|cybersec|appsec/i,                 skills: ['Security', 'Python', 'AWS'] },
  { re: /product.?manag|pm\b/i,                      skills: ['Product Management', 'SQL'] },
  { re: /ux|user.?exp|product.?design/i,             skills: ['Figma', 'UX Research'] },
  { re: /graphic|brand|visual.?design/i,             skills: ['Figma', 'Illustrator'] },
  { re: /\brust\b/i,                                 skills: ['Rust'] },
  { re: /golang|\bgo\b.?eng/i,                       skills: ['Go', 'Kubernetes'] },
  { re: /java(?!script)/i,                           skills: ['Java', 'Spring Boot'] },
  { re: /\.net|c#/i,                                 skills: ['C#', '.NET', 'Azure'] },
  { re: /blockchain|web3|solidity/i,                 skills: ['Solidity', 'Web3', 'Ethereum'] },
  { re: /software.?eng|swe\b/i,                      skills: ['Python', 'JavaScript', 'SQL'] },
];

// ── Company perks lookup ──────────────────────────────────────────────────────
const COMPANY_PERKS = {
  'Stripe':      ['lunch','health','equity','learning','commuter','flexhours'],
  'Airbnb':      ['lunch','health','equity','learning','gym','pets','flexhours'],
  'Figma':       ['lunch','health','equity','learning','flexhours','remote'],
  'Anthropic':   ['lunch','health','equity','learning','flexhours','remote'],
  'Google':      ['lunch','ev','gym','health','equity','learning','commuter','pets','flexhours'],
  'Meta':        ['lunch','ev','gym','health','equity','learning','commuter','parental'],
  'Apple':       ['health','equity','learning','commuter','gym','ev'],
  'Tesla':       ['ev','health','equity','learning'],
  'Coinbase':    ['health','equity','learning','remote','flexhours'],
  'Lyft':        ['health','equity','commuter','learning','flexhours'],
  'Cloudflare':  ['health','equity','remote','learning','flexhours'],
  'Databricks':  ['lunch','health','equity','learning','flexhours'],
  'Discord':     ['lunch','health','equity','remote','learning','pets','flexhours'],
  'Notion':      ['lunch','health','equity','remote','learning','flexhours'],
  'Robinhood':   ['health','equity','learning','commuter'],
  'Brex':        ['lunch','health','equity','remote','learning','flexhours'],
  'Rippling':    ['lunch','health','equity','learning','flexhours'],
  'DoorDash':    ['health','equity','lunch','learning','commuter'],
  'Instacart':   ['health','equity','remote','learning','flexhours'],
  'Dropbox':     ['health','equity','remote','learning','gym','flexhours'],
  'Pinterest':   ['lunch','health','equity','learning','gym','flexhours'],
  'Reddit':      ['lunch','health','equity','remote','learning','pets','flexhours'],
  'Chime':       ['health','equity','remote','learning','flexhours'],
  'Gusto':       ['lunch','health','equity','learning','gym','flexhours'],
  'Zendesk':     ['health','equity','learning','commuter','flexhours'],
  'Okta':        ['health','equity','remote','learning','flexhours'],
  'Snowflake':   ['health','equity','learning','flexhours'],
  'Twilio':      ['health','equity','remote','learning','flexhours'],
  'Asana':       ['lunch','health','equity','learning','gym','flexhours'],
  'Plaid':       ['lunch','health','equity','learning','flexhours'],
  'Amplitude':   ['lunch','health','equity','remote','learning','flexhours'],
  'Verkada':     ['lunch','health','equity','learning','ev'],
  'Benchling':   ['lunch','health','equity','learning','gym'],
  'HubSpot':     ['health','equity','remote','learning','flexhours','parental'],
  'Datadog':     ['lunch','health','equity','learning','flexhours'],
  'MongoDB':     ['health','equity','remote','learning','flexhours'],
  'Toast':       ['health','equity','learning','commuter','parental'],
  'Wayfair':     ['health','equity','learning','commuter'],
  'Etsy':        ['lunch','health','equity','remote','learning','pets','flexhours'],
  'Squarespace': ['lunch','health','equity','learning','commuter','gym'],
  'Zillow':      ['health','equity','remote','learning','flexhours','parental'],
  'Expedia':     ['health','equity','learning','commuter','gym','flexhours'],
  'Grubhub':     ['lunch','health','equity','commuter','learning'],
  'GoDaddy':     ['health','equity','remote','learning','flexhours'],
  'Duolingo':    ['lunch','health','equity','learning','flexhours','pets'],
  'Scale AI':    ['lunch','health','equity','learning','flexhours'],
  'Replit':      ['health','equity','remote','learning','flexhours'],
  'Vercel':      ['health','equity','remote','learning','flexhours'],
  'Linear':      ['health','equity','remote','learning','flexhours'],
  'Retool':      ['lunch','health','equity','learning','flexhours'],
  'Loom':        ['health','equity','remote','learning','flexhours'],
  'Cisco':       ['health','equity','ev','commuter','gym','parental','flexhours'],
  'Intel':       ['health','equity','ev','commuter','gym','parental'],
  'SpaceX':      ['health','equity','learning'],
  'Palantir':    ['lunch','health','equity','learning'],
};

function inferPerks(companyName) {
  return COMPANY_PERKS[companyName] || [];
}

function inferSkills(title) {
  const found = new Set();
  TITLE_SKILL_MAP.forEach(({ re, skills }) => {
    if (re.test(title)) skills.forEach(s => found.add(s));
  });
  return [...found].slice(0, 6);
}

// ── Normalisers ───────────────────────────────────────────────────────────────
function normalizeGreenhouse(job, company) {
  const loc = job.location?.name || '';
  const { lat, lng } = parseLocation(loc, company.hqLat, company.hqLng);
  const title = job.title || '';
  const skills = inferSkills(title);
  const salary = job.metadata?.find(m => /salary|comp/i.test(m.name))?.value || null;

  return {
    id: `gh-${company.greenhouse}-${job.id}`,
    source: 'greenhouse',
    company: company.name,
    title,
    location: loc || `${company.name} HQ`,
    lat,
    lng,
    url: job.absolute_url || null,
    skills,
    perks: inferPerks(company.name),
    salary: salary || null,
    type: loc.toLowerCase().includes('remote') ? 'Remote' : 'On-site',
    postedAt: job.updated_at ? new Date(job.updated_at).toLocaleDateString() : null,
    raw: job,
  };
}

function normalizeLever(posting, company) {
  const loc = posting.categories?.location || posting.text || '';
  const { lat, lng } = parseLocation(loc, company.hqLat, company.hqLng);
  const title = posting.text || '';
  const skills = inferSkills(title);
  const commitment = posting.categories?.commitment || '';
  const type = /remote/i.test(commitment) ? 'Remote'
    : /contract/i.test(commitment) ? 'Contract'
    : 'Hybrid';

  return {
    id: `lv-${company.lever}-${posting.id}`,
    source: 'lever',
    company: company.name,
    title,
    location: loc,
    lat,
    lng,
    url: posting.hostedUrl || posting.applyUrl || null,
    skills,
    perks: inferPerks(company.name),
    salary: null,
    type,
    postedAt: posting.createdAt ? new Date(posting.createdAt).toLocaleDateString() : null,
    raw: posting,
  };
}

// ── Fetchers ──────────────────────────────────────────────────────────────────
async function fetchGreenhouse(company) {
  const url = `https://boards-api.greenhouse.io/v1/boards/${company.greenhouse}/jobs?content=true`;
  const res = await fetch(url, { timeout: 10000 });
  if (!res.ok) throw new Error(`Greenhouse ${company.greenhouse}: HTTP ${res.status}`);
  const data = await res.json();
  return (data.jobs || []).map(j => normalizeGreenhouse(j, company));
}

async function fetchLever(company) {
  const url = `https://api.lever.co/v0/postings/${company.lever}?mode=json`;
  const res = await fetch(url, { timeout: 10000 });
  if (!res.ok) throw new Error(`Lever ${company.lever}: HTTP ${res.status}`);
  const data = await res.json();
  return (data || []).map(p => normalizeLever(p, company));
}

// ── Sleep helper ──────────────────────────────────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ── Deduplication ─────────────────────────────────────────────────────────────
function dedupKey(job) {
  return `${job.company}|${job.title}|${(job.location || '').split(',')[0]}`.toLowerCase();
}

// ── Main export ───────────────────────────────────────────────────────────────
export async function aggregateJobs() {
  const results = [];
  const errors = [];

  // Split companies into batches
  const batches = [];
  for (let i = 0; i < companies.length; i += BATCH_SIZE) {
    batches.push(companies.slice(i, i + BATCH_SIZE));
  }

  for (const batch of batches) {
    const settled = await Promise.allSettled(
      batch.map(company => {
        if (company.greenhouse) return fetchGreenhouse(company);
        if (company.lever) return fetchLever(company);
        return Promise.reject(new Error(`No board type for ${company.name}`));
      })
    );

    settled.forEach((result, i) => {
      if (result.status === 'fulfilled') {
        results.push(...result.value);
      } else {
        errors.push({ company: batch[i].name, error: result.reason?.message });
      }
    });

    if (batches.indexOf(batch) < batches.length - 1) {
      await sleep(BATCH_DELAY);
    }
  }

  // Merge with static jobs as fallback, adding perks from lookup
  const liveKeys = new Set(results.map(dedupKey));
  const staticFill = staticJobs
    .filter(j => !liveKeys.has(dedupKey(j)))
    .map(j => ({ ...j, perks: j.perks || inferPerks(j.company) }));

  const merged = [...results, ...staticFill];

  return {
    jobs: merged,
    liveCount: results.length,
    staticCount: staticFill.length,
    errors,
    fetchedAt: new Date().toISOString(),
  };
}
