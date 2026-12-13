# email-provider-allowlist

A curated, privacy-friendly registry of email providers with evidence for domain metadata, normalization rules and configurable allowlist policies. Applications can use the JSON directly or query it locally through a dependency-free TypeScript library.

A disposable-domain blocklist needs updates as new temporary services appear. This registry follows documented consumer mailbox and forwarding services. An unknown address may belong to a company, school, independent operator or private domain. Unknown does not mean unsafe. No coverage or spam-detection rate has been measured.

## Install and use

Build a local release from this checkout with Node 24 and npm. Install the resulting tarball in a consuming project.

```sh
npm ci
npm run check
npm pack
# In the consuming project
npm install /path/to/email-provider-allowlist-0.1.0.tgz
```

```js
import {
  lookup,
  classify,
  isKnownDomain,
  evaluatePolicy,
  isAllowed,
  normalize,
  getProvider,
} from "email-provider-allowlist";

lookup("gmail.com"); // includes providerId, matchedDomain and metadata
classify("sample@duck.com").kind; // "forwarding"
isKnownDomain("user.anonaddy.com"); // true
getProvider("proton-mail")?.name; // "Proton Mail"
normalize("h.e.l.l.o+test@gmail.com"); // "hello@gmail.com"
isAllowed("sample@aleeas.com"); // true
const decision = evaluatePolicy("student@school.example", {
  policy: "balanced",
});
if (decision === "review") {
  // Apply your own verification process.
}
```

`lookup` and `isKnownDomain` accept a domain. `classify`, `normalize`, `evaluatePolicy` and `isAllowed` accept a bare address. Classification returns `mailbox`, `forwarding`, `other`, `unknown` or `invalid`. For a known domain inspect `serviceType` to distinguish hybrid, disposable and unclassified services. A match identifies a documented domain pattern. Individual usernames and subdomains may be unassigned. A shared domain such as icloud.com can serve several address types. Provider lookup returns undefined for a missing ID.

## Policy decisions

`evaluatePolicy()` returns `"allow"`, `"deny"` or `"review"`. Use it when review needs a separate action. `isAllowed()` returns a boolean and is true only for an allow decision.

| Input                                | Strict (default) | Balanced | Open  |
| ------------------------------------ | ---------------- | -------- | ----- |
| Active mailbox or forwarding service | allow            | allow    | allow |
| Legacy address documented usable     | allow            | allow    | allow |
| Unknown domain                       | deny             | review   | allow |
| Invalid address                      | deny             | deny     | deny  |

Surrounding whitespace is trimmed from entries in both domain lists. After parsing, an exact `blockDomains` entry takes precedence over `allowDomains`. An explicit allow overrides service and status filters. The preset handles unregistered domains. For registered domains, `serviceTypes` can narrow the selection. Inactive or explicitly unusable records and known disposable services return deny. Active mailbox, forwarding and hybrid services qualify, as do records documenting continued use. Other uncertain records return deny under strict and review otherwise.

```js
import { evaluatePolicy } from "email-provider-allowlist";

evaluatePolicy("student@school.example", {
  policy: "balanced",
  allowDomains: ["school.example"],
  blockDomains: ["blocked.example"], // may come from a separate local list
  serviceTypes: ["mailbox", "hybrid", "forwarding"],
});
```

## Input and normalization

The parser handles one bare ASCII dot-atom local part (up to 64 bytes) and a multi-label DNS host. Domain case is folded. Each ASCII DNS label is at most 63 bytes, the host at most 253 and the mailbox at most 254 after IDNA conversion. The platform URL host algorithm converts international labels to ASCII without a request. The input profile rejects control characters, default-ignorable characters, compatibility spellings, IP literals, trailing dots, surrounding whitespace, quotes, display names, comments and non-ASCII local parts. Distinct internationalized labels receive distinct lookups where IDNA preserves that distinction. Check the ASCII form when reviewing lookalikes. This subset of the mailbox forms described in RFC 5321, RFC 5322 and RFC 6531 serves domain identification. Full RFC validation and EAI local parts are outside its scope.

An encoded `xn--` label must decode to an accepted Unicode label and convert back to the same lowercase ASCII label. Domain lists use the same checks as address lookup. A separate limit of 2,048 UTF-16 code units bounds the raw domain input before conversion and accommodates decomposed Unicode spellings.

Normalization is opt-in and returns null for invalid input. It preserves local-part case, plus tags and dots unless the matched exact domain has evidence for a transformation. Google Workspace and other custom domains get no consumer Gmail rules. Provider membership alone establishes no cross-domain equivalence. Preserve the original address and send mail to the verified original. Use the normalized value only as a duplicate hint. Rules can be incomplete or change. Automatic merges, authentication and account recovery require independent proof of ownership.

## Standalone data

`npm run generate` produces the following UTF-8 files in `dist/data/`. The npm package exports them under `email-provider-allowlist/data/*`. Load the files with a JSON or CSV reader in any language.

```python
import json
from pathlib import Path
data = Path("dist/data")
domains = json.loads((data / "domains.json").read_text(encoding="utf-8"))
providers = json.loads((data / "providers.json").read_text(encoding="utf-8"))
record = domains["gmail.com"]
provider = providers[record["providerId"]]
print(provider["name"], provider["sources"][record["sources"][0]]["url"])
```

- **domains.json** indexes all reviewed rules, including historical and subdomain-only records.
- **providers.json** indexes provider metadata and source notes by ID. Join with domains on providerId.
- **allowlist.txt** contains exact domains eligible under the default strict policy. **allowlist.csv** adds providerId, effective serviceType and status. Both omit wildcard expansion, inactive records and bases verified only for subdomain use. A usable legacy domain can appear in either.
- **schemas/provider.schema.json** validates authoring records. Each provider owns its domain map. Sorted keys, fixed UTF-8 serialization and no build timestamp keep the output reproducible. Generated files ship with release artifacts and npm. Git tracks the reviewable originals.

An `active` status describes current service. To check whether a provider issues new addresses, read `newAddresses` in **domains.json**. An omitted flag means issuance is unknown.

## Runtime support

Node 24.22.3 ran the test suite and imported a locally installed npm tarball offline. Bun 1.4.5, Deno 2.9.6 and Chromium 156 ran the ESM API smoke test. These are the tested versions and scope. Browser use requires serving the JS and JSON modules together with appropriate MIME types, or a bundler supporting JSON import attributes. The package has no external runtime dependencies or CommonJS-specific build.

## Maintenance, privacy and licensing

Evidence-first review accepts local-language sources. Alias and forwarding services qualify on equal terms with mailboxes. The bundled registry works offline. The library performs no DNS, SMTP, tracking or telemetry. Domain affiliation gives no guarantee of address existence, delivery, identity, trustworthiness or intent.

Start with the [contribution guide](CONTRIBUTING.md), [data policy](DATA_POLICY.md), [research notes](RESEARCH.md) and [security policy](SECURITY.md). Original code and documentation use the existing [MIT license](LICENSE). Independently compiled data, including its generated representations, use [CC0 1.0](data/LICENSE). Source websites retain their own rights.
