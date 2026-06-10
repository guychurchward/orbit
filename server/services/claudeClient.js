import Anthropic from '@anthropic-ai/sdk';

let client;
function getClient() {
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

/**
 * Extract skills from resume or JD text.
 * Returns array of { skill: string, weight: number }
 */
export async function extractSkills(text, mode = 'jd') {
  const isResume = mode === 'resume';
  const prompt = isResume
    ? `Extract all technical skills, tools, programming languages, frameworks, and platforms from this resume. Return ONLY a JSON array of strings, e.g. ["Python","React","AWS"]. No explanation, no markdown.\n\nResume:\n${text.substring(0, 4000)}`
    : `You are a technical recruiter. Extract key technical skills from this job description and return ONLY a JSON array — no markdown, no explanation.\n\nEach item: {"skill":"SkillName","weight":0.1-1.0}\nWeight = how essential (1.0 = must-have). Max 12 skills. Use standard names.\n\nJob description:\n${text.substring(0, 4000)}\n\nReturn only the JSON array:`;

  const message = await getClient().messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 600,
    messages: [{ role: 'user', content: prompt }],
  });

  const raw = message.content.map(b => b.text || '').join('').trim();
  const clean = raw.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(clean);

  if (isResume) {
    if (!Array.isArray(parsed)) throw new Error('Expected array');
    return parsed.map(s => ({ skill: String(s).trim(), weight: 1 })).filter(s => s.skill);
  }
  if (!Array.isArray(parsed)) throw new Error('Expected array');
  return parsed.map(s => ({ skill: String(s.skill || s).trim(), weight: Number(s.weight) || 0.8 })).filter(s => s.skill);
}

/**
 * Generate strategic analysis narrative for a location + skills + headcount.
 * Returns { refinedSkills: string[], insight: string }
 */
export async function strategicAnalysis({ skills, headcount, officeType }) {
  const prompt = `You are a corporate real estate and talent strategy consultant. A company wants to open a new office facility with:
- Skills needed: ${skills.join(', ')}
- Headcount: ${headcount} people
- Office preference: ${officeType}

Return ONLY a JSON object with two fields:
1. "refinedSkills": array of normalised skill names (e.g. ["React","Python","AWS"])
2. "insight": one sentence (max 25 words) of strategic advice for this hire profile

No markdown, no explanation — just the JSON.`;

  const message = await getClient().messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 400,
    messages: [{ role: 'user', content: prompt }],
  });

  const raw = message.content.map(b => b.text || '').join('').trim();
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}
