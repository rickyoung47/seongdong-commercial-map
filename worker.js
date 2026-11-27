export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/areas') {
      if (!env.SEOULDATA_KEY) return Response.json({ error: 'API key is not configured' }, { status: 503 });
      const api = `http://openapi.seoul.go.kr:8088/${encodeURIComponent(env.SEOULDATA_KEY)}/json/TbgisTrdarRelm/1/1000`;
      const upstream = await fetch(api);
      return new Response(await upstream.text(), { status: upstream.status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=3600', 'access-control-allow-origin': '*' } });
    }
    return env.ASSETS.fetch(request);
  }
};
