import fs from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { pathToFileURL } from "node:url";
import Ajv from "ajv";
import { domainName } from "../src/input.ts";

import { visit } from "jsonc-parser";

export function parseRecord(text) {
  const record = JSON.parse(text);
  const stack = [];
  visit(text, {
    onObjectBegin() {
      stack.push(new Set());
    },
    onObjectEnd() {
      stack.pop();
    },
    onObjectProperty(key) {
      const keys = stack.at(-1);
      if (keys.has(key)) throw new Error(`duplicate JSON key ${key}`);
      keys.add(key);
    },
  });
  return record;
}
const read = (file) => parseRecord(fs.readFileSync(file, "utf8"));
const schema = read(
  new URL("../schemas/provider.schema.json", import.meta.url),
);
const check = new Ajv({ ownProperties: true }).compile(schema);
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, canonical(value[k])]),
    );
  return value;
}
export function compile(records) {
  const providers = Object.create(null),
    domains = Object.create(null);
  assert(records.length > 0, "registry must contain reviewed records");
  for (const p of records) {
    assert(check(p), JSON.stringify(check.errors));
    assert(!providers[p.id], `duplicate provider ${p.id}`);
    for (const value of [
      p.website,
      ...Object.values(p.sources).map((source) => source.url),
    ]) {
      const url = new URL(value);
      assert(
        url.protocol === "https:" && !url.username && !url.password,
        "invalid public source URL",
      );
    }
    const { domains: entries, ...metadata } = p;
    providers[p.id] = metadata;
    for (const [name, d] of Object.entries(entries)) {
      assert(domainName(name) === name, `invalid domain ${name}`);
      assert(!domains[name], `duplicate domain ${name}`);
      assert(
        d.sources.every((id) => Object.hasOwn(p.sources, id)),
        `unknown evidence ${name}`,
      );
      const requiredFields = Object.keys(d.normalization ?? {}).map(
        (key) => `normalization.${key}`,
      );
      if (d.subdomains) requiredFields.push("subdomains");
      if (d.matchApex === false) requiredFields.push("matchApex");
      for (const field of requiredFields) {
        assert(
          Object.hasOwn(d.fieldSources ?? {}, field),
          `missing field evidence for ${name}: ${field}`,
        );
      }
      for (const [field, ids] of Object.entries(d.fieldSources ?? {})) {
        assert(
          field
            .split(".")
            .reduce(
              (v, k) => (v && Object.hasOwn(v, k) ? v[k] : undefined),
              d,
            ) !== undefined && ids.every((id) => d.sources.includes(id)),
          `invalid field evidence ${field}`,
        );
      }
      const date = new Date(`${d.verifiedOn}T00:00:00Z`);
      assert(
        !Number.isNaN(date.getTime()) &&
          date.toISOString().startsWith(d.verifiedOn),
        "invalid review date",
      );
      assert(
        d.matchApex !== false || d.subdomains?.mode === "allowed",
        `unmatchable record ${name}`,
      );
      domains[name] = { ...d, providerId: p.id };
    }
  }
  for (const [name, d] of Object.entries(domains)) {
    const { canonicalDomain: target, ...aliasRules } = d.normalization ?? {};
    if (target) {
      assert(
        target !== name &&
          domains[target]?.providerId === d.providerId &&
          domains[target].matchApex !== false &&
          !domains[target].normalization?.canonicalDomain,
        `invalid canonical domain ${target}`,
      );
      assert(
        isDeepStrictEqual(aliasRules, domains[target].normalization ?? {}),
        `normalization mismatch between ${name} and ${target}`,
      );
    }
  }
  return canonical({ providers, domains });
}
export function generate(source = "data/providers", out = "dist") {
  const records = fs
    .readdirSync(source)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => {
      const p = read(path.join(source, f));
      assert(f === `${p.id}.json`, "filename must match provider id");
      return p;
    });
  const { providers, domains } = compile(records);
  if (!out) return;
  const data = path.join(out, "data");
  fs.mkdirSync(data, { recursive: true });
  const write = (file, s) => fs.writeFileSync(path.join(data, file), s);
  for (const [file, v] of Object.entries({ providers, domains }))
    write(`${file}.json`, `${JSON.stringify(v, null, 2)}\n`);
  const eligible = Object.entries(domains).filter(
    ([, d]) =>
      d.matchApex !== false &&
      (d.status === "active" || d.existingAddresses === true) &&
      d.status !== "inactive" &&
      d.existingAddresses !== false &&
      ["mailbox", "forwarding", "hybrid"].includes(
        d.serviceType ?? providers[d.providerId].serviceType,
      ),
  );
  write("allowlist.txt", eligible.map(([name]) => `${name}\n`).join(""));
  write(
    "allowlist.csv",
    `domain,providerId,serviceType,status\n${eligible.map(([name, d]) => `${[name, d.providerId, d.serviceType ?? providers[d.providerId].serviceType, d.status].join(",")}\n`).join("")}`,
  );
  fs.writeFileSync(
    path.join(out, "registry.js"),
    ["providers", "domains"]
      .map(
        (name) =>
          `import ${name}Data from "./data/${name}.json" with {type:"json"};\nexport const ${name}=structuredClone(${name}Data);\n`,
      )
      .join(""),
  );
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  generate(undefined, process.argv.includes("--validate") ? null : "dist");
