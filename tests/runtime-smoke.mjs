import {
  classify,
  getProvider,
  evaluatePolicy,
  isAllowed,
  lookup,
  normalize,
} from "../dist/index.js";
const checks = [
  isAllowed("example@aleeas.com") === true,
  classify("sample@duck.com").kind === "forwarding",
  lookup("例え.jp").kind === "unknown",
  lookup("sub.gmail.com").kind === "unknown",
  evaluatePolicy("example@school.example", { policy: "balanced" }) === "review",
  normalize("t.e.st+tag@gmail.com") === "test@gmail.com",
  getProvider("tuta")?.id === "tuta",
];
if (checks.includes(false)) throw new Error("Runtime smoke check failed");
