export const PRESETS = [
  'React','JavaScript','TypeScript','Python','SQL','Figma','CSS',
  'AWS','Docker','React Native','Swift','Django','Go','Rust','Kotlin',
];

const ALIASES = {
  'node.js':'Node.js','nodejs':'Node.js','node js':'Node.js',
  'react.js':'React','reactjs':'React',
  'vue.js':'Vue','vuejs':'Vue',
  'machine learning':'ML','ml engineer':'ML','ai/ml':'ML',
  'ux design':'UX','ux/ui':'UX','ui/ux':'UX','user experience':'UX',
  'product management':'Product Management',
  'c++':'C++','cpp':'C++',
  'c#':'C#','dotnet':'.NET','asp.net':'.NET',
  'postgres':'PostgreSQL','postgresql':'PostgreSQL',
  'mysql':'SQL','mssql':'SQL','sql server':'SQL',
  'terraform':'DevOps','ci/cd':'DevOps','jenkins':'DevOps','github actions':'DevOps',
  'amazon web services':'AWS','google cloud':'GCP','gcp':'GCP',
};

export function normalise(s) {
  const low = s.toLowerCase().trim();
  return ALIASES[low] || s.trim();
}

export function calcMatch(jobSkills, mySkills) {
  if (!mySkills.length) return null;
  if (!jobSkills.length) return null;
  const hits = jobSkills.filter(s =>
    mySkills.some(m => m.toLowerCase() === s.toLowerCase())
  ).length;
  return Math.round(hits / jobSkills.length * 100);
}

export function matchColor(pct) {
  if (pct === null) return '#64748b';
  if (pct >= 67) return '#22c55e';
  if (pct >= 34) return '#F5A623';
  return '#f87171';
}

export function matchClass(pct) {
  if (pct === null) return 'mb-none';
  if (pct >= 67) return 'mb-hi';
  if (pct >= 34) return 'mb-mid';
  return 'mb-lo';
}

// ── LinkedIn CSV helpers ──────────────────────────────────────────────────────
const TITLE_SKILLS = [
  { pattern: /react|frontend|front.end/i,       skills: ['React','JavaScript','CSS','HTML'] },
  { pattern: /full.?stack/i,                    skills: ['JavaScript','Node.js','SQL','React'] },
  { pattern: /backend|back.end/i,               skills: ['Node.js','SQL','Python'] },
  { pattern: /python/i,                         skills: ['Python'] },
  { pattern: /ios|swift/i,                      skills: ['Swift','iOS'] },
  { pattern: /android|kotlin/i,                 skills: ['Kotlin','Android','Java'] },
  { pattern: /react native|mobile dev/i,        skills: ['React Native','JavaScript','TypeScript'] },
  { pattern: /devops|sre/i,                     skills: ['Docker','Kubernetes','DevOps','AWS'] },
  { pattern: /cloud|aws|azure|gcp/i,            skills: ['AWS','Docker','Kubernetes'] },
  { pattern: /data scientist/i,                 skills: ['Python','ML','SQL'] },
  { pattern: /data analyst/i,                   skills: ['SQL','Tableau','Python'] },
  { pattern: /machine learning|ml engineer/i,   skills: ['Python','ML','TensorFlow'] },
  { pattern: /ux|product designer/i,            skills: ['Figma','UX','Prototyping'] },
  { pattern: /product manager|product owner/i,  skills: ['Product Management','SQL'] },
  { pattern: /typescript/i,                     skills: ['TypeScript','JavaScript'] },
];

export function inferFromTitle(title) {
  const found = new Set();
  TITLE_SKILLS.forEach(({ pattern, skills }) => {
    if (pattern.test(title)) skills.forEach(s => found.add(s));
  });
  return [...found];
}

export function parseCSV(text) {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim());
  if (!lines.length) return [];
  const headers = splitLine(lines[0]).map(h => h.trim().toLowerCase().replace(/^"|"$/g, ''));
  return lines.slice(1).map(line => {
    const vals = splitLine(line);
    const obj = {};
    headers.forEach((h, i) => { obj[h] = (vals[i] || '').trim().replace(/^"|"$/g, ''); });
    return obj;
  }).filter(r => Object.values(r).some(v => v));
}

function splitLine(line) {
  const res = []; let cur = '', inQ = false;
  for (const c of line) {
    if (c === '"') { inQ = !inQ; }
    else if (c === ',' && !inQ) { res.push(cur); cur = ''; }
    else { cur += c; }
  }
  res.push(cur);
  return res;
}
