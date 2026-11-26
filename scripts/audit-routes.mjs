import fs from "node:fs";
import path from "node:path";

const SKIP = new Set(["node_modules", ".next", ".git", "generated"]);
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx|js|jsx|mjs)$/.test(e.name)) files.push(p);
  }
})(process.cwd());

const rel = (p) => path.relative(process.cwd(), p).replace(/\\/g, "/");
const read = (p) => fs.readFileSync(p, "utf8");
const grep = (re, title, skipDirs = []) => {
  console.log(`\n== ${title} ==`);
  for (const f of files) {
    if (skipDirs.some((d) => rel(f).startsWith(d))) continue;
    read(f)
      .split("\n")
      .forEach((l, i) => {
        if (re.test(l)) console.log(`${rel(f)}:${i + 1}  ${l.trim()}`);
      });
  }
};

console.log("== API ROUTES: file | methods | requireAdmin | getSession ==");
for (const f of files.filter((f) => /[\\/]route\.(ts|js)$/.test(f))) {
  const c = read(f);
  const methods = new Set();
  for (const line of c.split("\n"))
    if (/^\s*export\b/.test(line))
      for (const m of line.matchAll(/\b(GET|POST|PUT|PATCH|DELETE)\b/g))
        methods.add(m[1]);
  console.log(
    `${rel(f)} | ${[...methods].join(",") || "-"} | admin:${/requireAdmin/.test(c)} | session:${/getSession/.test(c)}`,
  );
}

console.log("\n== SERVER ACTIONS ==");
for (const f of files)
  if (/^\s*["']use server["']/m.test(read(f))) console.log(rel(f));

grep(
  /authClient\.(admin|updateUser|changePassword|changeEmail|deleteUser|setPassword|revokeSessions?)|auth\.api\.\w+/,
  "better-auth calls",
);
grep(/\brole\b\s*(===|!==|==|!=)|\.role\b/, "role checks", [
  "prisma",
  "scripts",
]);
grep(
  /s3-request-presigner|getSignedUrl|PutObjectCommand|DeleteObjectCommand/,
  "upload / storage",
);
grep(/method:\s*["'](POST|PUT|PATCH|DELETE)["']/, "raw fetch writes");
grep(/fetchBaseQuery|createApi\(/, "RTK Query setup");

console.log("\n== toast ==");
for (const [name, re] of [
  ["sonner", /from\s+["']sonner["']/],
  ["react-toastify", /from\s+["']react-toastify["']/],
]) {
  const hit = files.filter((f) => re.test(read(f)));
  console.log(`${name}: ${hit.length} files`, hit.slice(0, 3).map(rel));
}
for (const f of files)
  if (/<Toaster\b|<ToastContainer\b/.test(read(f)))
    console.log("mounted in:", rel(f));

console.log("\n== middleware ==");
for (const n of [
  "middleware.ts",
  "proxy.ts",
  "src/middleware.ts",
  "src/proxy.ts",
])
  if (fs.existsSync(n)) console.log("found:", n);
