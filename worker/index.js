const SUPPORTED = new Set(['pt', 'es', 'en']);

export function localeFromAcceptLanguage(header) {
  if (!header) return 'en';
  const ranked = header.split(',').map((part) => {
    const [rawTag, ...params] = part.trim().split(';');
    const qParam = params.map((item) => item.trim()).find((item) => item.startsWith('q='));
    const quality = qParam ? Number(qParam.slice(2)) : 1;
    return {
      tag: (rawTag || '').trim().toLowerCase(),
      quality: Number.isFinite(quality) ? quality : 0,
    };
  }).filter((item) => item.tag && item.quality > 0)
    .sort((a, b) => b.quality - a.quality);

  for (const { tag } of ranked) {
    if (tag === '*') continue;
    const primary = tag.split('-')[0];
    if (SUPPORTED.has(primary)) return primary;
  }
  return 'en';
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/' || url.pathname === '') {
      const locale = localeFromAcceptLanguage(request.headers.get('Accept-Language'));
      return new Response(null, {
        status: 302,
        headers: {
          Location: `/${locale}/${url.search}`,
          'Cache-Control': 'private, no-store',
          Vary: 'Accept-Language',
        },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
