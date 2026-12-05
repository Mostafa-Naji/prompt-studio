import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";

let server, base;
before(async () => {
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  await new Promise(resolve => probe.close(resolve));
  base = "http://127.0.0.1:" + port;
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
    env: { ...process.env, AI_PROVIDER: "mock", GEMINI_API_KEY: "", RATE_LIMIT_MAX: "7", RATE_LIMIT_WINDOW_MS: "60000", TRUST_PROXY: "false" },
    stdio: "inherit"
  });
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) break;
    if (await fetch(base).then(r => r.ok).catch(() => false)) return;
    await wait(150);
  }
  throw new Error("Build first with npm run build.");
});
after(() => server?.kill());

const post = (data, headers = {}) => fetch(base + "/api/generate", {
  method: "POST", headers: { "Content-Type": "application/json", ...headers },
  body: typeof data === "string" ? data : JSON.stringify(data)
});
test("rejects non-JSON requests", async () => assert.equal((await post("idea", {"Content-Type":"text/plain"})).status, 415));
test("rejects cross-site browser submissions", async () => assert.equal((await post({}, {"Sec-Fetch-Site":"cross-site"})).status, 403));
test("rejects malformed JSON", async () => assert.equal((await post("{")).status, 400));
test("bounds the request body", async () => assert.equal((await post({idea:"a".repeat(33000)})).status, 413));
test("returns Arabic validation feedback", async () => {
  const response = await post({idea:" ", language:"ar"});
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /[\u0600-\u06ff]/);
});
test("rejects overlong ideas", async () => assert.equal((await post({idea:"a".repeat(601)})).status, 400));
test("requires an earlier prompt for revisions", async () => assert.equal((await post({idea:"coffee",action:"improve"})).status, 400));
for (const [action, language] of [["generate","en"],["generate","ar"],["regenerate","en"],["improve","ar"]]) {
  test(action + " in " + language, async () => {
    const response = await post({idea:"Sea view", language, action, previousPrompt:"A coastal town"});
    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control") || "", /no-store/);
    const data = await response.json();
    assert.deepEqual(Object.keys(data).sort(), ["ok","prompt"]);
    assert.equal(data.ok, true);
    assert.match(data.prompt, language === "ar" ? /[\u0600-\u06ff]/ : /lighting/);
  });
}
test("throttles the eighth parsed request despite an untrusted IP header", async () => {
  const res = await post({idea:"Coffee"}, {"x-forwarded-for":"192.0.2.5"});
  assert.equal(res.status, 429);
  assert.ok(Number(res.headers.get("retry-after")) > 0);
});
