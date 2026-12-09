# Maintaining email-provider-allowlist

The primary deliverable is a language-independent, evidence-based registry of mailbox and forwarding services. Respect privacy-preserving aliases, invite-only services and non-English sources. Keep policy separate from facts. Unknown domains can be legitimate.

## Repository map

- data/providers/*.json is the single source of truth. Each filename matches its stable provider ID. data/LICENSE covers the independent factual compilation.
- schemas/provider.schema.json describes the closed authoring format. scripts/build.mjs checks duplicate JSON keys, schema, canonical DNS spelling, evidence references, dates, uniqueness and canonical-domain targets before generating any data. Parent nesting creates providerId during compilation.
- src contains the ESM API, shared input profile and public types. scripts contains build, package and maintenance tools. tests contains API, integrity, packaging-related and compatibility checks.
- dist is generated and ignored. Workflows under .github perform CI, monthly human review and explicit release preparation. RESEARCH.md tracks unresolved leads.

## Working rules

Use strict TypeScript, small functions, UTF-8 and zero runtime dependencies. Development uses Node 24. Run npm ci, npm run validate, npm run build and npm run check. Format source files with npm run format. Use npm pack to inspect a distributable. Browser and alternative runtime smoke assertions are in tests/runtime-smoke.mjs.

Only add a domain after reading evidence of user address use. Record exactly what each source supports. Never guess domains, fabricate citations, advance verification dates without checking, weaken validation to make tests pass, or classify unknown domains as malicious. Do not collect personal information, contact user addresses, add tracking or introduce unnecessary dependencies. Never edit generated files. Preserve independently documented local-part case, dots, tag semantics and domain distinctions. For new normalization rules, test potential collisions as well as positive cases. Record significant design changes and reasons in the changelog or README.

Scheduled checks report leads for human review. Changes require evidence and review. Never publish a package, push commits, create releases or change remote state without explicit owner approval. Preserve the existing MIT license and history. Use mksdr <git@mksdr.bid> for new project commits.

The parser supports a restricted bare mailbox form, with IDN domains and ASCII local parts. The registry cannot prove ownership, deliverability, safety, coverage or user identity. It has uneven regional coverage. See DATA_POLICY.md and RESEARCH.md before broadening any match.
