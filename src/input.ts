import { decodePunycode } from "./punycode.ts";

// Bound work on raw UTF-16, allowing room for decomposed international labels.
// DNS and mailbox byte limits apply to the ASCII form below.
const maxDomainInput = 2048;
const maxLocal = 64;

function validSpelling(input: string) {
  return (
    !/\p{Default_Ignorable_Code_Point}/u.test(input) &&
    !/[^\p{L}\p{N}\p{M}.-]/u.test(input) &&
    input.normalize("NFKC") === input.normalize("NFC")
  );
}

function validLabelEdges(label: string) {
  return label.length > 0 && !label.startsWith("-") && !label.endsWith("-");
}

// URL can pass through ASCII xn-- labels without validating their payload.
// Require the same input profile and a canonical IDNA round trip.
function validALabel(label: string) {
  const decoded = decodePunycode(label.slice(4));
  return (
    decoded !== null &&
    validLabelEdges(decoded) &&
    validSpelling(decoded) &&
    new URL(`http://${decoded}.example`).hostname === `${label}.example`
  );
}

export function domainName(input: unknown): string | null {
  if (
    typeof input !== "string" ||
    input.length > maxDomainInput ||
    !validSpelling(input)
  )
    return null;
  const labels = input.split(".");
  if (labels.length < 2 || !labels.every(validLabelEdges)) return null;
  try {
    const host = new URL(`http://${input}`).hostname;
    const ascii = host.split(".");
    if (
      host.length > 253 ||
      /^\d+$/.test(ascii.at(-1) ?? "") ||
      ascii.length !== labels.length
    )
      return null;
    if (
      ascii.some(
        (s, i) =>
          !s ||
          s.length > 63 ||
          !/^[a-z0-9-]+$/.test(s) ||
          (s.startsWith("xn--")
            ? !validALabel(s)
            : /\P{ASCII}/u.test(labels[i] ?? "")),
      )
    )
      return null;
    return host;
  } catch {
    return null;
  }
}
export function address(input: unknown) {
  if (typeof input !== "string" || input.length > maxLocal + 1 + maxDomainInput)
    return null;
  const parts = input.split("@");
  const local = parts[0];
  if (
    parts.length !== 2 ||
    !local ||
    local.length > maxLocal ||
    /[^a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]/.test(local) ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..")
  )
    return null;
  const domain = domainName(parts[1]);
  return domain && local.length + domain.length + 1 <= 254
    ? { local, domain }
    : null;
}
