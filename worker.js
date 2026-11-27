const json = (body, status = 200, cache = 'public, max-age=1800') => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache }
});

async function loadSeoulService(key, serviceName) {
  const fetchPage = async (start, end) => {
    const url = `http://openapi.seoul.go.kr:8088/${encodeURIComponent(key)}/json/${serviceName}/${start}/${end}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Seoul Open API returned ${response.status}`);
    return response.json();
  };
  const first = await fetchPage(1, 1000);
  const service = first[serviceName];
  if (!service) return { upstream: first };
  const rows = service.row || [];
  const total = Number(service.list_total_count) || rows.length;
  for (let offset = 1001; offset <= total; offset += 4000) {
    const starts = Array.from({ length: Math.min(4, Math.ceil((total - offset + 1) / 1000)) }, (_, i) => offset + i * 1000);
    const pages = await Promise.all(starts.map(start => fetchPage(start, Math.min(start + 999, total))));
    for (const page of pages) rows.push(...(page[serviceName]?.row || []));
  }
  return { [serviceName]: { ...service, row: rows } };
}

const populationServices = {
  residents: 'Spop250mLocalResdDong',
  shortForeign: 'Spop250mFornTempDong',
  longForeign: 'Spop250mFornLongDong'
};
const seongsuDongCodes = new Set(['11200650', '11200660', '11200670', '11200690']);

async function loadLatestPopulationGroup(key, serviceName, date) {
  const fetchPage = async (start, end, ymd = date) => {
    const url = `http://openapi.seoul.go.kr:8088/${encodeURIComponent(key)}/json/${serviceName}/${start}/${end}/${ymd}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Seoul Open API returned ${response.status}`);
    return response.json();
  };
  const first = await fetchPage(1, 1000);
  const service = first[serviceName];
  if (!service) throw new Error(`No ${serviceName} data for ${date}`);
  const rows = (service.row || []).filter(row => seongsuDongCodes.has(String(row.H_DNG_CD || '').trim()));
  const total = Number(service.list_total_count) || 0;
  for (let offset = 1001; offset <= total; offset += 4000) {
    const starts = Array.from({ length: Math.min(4, Math.ceil((total - offset + 1) / 1000)) }, (_, i) => offset + i * 1000);
    const pages = await Promise.all(starts.map(start => fetchPage(start, Math.min(start + 999, total))));
    for (const page of pages) {
      rows.push(...(page[serviceName]?.row || []).filter(row => seongsuDongCodes.has(String(row.H_DNG_CD || '').trim())));
    }
  }
  return rows;
}

async function loadLatestPopulation(key) {
  const services = Object.values(populationServices);
  const latestPages = await Promise.all(services.map(async serviceName => {
    const url = `http://openapi.seoul.go.kr:8088/${encodeURIComponent(key)}/json/${serviceName}/1/1`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Seoul Open API returned ${response.status}`);
    return response.json();
  }));
  const latestDates = latestPages.map((page, index) => String(page[services[index]]?.row?.[0]?.YMD || ''));
  if (latestDates.some(date => !/^\d{8}$/.test(date))) throw new Error('Latest population date is unavailable');
  const date = latestDates.sort()[0];
  const [residents, shortForeign, longForeign] = await Promise.all(
    services.map(serviceName => loadLatestPopulationGroup(key, serviceName, date))
  );
  return { date, residents, shortForeign, longForeign };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const services = {
      '/api/areas': 'TbgisTrdarRelm',
      '/api/restaurants': 'LOCALDATA_072405_SD',
      '/api/general-restaurants': 'LOCALDATA_072404_SD'
    };
    if (url.pathname === '/api/living-population') {
      if (!env.SEOULDATA_KEY) return json({ error: 'API key is not configured' }, 503, 'no-store');
      try {
        return json(await loadLatestPopulation(env.SEOULDATA_KEY), 200, 'public, max-age=3600');
      } catch (error) {
        return json({ error: 'Unable to load latest living population', detail: error.message }, 502, 'no-store');
      }
    }
    const serviceName = services[url.pathname];
    if (serviceName) {
      if (!env.SEOULDATA_KEY) return json({ error: 'API key is not configured' }, 503, 'no-store');
      try {
        return json(await loadSeoulService(env.SEOULDATA_KEY, serviceName));
      } catch (error) {
        return json({ error: `Unable to load ${serviceName}`, detail: error.message }, 502, 'no-store');
      }
    }
    return env.ASSETS.fetch(request);
  }
};
