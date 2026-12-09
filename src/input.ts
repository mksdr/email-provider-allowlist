// Restrict DNS input before invoking URL's IDNA algorithm. URL also accepts
// paths, escaped hosts, abbreviated IPv4 and compatibility characters.
export function domainName(input: unknown): string | null {
  if (
    typeof input !== "string" ||
    input.length > 253 ||
    /\p{Default_Ignorable_Code_Point}/u.test(input) ||
    /[^\p{L}\p{N}\p{M}.-]/u.test(input) ||
    input.normalize("NFKC") !== input.normalize("NFC")
  )
    return null;
  const labels = input.split(".");
  if (
    labels.length < 2 ||
    labels.some((s) => !s || s.startsWith("-") || s.endsWith("-"))
  )
    return null;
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
          (/\P{ASCII}/u.test(labels[i] ?? "") && !s.startsWith("xn--")),
      )
    )
      return null;
    return host;
  } catch {
    return null;
  }
}
export function address(input: unknown) {
  if (typeof input !== "string" || input.length > 320) return null;
  const parts = input.split("@");
  const local = parts[0];
  if (
    parts.length !== 2 ||
    !local ||
    local.length > 64 ||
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
