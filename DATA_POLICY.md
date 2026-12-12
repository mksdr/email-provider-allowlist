# Data policy

## Inclusion

Record an operated service when public evidence identifies the domain as an address supplied to users and describes its purpose. The word legitimate denotes a documented service, including invite-only and paid services. Hosting websites, employee contact addresses, MX records and matching brand names alone are insufficient. Custom enterprise, personal and school domains are generally outside the collection. Multiple domains of one service can have different issuance and delivery histories.

Mailbox services store messages. Forwarders route them to another destination. An alias supplies an alternate address and can be long lived, revocable and privacy preserving. A temporary inbox designed to expire is disposable. Record a disposable type only with explicit evidence. Never infer it from forwarding, encryption, aliases or an unfamiliar domain. Policy decisions belong to consumers.

## Evidence and dates

Use HTTPS URLs with a DNS name, the default port and no credentials for provider websites and evidence. Build validation checks the URL structure offline. Maintenance also checks the resolved addresses of evidence links before connecting.

Each `fieldSources` key must name a fact present in that domain record, such as `status`, `subdomains` or `normalization.stripPlusTag`. Paths cannot refer to `sources`, `fieldSources`, `verifiedOn`, array elements or properties of scalar values.

Read the relevant passage in an official help article, specification, website, announcement, signup screen or provider-maintained code, in that order of preference. Independent evidence can corroborate a finding. Record the URL and a short original explanation of what it supports. Avoid copied prose or imported lists. One unverified claim is enough to defer that claim. Keep investigation leads in RESEARCH.md outside the build input. Do not import another database without a redistribution, attribution, database-rights and license review.

Each provider has a source dictionary. Each domain cites one or more local IDs. Use fieldSources for every declared normalization option (including false values), every explicit subdomains policy, and matchApex when false. Each mapping must cite at least one ID from that domain’s sources. A single document can support multiple fields. Build validation checks the references and requires aliases and their canonical domains to declare identical local-part normalization flags. Reviewers check that the cited passages support the claims. A provider-level source note must identify the facts it supports. An omitted `newAddresses`, `existingAddresses` or normalization flag indicates uncertainty, as does an `unknown` enum value. An explicit false for these flags records verified non-support. Regions describe a documented target market using ISO 3166-1 alpha-2 codes where possible. Headquarters, domain suffix or language alone cannot establish a market.

Set verifiedOn to the actual date a reviewer inspected the evidence. Reformatting, HTTP success, DNS checks and rebuilds do not renew that date. A domain inherits the provider’s service type unless evidence supports a domain-specific `serviceType` override. Other domain facts apply only to that record. An omitted `matchApex` defaults to true. For subdomain-only evidence set it to false. Subdomain rules match DNS labels up to the documented depth. The most specific explicit record (the input domain or its closest recorded ancestor) decides the result. If it denies the match, lookup stops without trying a broader parent. Silence about subdomains leaves them unmatched.

## Corrections, retirement and ownership changes

Open an evidence-backed issue for errors, expired domains, transfers or disputed normalization. Give the exact record, observed behavior, dates and source. Remove personal mailbox details. A maintainer checks the source, narrows or withdraws unsupported rules, updates tests and records consumer impact in the changelog. For a suspected takeover investigate provider notices, registration changes, nameservers and MX history. A new registrant requires a fresh inclusion review. Withdraw prior positive matching if the old affiliation is disproved. Never delete a domain solely because one probe failed.

Mark continued use after closed issuance as legacy with existingAddresses true and newAddresses false when documented. Preserve inactive history in JSON when attribution is useful, exclude it from default allow decisions and flat exports, and avoid routing new users to a retired service. Under uncertainty record unknown or move the entry to research pending corroboration. Re-review normalization on ownership or routing changes.

The dataset identifies publicly documented address services. It assigns no safety score and offers no warranty of address ownership, existence, deliverability, identity, coverage or abuse prevention.

For a provider with a documented character restriction on user subdomains, labelPattern can require alphanumeric labels at every matched level. The default permits any valid DNS label under the same depth limit. The schema offers fixed patterns so untrusted regular expressions never run on input.
