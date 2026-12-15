# WhatsApp alerts for portfolio questions

Run with Node 22 or later. Run `node --test test.mjs` for offline tests. Start with `node server.mjs`. Configure a single Render instance. GET /health checks liveness. GET /ready checks only the configuration format. An accepted message (HTTP 202) still needs delivery verification in WhatsApp.

Set server environment variables only. Never put credentials or recipient numbers in the published files.

- WA_TO — recipient in international digits without +, distinct from the sending number
- WA_PHONE_ID — Meta WhatsApp Business sending phone number ID
- WA_TOKEN — access token with WhatsApp messaging permission
- WA_TEMPLATE — approved template name with two positional body parameters
- WA_LANG — template language code
- GRAPH_VERSION — supported Graph API version including the v prefix

Example template for approval

> New inquiry from namanlahariya.in. The visitor wrote “{{1}}”. Reply email — {{2}}. End of inquiry.

Sample parameters are “Can we collaborate?” and “visitor@example.com”. Verify approval and applicable pricing in WhatsApp Manager before enabling. The server accepts a reviewed message and optional email with explicit consent. Voice recordings are never submitted. The browser sends a random event ID per submission. Requests containing extra fields are rejected.

The origin check limits browser callers and does not authenticate non-browser requests. Limits are six attempts per minute and 100 per rolling day, in memory per process. Restarts reset limits and deduplication. Configure provider spending controls before enabling. The site keeps answering questions if alerts are unavailable. There is no persistent retry queue.
