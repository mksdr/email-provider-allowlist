import {
  classify,
  getProvider,
  evaluatePolicy,
  isAllowed,
  lookup,
  normalize,
} from "../dist/index.js";

function check(label, actual, expected) {
  if (actual !== expected)
    throw new Error(`${label}: expected ${expected}, got ${actual}`);
}

check("SimpleLogin alias", isAllowed("example@aleeas.com"), true);
check(
  "DuckDuckGo classification",
  classify("sample@duck.com").kind,
  "forwarding",
);
check("IDN lookup", lookup("例え.jp").kind, "unknown");
check("Encoded IDN", lookup("xn--r8jz45g.jp").domain, "xn--r8jz45g.jp");
check("Invalid Punycode", lookup("xn--z.fastmail.com").kind, "invalid");
check("Encoded joiner", isAllowed("test@xn--1ug.anonaddy.com"), false);
check("Firefox Relay mask", isAllowed("example12@mozmail.com"), true);
check("Gmail subdomain", lookup("sub.gmail.com").kind, "unknown");
check(
  "Balanced policy",
  evaluatePolicy("example@school.example", { policy: "balanced" }),
  "review",
);
check(
  "Gmail normalization",
  normalize("t.e.st+tag@gmail.com"),
  "test@gmail.com",
);
check("Provider lookup", getProvider("tuta")?.id, "tuta");
