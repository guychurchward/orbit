import NodeCache from 'node-cache';

const ttl = parseInt(process.env.JOB_CACHE_TTL_SECONDS || '7200');
const cache = new NodeCache({ stdTTL: ttl, checkperiod: 120 });

export function get(key) {
  return cache.get(key);
}

export function set(key, value, ttlOverride) {
  return cache.set(key, value, ttlOverride ?? ttl);
}

export function del(key) {
  return cache.del(key);
}

export function stats() {
  return {
    keys: cache.keys(),
    stats: cache.getStats(),
    ttlSeconds: ttl,
  };
}
