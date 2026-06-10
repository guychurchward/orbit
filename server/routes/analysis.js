import { strategicAnalysis } from '../services/claudeClient.js';

export default async function analysisRoute(fastify) {
  fastify.post('/api/strategic-analysis', {
    schema: {
      body: {
        type: 'object',
        required: ['skills', 'headcount'],
        properties: {
          skills:     { type: 'array', items: { type: 'string' }, maxItems: 30 },
          headcount:  { type: 'number', minimum: 1, maximum: 50000 },
          officeType: { type: 'string', default: 'any' },
        },
      },
    },
  }, async (request, reply) => {
    const { skills, headcount, officeType = 'any' } = request.body;

    if (!process.env.ANTHROPIC_API_KEY) {
      return reply.status(503).send({ error: 'ANTHROPIC_API_KEY not configured on server' });
    }

    try {
      const result = await strategicAnalysis({ skills, headcount, officeType });
      return reply.send(result);
    } catch (err) {
      fastify.log.error('Strategic analysis failed:', err);
      // Return a graceful fallback — analysis is cosmetic enhancement
      return reply.send({ refinedSkills: skills, insight: null });
    }
  });
}
