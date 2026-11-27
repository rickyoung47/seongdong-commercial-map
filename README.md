# Seongdong Commercial Area Map

A MapLibre map for Seongsu 1-ga 1/2-dong and Seongsu 2-ga 1/3-dong. It shows only neighborhood boundaries, roads, buildings, commercial-area circles, and restaurant locations. Restaurant categories and year-over-year active-shop counts are filterable by business type.

## Run on Cloudflare Workers

1. Install Wrangler and authenticate with `npx wrangler login`.
2. Set the Seoul Open Data key as a Worker secret: `npx wrangler secret put SEOULDATA_KEY`.
3. Deploy with `npx wrangler deploy`.

The Worker reads the key from a secret and never includes it in this repository or browser code.

## Data credits

- Commercial-area and restaurant data: Seoul Open Data Plaza (`TbgisTrdarRelm`, `LOCALDATA_072405_SD`, `LOCALDATA_072404_SD`).
- Administrative boundaries: SGIS, adapted by [vuski/admdongkor](https://github.com/vuski/admdongkor), CC BY 4.0.
- Roads and buildings: OpenStreetMap contributors, styled with CARTO vector tiles.

Restaurant totals include records with coordinates inside the four displayed dong polygons. Current counts use the API's open status; the year-over-year comparison estimates the prior-year count from permit and closure dates (`APVPERMYMD`, `DCBYMD`).
