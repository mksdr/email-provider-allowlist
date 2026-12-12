# Contributing

1. Check existing IDs, domains and RESEARCH.md. Read the relevant official passage and DATA_POLICY.md. For regional providers, include a short English explanation of local-language evidence.
2. Edit the matching file in data/providers, or create a file named after a new stable provider ID. Add sources and tie domain facts to them. State what remains unknown. A correction should describe both the former claim and the evidence for the replacement.
3. Run `npm ci` with Node 24. Use `npm run validate` for schema and semantic checks, `npm run generate` to inspect the sorted output, and `npm run build` for ESM and declarations.
4. Add regression cases for changed behavior, especially normalization collisions and near-miss domains. Run `npm run format` followed by `npm run check`. Inspect the actual package with `npm pack --dry-run`.
5. In the PR, list affected providers and sources, actual verification dates, changes to flat exports, and policy or normalization impact. Never include private addresses or credentials.

Pull request checks compare all TXT and CSV entries with the default policy and lookup metadata. The comparison job checks that Windows and Linux generate identical registry files. Use its Actions summary for current provider, domain rule and exact-domain counts.

Monthly maintenance produces DNS/MX, NS, source-link and outdated-dependency reports and opens a review issue. Compare successive reports and follow up manually on possible ownership or source changes. Assess regional leads alongside these checks. Evidence changes go through normal review.

## Release

Update the version and lockfile together, summarize changes in CHANGELOG.md, and run the full checks from a clean checkout. With owner approval, use a matching v-version tag. Manual dispatch builds the package and standalone artifacts. Publishing requires explicitly selecting publish on a version tag. Configure a protected GitHub release environment and the npm trusted publisher for this repository and release.yml before publication. The publish job uses OIDC and provenance. No long-lived npm token is required. If publication partly succeeds, check the exact version and asset hashes before completing the missing destination.
