import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const originalFetch = globalThis.fetch;
const origin = "https://bekamar.com";
const sender = "website@send.example.test";

function environment({ emailEnabled = "true", rateAllowed = true, turnstileValid = true, resendOk = true } = {}) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).includes("siteverify")) {
      return Response.json({ success: turnstileValid, action: "contact", hostname: "bekamar.com" });
    }
    return resendOk ? Response.json({ id: "test-email-id" }) : Response.json({ message: "failed" }, { status: 500 });
  };
  return {
    calls,
    env: {
      EMAIL_ENABLED: emailEnabled,
      ALLOWED_ORIGINS: origin,
      TURNSTILE_HOSTNAMES: "bekamar.com",
      TURNSTILE_SECRET_KEY: "test-turnstile-secret",
      RESEND_API_KEY: "test-resend-secret",
      EMAIL_FROM: sender,
      VERIFIED_SENDER_DOMAIN: "send.example.test",
      CONTACT_RATE_LIMITER: { limit: async () => ({ success: rateAllowed }) },
    },
  };
}

function request(payload, { method = "POST", headers = {}, rawBody } = {}) {
  const body = rawBody ?? (payload === undefined ? undefined : JSON.stringify(payload));
  const defaults = { Origin: origin, "Content-Type": "application/json" };
  if (method === "POST" && body !== undefined) defaults["Content-Length"] = String(new TextEncoder().encode(body).byteLength);
  return new Request("https://worker.example/api/contact", { method, headers: { ...defaults, ...headers }, body: method === "GET" || method === "HEAD" ? undefined : body });
}

function validPayload() {
  return { name: "Ada Lovelace", email: "ada@example.com", phone: "", topic: "Diğer", message: "Merhaba Bekamar", turnstileToken: "valid-test-token" };
}

test.afterEach(() => { globalThis.fetch = originalFetch; });

test("valid form is sent to the fixed recipient with customer reply-to", async () => {
  const { env, calls } = environment();
  const response = await worker.fetch(request({ ...validPayload(), message: "<img src=x onerror=alert(1)>" }), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  const message = JSON.parse(calls.find(call => call.url.includes("api.resend.com")).init.body);
  assert.deepEqual(message.to, ["info@bekamar.com"]);
  assert.equal(message.reply_to, "ada@example.com");
  assert.equal("html" in message, false);
  assert.match(message.text, /<img src=x onerror=alert\(1\)>/);
});

test("client cannot override sender or recipient", async () => {
  const { env, calls } = environment();
  const response = await worker.fetch(request({ ...validPayload(), to: "attacker@example.com" }), env);
  assert.equal(response.status, 400);
  assert.equal(calls.length, 0);
});

test("Florim catalog and sample requests preserve their structured fields", async () => {
  const { env, calls } = environment();
  const response = await worker.fetch(request({
    ...validPayload(),
    topic: "Katalog / Numune talebi",
    phone: "+90 555 000 00 00",
    requestType: "Katalog talebi, Numune talebi",
    company: "Bekamar Studio",
    product: "Rinascenza",
    message: "Please share catalog and sample information.",
  }), env);
  assert.equal(response.status, 200);
  const message = JSON.parse(calls.find(call => call.url.includes("api.resend.com")).init.body);
  assert.match(message.text, /Katalog talebi, Numune talebi/);
  assert.match(message.text, /Firma: Bekamar Studio/);
  assert.match(message.text, /Rinascenza/);
});

test("Florim requests require at least one valid request type", async () => {
  const { env, calls } = environment();
  const response = await worker.fetch(request({ ...validPayload(), phone: "5550000000", topic: "Katalog / Numune talebi" }), env);
  assert.equal(response.status, 400);
  assert.equal(calls.length, 0);
});

test("missing required field is rejected", async () => {
  const { env, calls } = environment();
  const payload = validPayload(); delete payload.message;
  const response = await worker.fetch(request(payload), env);
  assert.equal(response.status, 400);
  assert.equal(calls.length, 0);
});

test("malformed email is rejected", async () => {
  const { env } = environment();
  const response = await worker.fetch(request({ ...validPayload(), email: "not-an-email" }), env);
  assert.equal(response.status, 400);
});

test("oversized body is rejected", async () => {
  const { env } = environment();
  const response = await worker.fetch(request(undefined, { rawBody: " ".repeat(16 * 1024 + 1) }), env);
  assert.equal(response.status, 413);
});

test("wrong method is rejected", async () => {
  const { env } = environment();
  const response = await worker.fetch(request(undefined, { method: "GET" }), env);
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("Allow"), "POST, OPTIONS");
});

test("invalid Turnstile token prevents email send", async () => {
  const { env, calls } = environment({ turnstileValid: false });
  const response = await worker.fetch(request(validPayload()), env);
  assert.equal(response.status, 403);
  assert.equal(calls.some(call => call.url.includes("api.resend.com")), false);
});

test("rate limit is enforced", async () => {
  const { env, calls } = environment({ rateAllowed: false });
  const response = await worker.fetch(request(validPayload()), env);
  assert.equal(response.status, 429);
  assert.equal(calls.length, 0);
});

test("Resend failure is returned as an error", async () => {
  const { env } = environment({ resendOk: false });
  const response = await worker.fetch(request(validPayload()), env);
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { ok: false, error: "email_unavailable" });
});

test("email remains disabled when not explicitly enabled", async () => {
  const { env, calls } = environment({ emailEnabled: "false" });
  const response = await worker.fetch(request(validPayload()), env);
  assert.equal(response.status, 503);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url.includes("siteverify"), true);
  assert.equal(calls.some(call => call.url.includes("api.resend.com")), false);
});

for (const [label, patch] of [
  ["non-string phone", { phone: 123 }],
  ["invalid optional phone", { phone: "abcdefg" }],
  ["missing catalog phone", { topic: "Katalog / Numune talebi", requestType: "Katalog talebi" }],
  ["unknown topic", { topic: "other" }],
  ["long message", { message: "a".repeat(5001) }],
  ["header controls", { email: "ada\r\n@example.com" }],
  ["mailbox separator", { email: "a,b@example.com" }],
  ["empty token", { turnstileToken: " " }],
]) {
  test(label, async () => {
    const { env, calls } = environment();
    assert.equal((await worker.fetch(request({ ...validPayload(), ...patch }), env)).status, 400);
    assert.equal(calls.length, 0);
  });
}

for (const [label, options, status] of [
  ["broken JSON", { rawBody: "{" }, 400],
  ["foreign origin", { headers: { Origin: "https://example.invalid" } }, 403],
  ["wrong media", { headers: { "Content-Type": "text/plain" } }, 415],
  ["stream limit", { headers: { "Content-Length": "1" }, rawBody: "a".repeat(16385) }, 413],
  ["preflight", { method: "OPTIONS" }, 204],
]) {
  test(label, async () => {
    const { env, calls } = environment();
    const response = await worker.fetch(request(undefined, options), env);
    assert.equal(response.status, status);
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), status === 403 ? null : origin);
    assert.equal(calls.length, 0);
  });
}

for (const key of ["TURNSTILE_SECRET_KEY", "RESEND_API_KEY", "EMAIL_FROM", "VERIFIED_SENDER_DOMAIN", "CONTACT_RATE_LIMITER", "TURNSTILE_TEST_MODE"]) {
  test("fail closed " + key, async () => {
    const { env, calls } = environment();
    env[key] = key === "TURNSTILE_TEST_MODE" ? "true" : undefined;
    assert.equal((await worker.fetch(request(validPayload()), env)).status, 503);
    assert.equal(calls.length, 0);
  });
}

for (const stage of ["siteverify", "resend"]) {
  test(stage + " timeout", async () => {
    const { env } = environment();
    const mock = globalThis.fetch;
    globalThis.fetch = async (url, init) => {
      if (!url.includes(stage)) return mock(url, init);
      assert.ok(init.signal);
      throw new DOMException("internal detail", "TimeoutError");
    };
    const response = await worker.fetch(request(validPayload()), env);
    assert.equal(response.status, stage === "siteverify" ? 403 : 502);
    assert.deepEqual(await response.json(), { ok: false, error: stage === "siteverify" ? "verification_failed" : "email_unavailable" });
  });
}

test("missing origin", async () => {
  const { env } = environment();
  const req = request(validPayload());
  req.headers.delete("Origin");
  assert.equal((await worker.fetch(req, env)).status, 403);
});

test("reused verification fails before a second email", async () => {
  const { env, calls } = environment();
  const mock = globalThis.fetch;
  let verified = false;
  globalThis.fetch = async (url, init) => {
    if (url.includes("siteverify")) {
      if (verified) return Response.json({ success: false });
      verified = true;
    }
    return mock(url, init);
  };
  const payload = { ...validPayload(), name: "İpek Şen", message: "<script>/* metin */</script>" };
  assert.equal((await worker.fetch(request(payload), env)).status, 200);
  assert.equal((await worker.fetch(request(payload), env)).status, 403);
  assert.equal(calls.filter(c => c.url.includes("resend")).length, 1);
});
