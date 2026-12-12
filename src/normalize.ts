import { address } from "./input.js";
import { lookup } from "./lookup.js";
export function normalize(input: string): string | null {
  const parsed = address(input);
  if (!parsed) return null;
  const match = lookup(parsed.domain);
  // Parent rules only establish service affiliation of a subdomain.
  const rules =
    "metadata" in match && !match.subdomain
      ? match.metadata.normalization
      : undefined;
  let { local } = parsed;
  if (rules?.stripPlusTag && local.indexOf("+") > 0)
    local = local.slice(0, local.indexOf("+"));
  if (rules?.ignoreDots) local = local.replaceAll(".", "");
  if (rules?.lowercaseLocalPart) local = local.toLowerCase();
  const normalized = `${local}@${rules?.canonicalDomain ?? parsed.domain}`;
  return address(normalized) ? normalized : `${parsed.local}@${parsed.domain}`;
}
