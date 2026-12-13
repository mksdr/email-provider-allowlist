# Changelog

## 0.1.0 — Unreleased

- Add 15 exact mailbox domains across Kakao Mail, Daum, Nate, Yahoo Mail, Zoho Mail, Yandex Mail, GMX and HEY to the default allowlist and both flat exports. These include the usable legacy domains yahoo.co.uk and yahoo.fr. Retain lycos.co.kr as inactive history in JSON because Nate ended mail delivery. Normalization is unchanged.
- Validate website and source URLs against the maintenance URL rules. Restrict field citations to facts present in the domain record.
- Check flat exports against the default policy and lookup metadata. Compare Windows and Linux registry files on pull requests and report current counts.
- Run registry and package checks on Windows and Linux. Use LF checkouts so Git line-ending settings do not affect formatting checks.
- Report HTTPS timeouts as `TimeoutError` and retain descriptive network error codes in maintenance reports.
- Apply strict defaults to uncertain registered domains when JavaScript callers pass an unrecognized policy.
- Recognize Firefox Relay masks at mozmail.com in lookup, strict policy and both flat exports. Custom masks still match one subdomain level.
- Validate encoded IDN labels against the Unicode input rules and require a canonical IDNA round trip. Apply DNS and address byte limits after conversion so equivalent decomposed and composed domains match the same policy entries.
- Trim surrounding whitespace in policy lists so CRLF-delimited block entries take effect. Reject canonical aliases with inconsistent local-part rules to keep normalization idempotent.
- Restrict maintenance link checks to public HTTPS destinations on each redirect and preserve network error codes for review.
- Opt-in normalization strips plus tags at systemli.org while preserving dots and letter case in the base local part.
- Require field-specific citations for normalization options, subdomain policies and subdomain-only matching. Opt-in normalization now removes plus tags on proton.me, protonmail.com and pm.me.
- Use evaluatePolicy for three-way decisions and isAllowed for boolean checks. Include SimpleLogin aliases issued directly at aleeas.com in exact-domain exports.
- Introduced independently reviewed provider records and field-specific evidence, a draft-07 schema and deterministic JSON, CSV and text exports.
- Added offline ESM lookup, classification, configurable policies and explicit duplicate-hint normalization. Subdomain-only records allow documented child patterns without allowing the base address domain.
- Scoped Apple relay classification to evidenced domains and identified the shared iCloud domain as hybrid. Historical me.com and mac.com remain eligible based on continued use.
- Added validation, local tarball installation tests, review workflows and manually dispatched release preparation. The existing code license remains MIT. The independent dataset is dedicated under CC0.
