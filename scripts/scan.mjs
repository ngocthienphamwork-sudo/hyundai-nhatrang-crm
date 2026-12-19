import { execFileSync } from "node:child_process";
const git = (...a) =>
  execFileSync("git", a, { encoding: "utf8", maxBuffer: 16 * 1024 ** 2 });
const files = git("ls-files", "-z").split("\0").filter(Boolean);
let bad = 0;
for (const f of files) {
  const data = git("show", ":" + f);
  if (
    /(?:^|\/)(?:\.env(?!\.example$)|uploads\/|logs\/|backups\/|data\/|tools\/)|\.(?:png|jpe?g|pdf|xlsx|csv|zip|dump|pem|log|key|txt)$/i.test(
      f,
    ) ||
    /-----BEGIN (?:\w+ )?PRIVATE KEY|(?:gh[pousr]_|github_pat_|sk-[a-z]+-|AKIA|EAAB)[\w-]{14,}|postgres(?:ql)?:\/\/[^/]+:[^/]+@|(?:password|token|secret|api_key)\s*[:=]\s*['"][^'"\s]{8,}|[a-z0-9._+-]+@(?:gmail|yahoo|outlook)\.[a-z]+/i.test(
      data,
    )
  ) {
    console.error("Kiểm tra lại", f);
    bad++;
  }
}
console.log(files.length, "tệp •", bad, "cảnh báo bí mật theo mẫu");
if (bad) process.exit(1);
