import { domains, providers } from "./registry.js";
import { address, domainName } from "./input.js";
import type { Result } from "./types.js";
export function getProvider(id: string) {
  return Object.hasOwn(providers, id)
    ? structuredClone(providers[id])
    : undefined;
}
export function lookup(input: string): Result {
  const domain = domainName(input);
  if (!domain) return { kind: "invalid" };
  const labels = domain.split(".");
  for (let depth = 0; depth < labels.length - 1; depth++) {
    const matchedDomain = labels.slice(depth).join(".");
    const record = domains[matchedDomain];
    if (!record) continue;
    if (
      depth === 0
        ? record.matchApex === false
        : record.subdomains?.mode !== "allowed" ||
          depth > record.subdomains.maxDepth ||
          (record.subdomains.labelPattern === "alphanumeric" &&
            labels.slice(0, depth).some((label) => !/^[a-z0-9]+$/.test(label)))
    )
      break;
    const serviceType =
      record.serviceType ??
      providers[record.providerId]?.serviceType ??
      "unknown";
    return {
      kind:
        serviceType === "forwarding" || serviceType === "mailbox"
          ? serviceType
          : "other",
      domain,
      matchedDomain,
      serviceType,
      subdomain: depth > 0,
      providerId: record.providerId,
      metadata: structuredClone(record),
    };
  }
  return { kind: "unknown", domain };
}
export function classify(input: string): Result {
  const parsed = address(input);
  return parsed ? lookup(parsed.domain) : { kind: "invalid" };
}
export function isKnownDomain(input: string) {
  const result = lookup(input);
  return "providerId" in result;
}
