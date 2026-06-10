// All server communication goes through here.
// In dev, Vite proxies /api → localhost:3001.
// In prod, same origin.

export async function fetchJobs({ skills, limit = 500 } = {}) {
  const params = new URLSearchParams();
  if (skills?.length) params.set('skills', skills.join(','));
  if (limit) params.set('limit', limit);
  const res = await fetch(`/api/jobs?${params}`);
  if (!res.ok) throw new Error(`Failed to fetch jobs: ${res.status}`);
  return res.json();
}

export async function extractSkills(text, mode = 'jd') {
  const res = await fetch('/api/extract-skills', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, mode }),
  });
  if (!res.ok) throw new Error(`Skill extraction failed: ${res.status}`);
  return res.json(); // { skills: [{skill, weight}] }
}

export async function strategicAnalysis({ skills, headcount, officeType }) {
  const res = await fetch('/api/strategic-analysis', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skills, headcount, officeType }),
  });
  if (!res.ok) throw new Error(`Strategic analysis failed: ${res.status}`);
  return res.json(); // { refinedSkills, insight }
}

export async function healthCheck() {
  const res = await fetch('/api/health');
  return res.json();
}
