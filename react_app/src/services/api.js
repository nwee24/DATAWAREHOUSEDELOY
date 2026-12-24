const BASE_URL = 'http://127.0.0.1:8000';

async function fetchJson(endpoint, params = {}) {
  const url = new URL(`${BASE_URL}${endpoint}`);
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
      url.searchParams.append(key, params[key]);
    }
  });

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export const api = {
  getFilters: () => fetchJson('/api/filters'),
  getKpis: (params) => fetchJson('/api/kpis', params),
  getMonthlyTrend: (params) => fetchJson('/api/monthly-trend', params),
  getTopRoutes: (params) => fetchJson('/api/top-routes', params),
  getTimeblocks: () => fetchJson('/api/timeblocks'),
  getCodeshare: () => fetchJson('/api/codeshare'),
  getFlights: (params) => fetchJson('/api/flights', params),
};
