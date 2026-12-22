// Checks every official link that guides send people to: it must still answer,
// and its "last verified" date must be under 90 days old. Run: npx tsx scripts/check-official-links.ts
import { OFFICIAL_SERVICES } from "../lib/officialServices";

const MAX_AGE_DAYS = 90;
const links = Object.values(OFFICIAL_SERVICES).flatMap((s) => [
  { url: s.url, lastVerified: s.lastVerified },
  ...(s.notHere ?? []).map((n) => ({ url: n.url, lastVerified: n.lastVerified })),
]);

async function main() {
let problems = 0;
for (const { url, lastVerified } of links) {
  const age = (Date.now() - Date.parse(lastVerified)) / 86_400_000;
  let status = "no answer";
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15_000) });
    status = String(res.status);
    if (!res.ok) problems++;
  } catch (e) {
    // Some official sites send an incomplete certificate chain; that is reported, not hidden.
    const cause = (e as { cause?: { code?: string } }).cause;
    if (cause?.code === "UNABLE_TO_VERIFY_LEAF_SIGNATURE") {
      // The site sends an incomplete certificate chain. Browsers complete it themselves
      // (www.mahakim.ma does this), so it is a warning: open it in a browser to confirm.
      status = "tls-warning";
    } else {
      status = `error: ${cause?.code ?? (e as Error).message}`;
      problems++;
    }
  }
  const stale = age > MAX_AGE_DAYS;
  if (stale) problems++;
  console.log(`${status.padEnd(12)} ${url}  verified ${lastVerified}${stale ? `  STALE (${Math.round(age)} days)` : ""}`);
}
console.log(problems ? `\n${problems} problem(s): open each link, read it, then update lastVerified.` : "\nall links answer and are recently verified");
process.exit(problems ? 1 : 0);
}

main();
