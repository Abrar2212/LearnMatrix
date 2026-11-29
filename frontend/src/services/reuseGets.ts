import axios, { AxiosInstance, AxiosResponse } from 'axios';

// Reuse GET responses for a minute, so moving between pages doesn't refetch everything from the slow backend,
// and identical requests made at the same time share one call. Any write (POST/PUT/PATCH/DELETE) clears it all.
const TTL_MS = 60_000;
// Live data is always fetched fresh: notifications, unread counts and running battles change without a write from us
const LIVE = /\/notifications|\/unread|\/battles\/(?!leaderboard|stats|my-stats)/;

const cache = new Map<string, { at: number; raw: Promise<AxiosResponse> }>();

export function clearGetResponseCache() {
  cache.clear();
}

export function reuseGetResponses(instance: AxiosInstance) {
  const send = axios.getAdapter(instance.defaults.adapter);
  instance.defaults.adapter = (config) => {
    if (config.method !== 'get') {
      cache.clear();
      return send(config).finally(() => cache.clear());
    }
    const url = axios.getUri(config);
    if (LIVE.test(url)) return send(config);

    const key = `${config.headers?.Authorization ?? ''} ${url}`;
    let entry = cache.get(key);
    if (!entry || Date.now() - entry.at > TTL_MS) {
      entry = { at: Date.now(), raw: send(config) };
      cache.set(key, entry);
      const stored = entry;
      stored.raw.catch(() => {
        if (cache.get(key) === stored) cache.delete(key); // never reuse a failure
      });
    }
    // Each caller gets its own copy of the unparsed response, so axios parses fresh objects for every caller
    return entry.raw.then((response) => ({ ...response, config }));
  };
}
