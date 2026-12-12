import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

function runNpm(args, cwd) {
  const cli = process.env.npm_execpath;
  const options = { cwd, encoding: "utf8" };
  if (cli) return execFileSync(process.execPath, [cli, ...args], options);
  if (process.platform === "win32") {
    const bundled = path.join(
      path.dirname(process.execPath),
      "node_modules/npm/bin/npm-cli.js",
    );
    return execFileSync(process.execPath, [bundled, ...args], options);
  }
  return execFileSync("npm", args, options);
}

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mail-package-"));
try {
  const [pack] = JSON.parse(
    runNpm(["pack", "--ignore-scripts", "--pack-destination", dir, "--json"]),
  );
  const expected = [
    "LICENSE",
    "data/LICENSE",
    "schemas/provider.schema.json",
    "dist/index.d.ts",
    "dist/data/providers.json",
    "dist/data/domains.json",
    "dist/data/allowlist.csv",
    "dist/data/allowlist.txt",
  ];
  const files = new Set(pack.files.map((f) => f.path));
  for (const name of expected) assert(files.has(name), name);
  assert.equal(pack.bundled.length, 0);
  const manifest = JSON.parse(fs.readFileSync("package.json", "utf8"));
  assert.equal(Object.keys(manifest.dependencies ?? {}).length, 0);
  fs.writeFileSync(
    path.join(dir, "package.json"),
    '{"type":"module","private":true}',
  );
  runNpm(
    [
      "install",
      "--offline",
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      `./${pack.filename}`,
    ],
    dir,
  );
  const probe = `import assert from "node:assert/strict";
 import {classify} from "email-provider-allowlist";
 import domains from "email-provider-allowlist/data/domains.json" with {type:"json"};
 assert.equal(classify("u@gmail.com").providerId,domains["gmail.com"].providerId);`;
  execFileSync(process.execPath, ["--input-type=module", "-e", probe], {
    cwd: dir,
  });
  fs.writeFileSync(
    path.join(dir, "consumer.ts"),
    `
import {classify, type Provider, type Result, type ServiceType} from "email-provider-allowlist";
const result: Result=classify("sample@gmail.com");
const service: ServiceType | undefined="serviceType" in result ? result.serviceType : undefined;
void service;
type EvidenceType = Provider["sources"][string]["type"];
const evidence: Record<EvidenceType, true> = {
  official_documentation: true, official_website: true, official_signup: true,
  official_code: true, independent: true
};
// @ts-expect-error Unsupported source types must fail at compile time.
const unsupported: EvidenceType = "unverified";
`,
  );
  execFileSync(
    process.execPath,
    [
      path.resolve("node_modules/typescript/bin/tsc"),
      "--noEmit",
      "--strict",
      "--module",
      "NodeNext",
      "--target",
      "ES2022",
      "consumer.ts",
    ],
    { cwd: dir },
  );
  console.log(
    pack.filename,
    pack.size,
    "bytes packed,",
    pack.unpackedSize,
    "bytes unpacked",
  );
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
