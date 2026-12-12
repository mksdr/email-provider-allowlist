// Scheduled and manual observations, limited to public registry domains and evidence.
import { Resolver } from "node:dns/promises";
import fs from "node:fs";
import { inspectLink, observe } from "./observations.mjs";
const resolver = new Resolver({ timeout: 2500, tries: 2 });
const load = (name) =>
  JSON.parse(
    fs.readFileSync(new URL(`../dist/data/${name}.json`, import.meta.url)),
  );
const domains = load("domains"),
  providers = load("providers");
const observed = { date: new Date().toISOString(), dns: {}, links: {} };
const names = Object.keys(domains);
for (let i = 0; i < names.length; i += 8) {
  await Promise.all(
    names.slice(i, i + 8).map(async (name) => {
      const [mx, ns] = await Promise.all([
        observe(() => resolver.resolveMx(name)),
        observe(() => resolver.resolveNs(name)),
      ]);
      observed.dns[name] = { mx, ns };
    }),
  );
}
const urls = new Set(
  Object.values(providers).flatMap((p) =>
    Object.values(p.sources).map((s) => s.url),
  ),
);
for (const url of urls)
  observed.links[url] = await observe(() => inspectLink(url));
console.log(JSON.stringify(observed, null, 2));
