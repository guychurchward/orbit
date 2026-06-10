import { extractSkills } from '../services/claudeClient.js';

export default async function skillsRoute(fastify) {
  fastify.post('/api/extract-skills', {
    schema: {
      body: {
        type: 'object',
        required: ['text'],
        properties: {
          text: { type: 'string', maxLength: 20000 },
          mode: { type: 'string', enum: ['resume', 'jd'], default: 'jd' },
        },
      },
    },
  }, async (request, reply) => {
    const { text, mode = 'jd' } = request.body;

    if (!process.env.ANTHROPIC_API_KEY) {
      return reply.status(503).send({ error: 'ANTHROPIC_API_KEY not configured on server' });
    }

    try {
      const skills = await extractSkills(text, mode);
      return reply.send({ skills });
    } catch (err) {
      fastify.log.error('Skill extraction failed:', err);
      return reply.status(500).send({ error: 'Skill extraction failed', detail: err.message });
    }
  });
}
