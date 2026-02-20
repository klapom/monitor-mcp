import fs from "node:fs";
import path from "node:path";

interface StateData {
  seen: string[];
  usage?: { month: string; requests: number };
}

function monthKey(): string {
  return new Date().toISOString().slice(0, 7); // "2026-02"
}

export function loadSeen(stateFile: string): Set<string> {
  try {
    const data = JSON.parse(fs.readFileSync(stateFile, "utf8")) as StateData;
    return new Set(data.seen);
  } catch {
    return new Set();
  }
}

export function loadUsage(stateFile: string): { month: string; requests: number } {
  try {
    const data = JSON.parse(fs.readFileSync(stateFile, "utf8")) as StateData;
    const u = data.usage;
    if (u?.month === monthKey()) return u;
  } catch { /* ignore */ }
  return { month: monthKey(), requests: 0 };
}

export function saveSeen(stateFile: string, seen: Set<string>, requestsAdded = 0): void {
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });
  const arr = [...seen].slice(-5000);
  const existing = (() => {
    try { return JSON.parse(fs.readFileSync(stateFile, "utf8")) as StateData; } catch { return {} as StateData; }
  })();
  const prevUsage = existing.usage?.month === monthKey() ? existing.usage.requests : 0;
  const data: StateData = {
    seen: arr,
    usage: { month: monthKey(), requests: prevUsage + requestsAdded },
  };
  fs.writeFileSync(stateFile, JSON.stringify(data, null, 2));
}

export function filterNew<T extends { url: string }>(items: T[], seen: Set<string>): T[] {
  return items.filter((item) => !seen.has(item.url));
}

export function markSeen(seen: Set<string>, items: { url: string }[]): void {
  for (const item of items) seen.add(item.url);
}
