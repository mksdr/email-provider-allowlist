import { domainName } from "../src/input.ts";

// This checks URL syntax only. The maintenance request also checks DNS answers.
export function isEvidenceURL(url) {
  return (
    url.protocol === "https:" &&
    !url.username &&
    !url.password &&
    !url.port &&
    domainName(url.hostname) !== null
  );
}

export function hasDomainFact(domain, field) {
  const keys = field.split(".");
  if (["sources", "fieldSources", "verifiedOn"].includes(keys[0])) return false;
  let value = domain;
  for (const key of keys) {
    if (
      value === null ||
      typeof value !== "object" ||
      Array.isArray(value) ||
      !Object.hasOwn(value, key)
    )
      return false;
    value = value[key];
  }
  return value !== undefined;
}
