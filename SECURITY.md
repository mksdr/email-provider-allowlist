# Security and privacy

Report vulnerabilities privately to email_allowlist@mksdr.bid. Describe the version, affected behavior and a minimal synthetic input. Use a public correction issue for ordinary metadata errors. Remove personal addresses, tokens and message contents from reports.

Domain confusion, normalization collisions, changes of ownership and misleading evidence can cause incorrect access decisions. Check the original address through your own verification flow. Keep the original for delivery and recovery. International domains display more safely in ASCII during review.

The runtime reads packaged data locally. The maintenance workflow runs monthly and can also be started manually. It queries DNS for registry domains, visits public evidence URLs and checks dependency versions against the npm registry with `npm outdated`. No user addresses, analytics, SMTP probes or background updates are part of the library.
