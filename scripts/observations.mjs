import dns from "node:dns";
import { get } from "node:https";
import { BlockList, isIP } from "node:net";
import { domainName } from "../src/input.ts";

export async function observe(work) {
  try {
    return await work();
  } catch (error) {
    const cause = error?.cause;
    const review = [
      cause?.code,
      cause instanceof DOMException ? cause.name : undefined,
      error?.code,
      error?.name,
    ].find((value) => typeof value === "string" && value.trim());
    return { review: review ?? "UnknownError" };
  }
}

// Exclude special-use IPv4 networks and Azure's platform virtual IP.
const excluded = new BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["168.63.129.16", 32],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 3],
])
  excluded.addSubnet(address, prefix);

// Only global unicast IPv6, excluding protocol assignments, documentation
// and 6to4. This also rules out IPv4-mapped addresses and NAT64 prefixes.
const globalV6 = new BlockList();
globalV6.addSubnet("2000::", 3, "ipv6");
excluded.addSubnet("2001::", 23, "ipv6");
excluded.addSubnet("2001:db8::", 32, "ipv6");
excluded.addSubnet("2002::", 16, "ipv6");
excluded.addSubnet("3fff::", 20, "ipv6");

function isPublic({ address }) {
  if (isIP(address) === 4) return !excluded.check(address);
  return globalV6.check(address, "ipv6") && !excluded.check(address, "ipv6");
}

function unsafeDestination() {
  return Object.assign(new Error("Unsafe evidence destination"), {
    code: "ERR_UNSAFE_DESTINATION",
  });
}

// Validate the exact DNS answers passed to the socket. A separate preflight
// followed by a fresh lookup would allow DNS rebinding.
function publicLookup(host, options, done) {
  dns.lookup(host, { ...options, all: true }, (error, answers) => {
    if (error) return done(error);
    if (!answers.length || !answers.every(isPublic))
      return done(unsafeDestination());
    if (options.all) return done(null, answers);
    done(null, answers[0].address, answers[0].family);
  });
}

function request(url, options) {
  return new Promise((resolve, reject) => {
    get(url, options, (response) => {
      resolve({
        status: response.statusCode,
        location: response.headers.location,
      });
      response.destroy();
    }).on("error", reject);
  });
}

export async function inspectLink(source, send = request) {
  let url = new URL(source);
  const signal = AbortSignal.timeout(12000);
  for (let redirects = 0; redirects <= 5; redirects++) {
    // IP literals bypass the socket lookup. Require DNS names on HTTPS.
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      !domainName(url.hostname)
    )
      throw unsafeDestination();
    const { status, location } = await send(url, {
      agent: false,
      lookup: publicLookup,
      signal,
    });
    if (!location || ![301, 302, 303, 307, 308].includes(status))
      return { status, finalURL: url.href };
    url = new URL(location, url);
  }
  throw Object.assign(new Error("Too many redirects"), {
    code: "ERR_TOO_MANY_REDIRECTS",
  });
}
