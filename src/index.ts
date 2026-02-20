import { braveSearch, type BraveResult } from "./brave.js";
import { arxivSearch, type ArxivPaper } from "./arxiv.js";
import { loadSeen, loadUsage, saveSeen, filterNew, markSeen } from "./state.js";
import { sendWhatsApp } from "./notify.js";
import { TOPIC_GROUPS } from "./topics.js";
import { scheduleNext } from "./scheduler.js";

const BRAVE_API_KEY = process.env.BRAVE_API_KEY ?? "";
const GATEWAY_URL = process.env.GATEWAY_URL ?? "ws://127.0.0.1:18789";
const GATEWAY_TOKEN = process.env.GATEWAY_TOKEN ?? "";
const WHATSAPP_TO = process.env.WHATSAPP_TO ?? "";
const STATE_FILE = process.env.STATE_FILE ?? `${process.env.HOME}/.monitor-mcp/seen.json`;
const RUN_ONCE = process.argv.includes("--once");

if (!BRAVE_API_KEY) {
  process.stderr.write("[monitor] Missing BRAVE_API_KEY\n");
  process.exit(1);
}

async function runMonitor(): Promise<void> {
  const seen = loadSeen(STATE_FILE);
  const sections: string[] = [];
  let totalNew = 0;
  let braveRequests = 0;

  for (const group of TOPIC_GROUPS) {
    const groupResults: BraveResult[] = [];

    // Brave Search queries (with site: filter for LinkedIn + XING)
    for (const query of group.queries) {
      const siteFilter = group.sites
        ? " (" + group.sites.map((s) => `site:${s}`).join(" OR ") + ")"
        : "";
      const fullQuery = query + siteFilter;

      try {
        const results = await braveSearch(BRAVE_API_KEY, fullQuery, "pw", 5);
        groupResults.push(...results);
        braveRequests++;
        // Small delay to be nice to the API
        await new Promise((r) => setTimeout(r, 300));
      } catch (err) {
        process.stderr.write(`[monitor] Brave error for "${fullQuery}": ${err}\n`);
      }
    }

    // arXiv papers (no site filter needed)
    const papers: ArxivPaper[] = [];
    if (group.arxiv) {
      try {
        const arxivResults = await arxivSearch(group.arxiv, 5);
        papers.push(...arxivResults);
      } catch (err) {
        process.stderr.write(`[monitor] arXiv error for "${group.arxiv}": ${err}\n`);
      }
    }

    // Deduplicate
    const newWeb = filterNew(groupResults, seen);
    const newPapers = filterNew(papers, seen);

    if (newWeb.length === 0 && newPapers.length === 0) continue;

    // Format section
    let section = `${group.emoji} *${group.name}* (${newWeb.length + newPapers.length} neu)\n`;

    for (const r of newWeb) {
      section += `\n📌 ${r.title}\n${r.url}\n`;
      if (r.description) section += `${r.description.slice(0, 120)}...\n`;
    }

    if (newPapers.length > 0) {
      section += `\n📄 *Papers (arXiv):*\n`;
      for (const p of newPapers) {
        section += `\n• ${p.title} (${p.published})\n  ${p.authors}\n  ${p.url}\n  ${p.summary}\n`;
      }
    }

    sections.push(section);
    totalNew += newWeb.length + newPapers.length;

    // Mark as seen
    markSeen(seen, newWeb);
    markSeen(seen, newPapers);
  }

  saveSeen(STATE_FILE, seen, braveRequests);

  // Load updated usage for reporting
  const usage = loadUsage(STATE_FILE);

  if (totalNew === 0) {
    process.stderr.write(`[monitor] No new results at ${new Date().toISOString()} (Brave: ${usage.requests}/2000 diesen Monat)\n`);
    return;
  }

  const now = new Date().toLocaleString("de-DE", { timeZone: "Europe/Berlin" });
  const message =
    `📡 *Monitor Update* — ${now}\n` +
    `${totalNew} neue Treffer | 📊 Brave: ${usage.requests}/2000 diesen Monat\n` +
    `─────────────────\n` +
    sections.join("\n─────────────────\n");

  process.stderr.write(`[monitor] Sending ${totalNew} new results via WhatsApp... (Brave: ${usage.requests}/2000)\n`);

  try {
    await sendWhatsApp(GATEWAY_URL, GATEWAY_TOKEN, WHATSAPP_TO, message);
    process.stderr.write(`[monitor] Sent OK\n`);
  } catch (err) {
    process.stderr.write(`[monitor] WhatsApp send failed: ${err}\n`);
    // Fallback: print to stdout
    process.stdout.write(message + "\n");
  }
}

async function main(): Promise<void> {
  process.stderr.write(`[monitor] Starting. Schedule: 07:00 / 13:00 / 17:30 (Europe/Berlin). Run once: ${RUN_ONCE}\n`);

  await runMonitor();

  if (!RUN_ONCE) {
    scheduleNext(runMonitor);
  }
}

main().catch((err) => {
  process.stderr.write(`[monitor] Fatal: ${err}\n`);
  process.exit(1);
});
