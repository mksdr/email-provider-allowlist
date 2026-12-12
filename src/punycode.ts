// RFC 3492 sections 5, 6.1 and 6.2. Browser URL implementations provide ToASCII
// but no portable way to inspect the Unicode text of an existing A-label.
function adapt(delta: number, size: number, first: boolean) {
  delta = Math.floor(delta / (first ? 700 : 2));
  delta += Math.floor(delta / size);
  let k = 0;
  while (delta > 455) {
    delta = Math.floor(delta / 35);
    k += 36;
  }
  return k + Math.floor((36 * delta) / (delta + 38));
}

// The caller has already checked the lowercase DNS alphabet and 63-byte limit.
export function decodePunycode(payload: string): string | null {
  const delimiter = payload.lastIndexOf("-");
  if (delimiter === 0 || delimiter === payload.length - 1) return null;
  const output = delimiter < 0 ? [] : payload.slice(0, delimiter).split("");
  let cursor = delimiter + 1;
  let codePoint = 128;
  let bias = 72;
  let index = 0;
  while (cursor < payload.length) {
    // Read a variable-length integer giving the next insertion delta.
    const previous = index;
    let weight = 1;
    for (let k = 36; ; k += 36) {
      if (cursor >= payload.length) return null;
      const digit = "abcdefghijklmnopqrstuvwxyz0123456789".indexOf(
        payload.charAt(cursor++),
      );
      if (digit < 0) return null;
      index += digit * weight;
      if (!Number.isSafeInteger(index)) return null;
      const threshold = Math.min(26, Math.max(1, k - bias));
      if (digit < threshold) break;
      weight *= 36 - threshold;
    }
    const size = output.length + 1;
    bias = adapt(index - previous, size, previous === 0);
    codePoint += Math.floor(index / size);
    if (codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff))
      return null;
    index %= size;
    output.splice(index, 0, String.fromCodePoint(codePoint));
    index++;
  }
  return output.join("");
}
