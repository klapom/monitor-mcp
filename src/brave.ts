export interface BraveResult {
  title: string;
  url: string;
  description: string;
  age?: string;
}

export async function braveSearch(
  apiKey: string,
  query: string,
  freshness = "pd",
  count = 10,
): Promise<BraveResult[]> {
  const params = new URLSearchParams({
    q: query,
    count: String(count),
    freshness,
    search_lang: "de",
    country: "DE",
  });

  const res = await fetch(
    `https://api.search.brave.com/res/v1/web/search?${params}`,
    {
      headers: {
        "Accept": "application/json",
        "X-Subscription-Token": apiKey,
      },
    },
  );

  if (!res.ok) {
    throw new Error(`Brave Search error ${res.status}: ${await res.text()}`);
  }

  const data = await res.json() as {
    web?: { results?: Array<{ title?: string; url?: string; description?: string; age?: string }> };
  };

  return (data.web?.results ?? []).map((r) => ({
    title: r.title ?? "",
    url: r.url ?? "",
    description: r.description ?? "",
    age: r.age,
  }));
}
