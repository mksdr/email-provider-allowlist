import {
  classify,
  getProvider,
  isAllowed,
  lookup,
  normalize,
} from "../dist/index.js";
const checks = [
  classify("sample@duck.com").kind === "forwarding",
  lookup("例え.jp").kind === "unknown",
  lookup("sub.gmail.com").kind === "unknown",
  isAllowed("example@school.example", { policy: "balanced" }) === "review",
  normalize("t.e.st+tag@gmail.com") === "test@gmail.com",
  getProvider("tuta")?.id === "tuta",
];
if (checks.includes(false)) throw new Error("Runtime smoke check failed");
