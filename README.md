# Seongdong Commercial Area Map

A small Leaflet map that plots Seoul's commercial-area center coordinates in Seongdong-gu. Circle size approximates each API area's square-meter value.

## Run on Cloudflare Workers

1. Install Wrangler and authenticate with `npx wrangler login`.
2. Set the Seoul Open Data key as a Worker secret: `npx wrangler secret put SEOULDATA_KEY`.
3. Deploy with `npx wrangler deploy`.

The key is read by the Worker and is never included in this repository or browser code.
