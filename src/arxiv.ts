export interface ArxivPaper {
  title: string;
  url: string;
  summary: string;
  published: string;
  authors: string;
}

export async function arxivSearch(query: string, maxResults = 8): Promise<ArxivPaper[]> {
  // arXiv API uses Lucene syntax: simple AND/OR with field prefixes like ti:, abs:
  const params = new URLSearchParams({
    search_query: query,
    start: "0",
    max_results: String(maxResults),
    sortBy: "submittedDate",
    sortOrder: "descending",
  });

  const res = await fetch(`https://export.arxiv.org/api/query?${params}`);
  if (!res.ok) throw new Error(`arXiv error ${res.status}`);

  const xml = await res.text();
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];

  return entries.map((m) => {
    const entry = m[1];
    const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim().replace(/\s+/g, " ") ?? "";
    const id = entry.match(/<id>([\s\S]*?)<\/id>/)?.[1]?.trim() ?? "";
    const summary = entry.match(/<summary>([\s\S]*?)<\/summary>/)?.[1]?.trim().replace(/\s+/g, " ").slice(0, 200) ?? "";
    const published = entry.match(/<published>([\s\S]*?)<\/published>/)?.[1]?.trim().slice(0, 10) ?? "";
    const authorMatches = [...entry.matchAll(/<name>([\s\S]*?)<\/name>/g)];
    const authors = authorMatches.slice(0, 3).map((a) => a[1].trim()).join(", ");
    return { title, url: id, summary: summary + "...", published, authors };
  });
}
