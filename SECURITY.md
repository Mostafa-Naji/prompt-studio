# Security and deployment

- Keep the Gemini key in server-side environment variables. Never prefix it with `NEXT_PUBLIC_`. Only the empty example configuration belongs in Git.
- Revoke and replace any exposed key. Removing it from the latest commit leaves earlier copies in history.
- Treat the generation endpoint as public. Before enabling a paid provider, configure provider spending limits and add access controls appropriate to your deployment.
- Requests accept up to 32 KiB of JSON and ideas up to 600 characters. The default quota is eight requests per minute, shared within each server process. It resets on restart. Use a shared limiter across instances.
- Leave `TRUST_PROXY=false` unless your proxy overwrites `X-Forwarded-For` and clients cannot reach the server directly.
- Saved prompts remain on the device. Delete sensitive entries on shared computers. Avoid submitting secrets to external providers.

Report vulnerabilities privately to the repository owner. Omit credentials, personal prompts and sensitive logs from public issues.
