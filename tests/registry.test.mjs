import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  lookup,
  classify,
  isKnownDomain,
  evaluatePolicy,
  isAllowed,
  getProvider,
  normalize,
} from "email-provider-allowlist";
import { compile, generate } from "../scripts/build.mjs";
test("mailboxes, legacy, forwarding and shared service domains", () => {
  assert.equal(lookup("GMAIL.COM").kind, "mailbox");
  assert.equal(lookup("me.com").metadata.status, "legacy");
  assert.equal(classify("u@duck.com").kind, "forwarding");
  assert.equal(lookup("icloud.com").serviceType, "hybrid");
  assert.equal(lookup("private.icloud.com").serviceType, "forwarding");
  assert.equal(getProvider("constructor"), undefined);
  const p = getProvider("gmail");
  p.name = "changed";
  assert.equal(getProvider("gmail").name, "Gmail");
});
test("exact mailbox domains preserve local parts and provider distinctions", () => {
  for (const [providerId, domains] of Object.entries({
    "kakao-mail": ["kakao.com"],
    daum: ["daum.net", "hanmail.net"],
    nate: ["nate.com", "empas.com", "netsgo.com", "hanafos.com"],
    yahoo: ["yahoo.com", "myyahoo.com", "yahoo.co.uk", "yahoo.fr"],
    zoho: ["zoho.com", "zohomail.com"],
    yandex: ["yandex.com"],
    gmx: ["gmx.com"],
    hey: ["hey.com"],
  })) {
    for (const domain of domains) {
      const address = `A.b+tag@${domain}`;
      assert.equal(lookup(domain).providerId, providerId, domain);
      assert.equal(classify(address).kind, "mailbox", domain);
      assert.equal(isAllowed(address), true, domain);
      assert.equal(normalize(address), address, domain);
      assert.equal(lookup(`sub.${domain}`).kind, "unknown", domain);
    }
  }
});
test("Yahoo regional addresses remain usable after issuance closed", () => {
  for (const domain of ["yahoo.co.uk", "yahoo.fr"]) {
    const { metadata } = lookup(domain);
    assert.equal(metadata.status, "legacy", domain);
    assert.equal(metadata.existingAddresses, true, domain);
    assert.equal(metadata.newAddresses, false, domain);
  }
  for (const domain of ["yahoo.com", "myyahoo.com"])
    assert.equal(lookup(domain).metadata.newAddresses, true, domain);
});
test("Nate account access and mailbox availability are distinct", () => {
  const retired = lookup("lycos.co.kr");
  assert.equal(retired.providerId, "nate");
  assert.equal(retired.metadata.status, "inactive");
  assert.equal(retired.metadata.existingAddresses, false);
  assert.equal(retired.metadata.newAddresses, false);
  assert.equal(isAllowed("u@lycos.co.kr"), false);
  for (const domain of ["netsgo.com", "hanafos.com"]) {
    const { metadata } = lookup(domain);
    assert.equal(metadata.existingAddresses, true, domain);
    assert.equal(metadata.newAddresses, undefined, domain);
  }
});
test("DNS label boundaries, explicit records and scoped rules", () => {
  for (const d of [
    "evilgmail.com",
    "gmail.com.example.org",
    "fakekakao.com",
    "yahoo.com.example.org",
    "a.gmail.com",
    "a.b.anonaddy.com",
    "sub.anonaddy.me",
    "a.b.aleeas.com",
    "a.private.icloud.com",
  ])
    assert.equal(lookup(d).kind, "unknown", d);
  for (const d of ["shop.anonaddy.com", "foo.aleeas.com", "user.mozmail.com"])
    assert.equal(lookup(d).subdomain, true);
  assert.equal(isKnownDomain("anonaddy.com"), true);
});
test("Firefox Relay accepts random masks and one level of custom masks", () => {
  for (const domain of ["mozmail.com", "shop.mozmail.com"]) {
    const result = classify(`example12@${domain}`);
    assert.equal(result.kind, "forwarding");
    assert.equal(result.providerId, "firefox-relay");
    assert.equal(result.subdomain, domain !== "mozmail.com");
    assert.equal(isAllowed(`example12@${domain}`), true);
  }
  assert.equal(isAllowed("tag@a.b.mozmail.com"), false);
});
test("narrow input grammar, IDNA and spoof resistance", () => {
  for (const d of [
    "",
    null,
    "a..de",
    "foo.-test",
    "gmail.com.",
    "gmail.com\n",
    "gma\u200bil.com",
    "ｇmail.com",
    "gmail.com/",
    "127.0.0.1",
    "%67mail.com",
    "xn--.com",
    `${"a".repeat(64)}.com`,
  ])
    assert.equal(lookup(d).kind, "invalid", String(d));
  assert.deepEqual(lookup("bücher.de"), {
    kind: "unknown",
    domain: "xn--bcher-kva.de",
  });
  assert.equal(lookup("gmаil.com").kind, "unknown"); // Cyrillic a
  for (const a of [
    "u",
    "a@@gmail.com",
    "@gmail.com",
    "a..b@gmail.com",
    "a\n@gmail.com",
    "名@gmail.com",
    `${"a".repeat(65)}@gmail.com`,
    '"a b"@gmail.com',
  ])
    assert.equal(classify(a).kind, "invalid");
});
test("encoded labels must decode, meet the input profile and round-trip", () => {
  for (const domain of [
    "xn--z.fastmail.com", // truncated Punycode
    "xn--1ug.anonaddy.com", // zero-width joiner
    "xn--a.aleeas.com", // control character
    "xn--mi7c.mozmail.com", // fullwidth a
    "xn--ds8h.example", // emoji
    "xn--e-xbb.example", // decomposed é
    "xn----eha.example", // leading hyphen in the decoded label
    `xn--${"9".repeat(59)}.example`, // oversized Punycode integer
  ]) {
    const input = `user@${domain}`;
    assert.equal(lookup(domain).kind, "invalid", domain);
    assert.equal(classify(input).kind, "invalid", domain);
    assert.equal(normalize(input), null, domain);
    assert.equal(isAllowed(input), false, domain);
    assert.equal(
      evaluatePolicy(input, { policy: "open", allowDomains: [domain] }),
      "deny",
      domain,
    );
  }
  for (const [unicode, ascii] of [
    ["bücher.de", "XN--BCHER-KVA.DE"],
    ["例え.한국", "xn--r8jz45g.xn--3e0b707e"],
    ["a-bü.anonaddy.com", "xn--a-b-joa.anonaddy.com"],
    ["𐐨한.example", "xn--6q8bt96f.example"],
  ]) {
    assert.equal(lookup(ascii).domain, ascii.toLowerCase());
    assert.deepEqual(lookup(unicode), lookup(ascii));
  }
});
test("IDNA length checks treat decomposed, composed and ASCII domains alike", () => {
  const composed = `${Array(3).fill("한".repeat(40)).join(".")}.kr`;
  const decomposed = composed.normalize("NFD");
  const ascii = new URL(`http://${composed}`).hostname;
  assert(decomposed.length > 320 && ascii.length < 253);
  for (const domain of [composed, decomposed, ascii]) {
    assert.deepEqual(lookup(domain), { kind: "unknown", domain: ascii });
    assert.equal(normalize(`u@${domain}`), `u@${ascii}`);
    assert.equal(
      evaluatePolicy(`u@${domain}`, { allowDomains: [decomposed] }),
      "allow",
    );
    assert.equal(
      evaluatePolicy(`u@${domain}`, {
        policy: "open",
        blockDomains: [decomposed],
      }),
      "deny",
    );
  }
  const maxHost = [63, 63, 63, 61].map((n) => "a".repeat(n)).join(".");
  assert.equal(lookup(maxHost).kind, "unknown");
  assert.equal(lookup(`${maxHost}a`).kind, "invalid");
  assert.equal(classify(`u@${maxHost.slice(1)}`).kind, "unknown");
  assert.equal(classify(`u@${maxHost}`).kind, "invalid");
  const expanded = Array(4).fill("한".repeat(56)).join(".");
  assert(
    expanded.length < 253 &&
      new URL(`http://${expanded}`).hostname.length > 253,
  );
  assert.equal(lookup(expanded).kind, "invalid");
  assert.equal(lookup(`${"한".repeat(57)}.kr`).kind, "invalid");
});
test("only documented transformations, opt-in and idempotent", () => {
  for (const [input, expected] of [
    ["H.e.l.lo+test@GMAIL.COM", "Hello@gmail.com"],
    ["a.b+tag@googlemail.com", "ab@gmail.com"],
    ["A.lice+tag@proton.me", "A.lice@proton.me"],
    ["A.lice+tag@protonmail.com", "A.lice@protonmail.com"],
    ["A.lice+tag@pm.me", "A.lice@pm.me"],
    ["A.b+t@x.example", "A.b+t@x.example"],
    ["a+b@disroot.org", "a@disroot.org"],
    ["user+keyword@systemli.org", "user@systemli.org"],
    ["U.ser+keyword@systemli.org", "U.ser@systemli.org"],
    ["User@me.com", "User@me.com"],
    ["A.B@vk.com", "a.b@vk.com"],
    ["a+z@x.anonaddy.com", "a+z@x.anonaddy.com"],
  ]) {
    assert.equal(normalize(input), expected);
    assert.equal(normalize(expected), expected);
  }
  assert.equal(normalize("bad"), null);
});
test("boolean policy predicate accepts only an allow decision", () => {
  assert.equal(classify("a@aleeas.com").kind, "forwarding");
  assert.equal(isAllowed("a@aleeas.com"), true);
  assert.equal(isAllowed("broken"), false);
  assert.equal(isAllowed("a@school.example", { policy: "balanced" }), false);
  assert.equal(
    isAllowed("a@aleeas.com", { blockDomains: ["aleeas.com"] }),
    false,
  );
});
test("policy precedence and tri-state decisions", () => {
  for (const policy of ["strict", "balanced", "open"]) {
    for (const domain of [
      "duck.com",
      "me.com",
      "gmail.com",
      "private.icloud.com",
    ])
      assert.equal(evaluatePolicy(`a@${domain}`, { policy }), "allow");
    assert.equal(
      evaluatePolicy("broken", { policy, allowDomains: ["broken"] }),
      "deny",
    );
  }
  for (const [policy, want] of [
    ["strict", "deny"],
    ["balanced", "review"],
    ["open", "allow"],
  ])
    assert.equal(evaluatePolicy("a@school.example", { policy }), want);
  assert.equal(
    evaluatePolicy("a@school.example", {
      allowDomains: [" SCHOOL.EXAMPLE\r\n"],
    }),
    "allow",
  );
  assert.equal(
    evaluatePolicy("a@gmail.com", {
      allowDomains: ["gmail.com"],
      blockDomains: [" GMAIL.COM\r\n"],
    }),
    "deny",
  );
  assert.equal(
    evaluatePolicy("a@duck.com", { serviceTypes: ["mailbox"] }),
    "deny",
  );
});
const gmail = JSON.parse(fs.readFileSync("data/providers/gmail.json"));
test("websites and evidence links require HTTPS DNS names on the default port", () => {
  for (const url of [
    "https://localhost/",
    "https://127.0.0.1/",
    "https://127.1/",
    "https://[::1]/",
    "https://example.org:8443/",
    "https://user:password@example.org/",
  ]) {
    assert.throws(
      () => compile([{ ...gmail, website: url }]),
      /invalid public source URL/,
    );
    const fixture = structuredClone(gmail);
    fixture.sources.guide.url = url;
    assert.throws(() => compile([fixture]), /invalid public source URL/);
  }
  compile([{ ...gmail, website: "https://例え.テスト:443/docs?q=1#note" }]);
});

test("field evidence can only cite declared domain facts", () => {
  const fixture = structuredClone(gmail);
  const domain = fixture.domains["gmail.com"];
  domain.fieldSources.status = ["guide"];
  domain.subdomains = { mode: "none" };
  domain.fieldSources.subdomains = ["guide"];
  domain.fieldSources["subdomains.mode"] = ["guide"];
  compile([fixture]);
  for (const field of [
    "status.length",
    "status.0",
    "sources",
    "sources.0",
    "verifiedOn",
    "fieldSources",
    "fieldSources.status",
    "normalization.missing",
    "normalization.constructor",
    "subdomains.mode.length",
  ]) {
    domain.fieldSources[field] = ["guide"];
    assert.throws(() => compile([fixture]), {
      message: `invalid field evidence ${field}`,
    });
    delete domain.fieldSources[field];
  }
});

test("sensitive rules require evidence for each declared field", () => {
  const fixture = structuredClone(gmail);
  const domain = fixture.domains["googlemail.com"];
  for (const record of Object.values(fixture.domains)) {
    record.normalization.lowercaseLocalPart = false;
    record.fieldSources["normalization.lowercaseLocalPart"] = ["guide"];
  }
  domain.subdomains = { mode: "allowed", maxDepth: 1 };
  domain.matchApex = false;
  for (const field of ["subdomains", "matchApex"]) {
    domain.fieldSources[field] = ["guide"];
  }
  compile([fixture]);
  for (const field of Object.keys(domain.fieldSources)) {
    const incomplete = structuredClone(fixture);
    delete incomplete.domains["googlemail.com"].fieldSources[field];
    assert.throws(() => compile([incomplete]), {
      message: `missing field evidence for googlemail.com: ${field}`,
    });
  }
  domain.fieldSources.subdomains = ["uncited"];
  assert.throws(() => compile([fixture]), /invalid field evidence subdomains/);
  domain.fieldSources.subdomains = [];
  assert.throws(() => compile([fixture]), /minItems/);
});
test("aliases and canonical domains must agree on local-part rules", () => {
  for (const name of ["gmail.com", "googlemail.com"]) {
    const fixture = structuredClone(gmail);
    const domain = fixture.domains[name];
    delete domain.normalization.ignoreDots;
    delete domain.fieldSources["normalization.ignoreDots"];
    assert.throws(() => compile([fixture]), {
      message: "normalization mismatch between googlemail.com and gmail.com",
    });
  }
});
test("schema, evidence and domain integrity", () => {
  for (const [expected, mutate] of [
    [
      /"instancePath":"\/serviceType".*"keyword":"enum"/,
      (p) => {
        p.serviceType = "alias";
      },
    ],
    [
      /unknown evidence gmail\.com/,
      (p) => {
        p.domains["gmail.com"].sources = ["missing"];
      },
    ],
    [
      /invalid review date/,
      (p) => {
        p.domains["gmail.com"].verifiedOn = "2026-02-30";
      },
    ],
    [
      /invalid canonical domain missing\.example/,
      (p) => {
        p.domains["googlemail.com"].normalization.canonicalDomain =
          "missing.example";
      },
    ],
    [
      /invalid domain a\.\.com/,
      (p) => {
        p.domains["a..com"] = p.domains["gmail.com"];
      },
    ],
    [
      /"additionalProperty":"providerId"/,
      (p) => {
        p.domains["gmail.com"].providerId = "other";
      },
    ],
  ]) {
    const p = structuredClone(gmail);
    mutate(p);
    assert.throws(() => compile([p]), expected);
  }
  assert.throws(
    () => compile([gmail, { ...gmail, id: "second" }]),
    /duplicate domain/,
  );
});
test("all generated bytes reproduce", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "mail-build-"));
  try {
    generate(undefined, out);
    for (const file of [
      "registry.js",
      ...fs.readdirSync("dist/data").map((f) => `data/${f}`),
    ])
      assert.deepEqual(
        fs.readFileSync(path.join(out, file)),
        fs.readFileSync(`dist/${file}`),
      );
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

function checkFlatExports(out, api) {
  const read = (name) => fs.readFileSync(path.join(out, "data", name), "utf8");
  const domains = JSON.parse(read("domains.json"));
  const names = Object.keys(domains)
    .sort()
    .filter((name) => api.isAllowed(`a@${name}`));
  const csv = ["domain,providerId,serviceType,status"];
  for (const name of names) {
    const result = api.lookup(name);
    assert.equal(result.matchedDomain, name);
    csv.push(
      [
        name,
        result.providerId,
        result.serviceType,
        result.metadata.status,
      ].join(","),
    );
  }
  assert.equal(
    read("allowlist.txt"),
    names.map((name) => `${name}\n`).join(""),
  );
  assert.equal(read("allowlist.csv"), `${csv.join("\n")}\n`);
  return names;
}

test("every TXT and CSV row agrees with strict policy and lookup metadata", () => {
  const names = checkFlatExports("dist", { isAllowed, lookup });
  for (const name of ["me.com", "aleeas.com", "mozmail.com"])
    assert(names.includes(name));
});

test("duplicate JSON object keys are diagnosed before schema validation", async () => {
  const { parseRecord } = await import("../scripts/build.mjs");
  assert.throws(
    () => parseRecord('{"domains":{"a.example":1,"a.example":2}}'),
    /duplicate JSON key/,
  );
});

test("explicit child boundaries, retired domains and restricted wildcard fixtures", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "mail-fixture-"));
  try {
    fs.writeFileSync(path.join(root, "package.json"), '{"type":"module"}');
    const source = path.join(root, "source"),
      out = path.join(root, "dist");
    fs.mkdirSync(source);
    fs.cpSync("dist", out, { recursive: true });
    const base = {
      status: "active",
      sources: ["guide"],
      verifiedOn: "2026-01-01",
    };
    const p = {
      ...gmail,
      domains: {
        "parent.example": {
          ...base,
          fieldSources: { subdomains: ["guide"] },
          subdomains: {
            mode: "allowed",
            maxDepth: 2,
            labelPattern: "alphanumeric",
          },
        },
        "child.parent.example": { ...base, serviceType: "disposable" },
        "retired.example": { ...base, status: "inactive" },
        "maybe.example": { ...base, status: "legacy" },
        "masks.example": {
          ...base,
          matchApex: false,
          subdomains: { mode: "allowed", maxDepth: 1 },
          fieldSources: { matchApex: ["guide"], subdomains: ["guide"] },
        },
      },
    };
    fs.writeFileSync(path.join(source, "gmail.json"), JSON.stringify(p));
    generate(source, out);
    const api = await import(pathToFileURL(path.join(out, "index.js")).href);
    checkFlatExports(out, api);
    assert.equal(api.isKnownDomain("masks.example"), false);
    assert.equal(api.isKnownDomain("alias.masks.example"), true);
    assert.equal(api.lookup("x.y.parent.example").kind, "mailbox");
    for (const name of [
      "x.child.parent.example",
      "a-b.parent.example",
      "x.y.z.parent.example",
    ])
      assert.equal(api.lookup(name).kind, "unknown");
    for (const name of ["retired.example", "child.parent.example"])
      assert.equal(
        api.evaluatePolicy(`sample@${name}`, { policy: "open" }),
        "deny",
      );
    for (const policy of ["balanced", "open"])
      assert.equal(
        api.evaluatePolicy("test@maybe.example", { policy }),
        "review",
      );
    for (const policy of [undefined, "strict", "STRICT", "typo", 1]) {
      for (const domain of ["maybe.example", "unregistered.example"])
        assert.equal(api.evaluatePolicy(`test@${domain}`, { policy }), "deny");
    }
    assert.deepEqual(
      fs.readFileSync(path.join(out, "data/allowlist.txt"), "utf8"),
      "parent.example\n",
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("local-language sources and published provider domain selections", () => {
  for (const [domain, id] of Object.entries({
    "terra.com.br": "terra",
    "ms1.hinet.net": "hinet",
    "naver.com": "naver",
    "foxmail.com": "qq-mail",
    "163.com": "netease",
    "docomo.ne.jp": "docomo",
    "rediffmail.com": "rediff",
    "webmail.co.za": "webmail-za",
    "xtra.co.nz": "xtra",
    "fastmail.co.uk": "fastmail",
  }))
    assert.equal(lookup(domain).providerId, id);
  assert.equal(normalize("john+work@fastmail.com"), "john@fastmail.com");
  assert.equal(lookup("mail.user.fastmail.com").kind, "unknown");
  assert.equal(lookup("ms987.hinet.net").kind, "unknown");
});
