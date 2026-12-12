import assert from "node:assert/strict";
import dns from "node:dns";
import { isIP } from "node:net";
import test from "node:test";
import { promisify } from "node:util";
import { inspectLink, observe } from "../scripts/observations.mjs";

const source = "https://docs.example.org/start";
const blocked = { code: "ERR_UNSAFE_DESTINATION" };

test("observations preserve the underlying failure code", async () => {
  for (const [error, review] of [
    [{ cause: { code: "ENOTFOUND" }, code: "ERR_REQUEST" }, "ENOTFOUND"],
    [{ code: "ECONNRESET" }, "ECONNRESET"],
    [{ cause: new Error(), code: "ERR_REQUEST" }, "ERR_REQUEST"],
    [
      { cause: new DOMException("", "CustomError"), code: "ABORT_ERR" },
      "CustomError",
    ],
    [{ cause: { code: " " }, code: 23, name: "TimeoutError" }, "TimeoutError"],
    [null, "UnknownError"],
    [new TypeError(), "TypeError"],
  ]) {
    assert.deepEqual(await observe(() => Promise.reject(error)), { review });
  }
});

test("HTTPS timeouts report the DOMException name", async (t) => {
  const signal = AbortSignal.timeout(1);
  t.mock.method(AbortSignal, "timeout", () => signal);
  // Keep the event loop alive while the real timeout aborts a pending lookup.
  t.mock.method(dns, "lookup", (_host, _options, done) => {
    const timer = setTimeout(done, 1000, new Error("lookup did not abort"));
    t.after(() => clearTimeout(timer));
  });
  assert.deepEqual(await observe(() => inspectLink(source)), {
    review: "TimeoutError",
  });
});

test("HTTPS lookup failures reach the review report", async (t) => {
  const failure = Object.assign(new Error("lookup failed"), {
    code: "EAI_AGAIN",
  });
  t.mock.method(dns, "lookup", (_host, _options, done) => {
    process.nextTick(done, failure);
  });
  assert.deepEqual(await observe(() => inspectLink(source)), {
    review: "EAI_AGAIN",
  });
});

test("invalid destinations are rejected on entry and after redirects", async () => {
  for (const location of [
    "http://example.org",
    "https://example.org:8443",
    "https://user@example.org/",
    "https://localhost",
    "https://127.1",
    "https://[::ffff:7f00:1]",
    "https://169.254.169.254",
  ]) {
    await assert.rejects(inspectLink(location, assert.fail), blocked);
    const redirect = (url) => {
      assert.equal(url.href, source);
      return { status: 302, location };
    };
    await assert.rejects(inspectLink(source, redirect), blocked);
  }
});

test("socket lookup rejects non-public answers even when mixed with public ones", async (t) => {
  const addresses = ["1.1.1.1", "2606:4700:4700::1111"];
  const lookup = t.mock.method(dns, "lookup", (host, options, done) => {
    assert.equal(host, "docs.example.org");
    assert.equal(options.all, true);
    done(
      null,
      addresses.map((address) => ({ address, family: isIP(address) })),
    );
  });
  const send = async (url, options) => {
    const answers = await promisify(options.lookup)(url.hostname, {
      all: true,
    });
    assert.deepEqual(
      answers.map((a) => a.address),
      addresses,
    );
    return { status: 200 };
  };
  await inspectLink(source, send);
  for (const address of [
    "0.0.0.0",
    "10.1.2.3",
    "100.100.100.200",
    "127.0.0.1",
    "168.63.129.16",
    "169.254.169.254",
    "172.31.1.2",
    "192.168.0.1",
    "224.0.0.1",
    "::1",
    "fc00::1",
    "fe80::1",
    "::ffff:10.0.0.1",
    "64:ff9b::a9fe:a9fe",
    "2002:7f00:1::",
    "2001:db8::1",
  ]) {
    addresses.push(address);
    await assert.rejects(inspectLink(source, send), blocked, address);
    addresses.pop();
  }
  lookup.mock.resetCalls();
  await assert.rejects(
    inspectLink(source, async (url, options) => {
      await send(url, options);
      addresses.splice(0, addresses.length, "127.0.0.1");
      return { status: 301, location: "/next" };
    }),
    blocked,
  );
  assert.equal(lookup.mock.callCount(), 2);
});

test("redirects share a deadline, report the final URL and stop on loops", async () => {
  const signals = new Set();
  const result = await inspectLink(source, (url, { signal }) => {
    signals.add(signal);
    return url.pathname === "/start"
      ? { status: 307, location: "finish" }
      : { status: 200 };
  });
  assert.deepEqual(result, {
    status: 200,
    finalURL: "https://docs.example.org/finish",
  });
  assert.equal(signals.size, 1);
  await assert.rejects(
    inspectLink(source, () => ({ status: 302, location: source })),
    { code: "ERR_TOO_MANY_REDIRECTS" },
  );
});
