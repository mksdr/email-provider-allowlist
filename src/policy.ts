import { classify } from "./lookup.js";
import { domainName } from "./input.js";
import type { ServiceType } from "./types.js";
export interface Options {
  policy?: "strict" | "balanced" | "open";
  allowDomains?: readonly string[];
  blockDomains?: readonly string[];
  serviceTypes?: readonly ServiceType[];
}
export function evaluatePolicy(
  input: string,
  options: Options = {},
): "allow" | "deny" | "review" {
  const r = classify(input);
  if (r.kind === "invalid") return "deny";
  const matches = (items?: readonly string[]) =>
    items?.some(
      (item) =>
        typeof item === "string" && domainName(item.trim()) === r.domain,
    );
  if (matches(options.blockDomains)) return "deny";
  if (matches(options.allowDomains)) return "allow";
  if (r.kind === "unknown")
    return options.policy === "open"
      ? "allow"
      : options.policy === "balanced"
        ? "review"
        : "deny";
  if (options.serviceTypes && !options.serviceTypes.includes(r.serviceType))
    return "deny";
  if (
    r.metadata.status === "inactive" ||
    r.metadata.existingAddresses === false ||
    r.serviceType === "disposable"
  )
    return "deny";
  if (
    (r.metadata.status === "active" || r.metadata.existingAddresses === true) &&
    r.serviceType !== "unknown"
  )
    return "allow";
  return options.policy === "balanced" || options.policy === "open"
    ? "review"
    : "deny";
}

export function isAllowed(input: string, options?: Options): boolean {
  return evaluatePolicy(input, options) === "allow";
}
