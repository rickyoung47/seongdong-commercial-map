export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/areas') {
      if (!env.SEOULDATA_KEY) return Response.json({ error: 'API key is not configured' }, { status: 503 });
      const getPage = async (start, end) => {
        const api = `http://openapi.seoul.go.kr:8088/${encodeURIComponent(env.SEOULDATA_KEY)}/json/TbgisTrdarRelm/${start}/${end}`;
        const response = await fetch(api);
        if (!response.ok) throw new Error(`Seoul Open API returned ${response.status}`);
        return response.json();
      };
      try {
        const first = await getPage(1, 1000);
        const service = first.TbgisTrdarRelm;
        if (!service) return Response.json(first, { headers: { 'cache-control': 'public, max-age=3600' } });
        const rows = service.row || [];
        const total = Number(service.list_total_count) || rows.length;
        for (let start = 1001; start <= total; start += 1000) {
          const next = await getPage(start, Math.min(start + 999, total));
          rows.push(...(next.TbgisTrdarRelm?.row || []));
        }
        return Response.json({ TbgisTrdarRelm: { ...service, row: rows } }, { headers: { 'cache-control': 'public, max-age=3600' } });
      } catch (error) {
        return Response.json({ error: 'Unable to load Seoul commercial area data', detail: error.message }, { status: 502 });
      }
    }
    if (url.pathname === '/api/restaurants') {
      if (!env.SEOULDATA_KEY) return Response.json({ error: 'API key is not configured' }, { status: 503 });
      const getPage = async (start, end) => {
        const api = `http://openapi.seoul.go.kr:8088/${encodeURIComponent(env.SEOULDATA_KEY)}/json/LOCALDATA_072405_SD/${start}/${end}`;
        const response = await fetch(api);
        if (!response.ok) throw new Error(`Seoul Open API returned ${response.status}`);
        return response.json();
      };
      try {
        const first = await getPage(1, 1000);
        const service = first.LOCALDATA_072405_SD;
        if (!service) return Response.json(first, { headers: { 'cache-control': 'public, max-age=3600' } });
        const rows = service.row || [];
        const total = Number(service.list_total_count) || rows.length;
        for (let start = 1001; start <= total; start += 1000) {
          const next = await getPage(start, Math.min(start + 999, total));
          rows.push(...(next.LOCALDATA_072405_SD?.row || []));
        }
        return Response.json({ LOCALDATA_072405_SD: { ...service, row: rows } }, { headers: { 'cache-control': 'public, max-age=3600' } });
      } catch (error) {
        return Response.json({ error: 'Unable to load restaurant data', detail: error.message }, { status: 502 });
      }
    }
    return env.ASSETS.fetch(request);
  }
};
