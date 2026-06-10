import * as cache from '../services/cache.js';
import { aggregateJobs } from '../services/jobAggregator.js';

const CACHE_KEY = 'jobs';

export default async function jobsRoute(fastify) {
  // GET /api/jobs
  fastify.get('/api/jobs', async (request, reply) => {
    const { skills, limit = 500 } = request.query;

    // ── Cache hit ──────────────────────────────────────────────────────────
    let payload = cache.get(CACHE_KEY);
    let source = 'cached';

    if (!payload) {
      try {
        payload = await aggregateJobs();
        cache.set(CACHE_KEY, payload);
        source = 'live';
      } catch (err) {
        fastify.log.error('Job aggregation failed — falling back to static:', err);
        const { staticJobs } = await import('../data/staticJobs.js');
        payload = { jobs: staticJobs, liveCount: 0, staticCount: staticJobs.length, errors: [err.message], fetchedAt: new Date().toISOString() };
        source = 'static_fallback';
      }
    }

    let { jobs, liveCount, staticCount, errors, fetchedAt } = payload;

    // ── Optional skill filter ──────────────────────────────────────────────
    if (skills) {
      const wanted = skills.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
      if (wanted.length) {
        jobs = jobs.filter(j =>
          j.skills.some(s => wanted.some(w => s.toLowerCase().includes(w)))
        );
      }
    }

    // Always include all static jobs; live jobs fill the remainder up to limit
    const lim = Number(limit);
    const statics = jobs.filter(j => j.source === 'static');
    const live = jobs.filter(j => j.source !== 'static').slice(0, Math.max(0, lim - statics.length));
    const sliced = [...statics, ...live];

    return reply.send({
      source,
      fetchedAt,
      total: jobs.length,
      liveCount,
      staticCount,
      errors: errors?.length ? errors : undefined,
      jobs: sliced,
    });
  });

  // DELETE /api/jobs/cache — force refresh
  fastify.delete('/api/jobs/cache', async (request, reply) => {
    cache.del(CACHE_KEY);
    return reply.send({ ok: true, message: 'Cache cleared — next GET /api/jobs will re-fetch live data' });
  });
}
