import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { fileURLToPath } from 'url';
import { join, dirname } from 'path';
import { existsSync } from 'fs';
import * as cache from './services/cache.js';
import { aggregateJobs } from './services/jobAggregator.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const isProd = process.env.NODE_ENV === 'production';

const fastify = Fastify({ logger: { level: isProd ? 'warn' : 'info' } });

// ── CORS (dev: allow Vite dev server) ─────────────────────────────────────────
await fastify.register(cors, {
  origin: isProd ? false : ['http://localhost:5173', 'http://127.0.0.1:5173'],
});

// ── Serve built client in production ─────────────────────────────────────────
if (isProd) {
  const publicDir = join(__dirname, 'public');
  if (existsSync(publicDir)) {
    await fastify.register((await import('@fastify/static')).default, {
      root: publicDir,
      prefix: '/',
    });
    fastify.setNotFoundHandler((_req, reply) => {
      reply.sendFile('index.html');
    });
  }
}

// ── Routes ────────────────────────────────────────────────────────────────────
const routes = ['./routes/jobs.js', './routes/skills.js', './routes/analysis.js'];
for (const r of routes) {
  const mod = await import(r);
  fastify.register(mod.default);
}

// ── Health check ──────────────────────────────────────────────────────────────
fastify.get('/api/health', async () => {
  const s = cache.stats();
  return {
    status: 'ok',
    cache: {
      keys: s.keys,
      hits: s.stats.hits,
      misses: s.stats.misses,
      ttlSeconds: s.ttlSeconds,
    },
    hasAnthropicKey: !!process.env.ANTHROPIC_API_KEY,
    timestamp: new Date().toISOString(),
  };
});

// ── Start + warm cache ────────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || '3001');

try {
  await fastify.listen({ port: PORT, host: '0.0.0.0' });
  fastify.log.info(`Server listening on http://localhost:${PORT}`);

  // Warm the job cache in the background (don't block startup)
  aggregateJobs()
    .then(payload => {
      cache.set('jobs', payload);
      fastify.log.info(`Cache warmed: ${payload.liveCount} live + ${payload.staticCount} static jobs`);
    })
    .catch(err => {
      fastify.log.warn('Cache warm-up failed (static fallback will be used):', err.message);
    });
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
