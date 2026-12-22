import { env } from "cloudflare:workers";

const MAX_WORD_LENGTH = 10;
const UPSTREAM_TIMEOUT_MS = 15_000;

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

async function getAnagrams(url: URL) {
  const word = url.searchParams.get("word");
  if (!word) return json({ error: "Word parameter is required" }, 400);
  if (word.length > MAX_WORD_LENGTH) {
    return json({ error: "Words over 10 letters are not supported" }, 400);
  }

  try {
    const response = await fetch(`http://www.anagramica.com/all/:${encodeURIComponent(word)}`, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Anagram API returned ${response.status}`);
    const data: { all: string[] } = await response.json();
    const all = data.all.filter((anagram) => (anagram.length > 1 || anagram === "a") && anagram !== "kc");
    return json({ all });
  } catch {
    console.error(JSON.stringify({ message: "Anagram lookup failed" }));
    return json({ error: "Failed to fetch anagrams" }, 502);
  }
}

async function lookupWord(word: string) {
  const url = new URL("https://dictionary.yandex.net/api/v1/dicservice.json/lookup");
  url.searchParams.set("key", env.YANDEX_DICTIONARY_API_KEY);
  url.searchParams.set("lang", "en-en");
  url.searchParams.set("text", word);
  const response = await fetch(url, { signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Dictionary API returned ${response.status}`);
  return response.json();
}

async function getDictionary(url: URL) {
  const word = url.searchParams.get("word");
  if (!word) return json({ error: "Word parameter is required" }, 400);
  try {
    return json(await lookupWord(word));
  } catch {
    console.error(JSON.stringify({ message: "Dictionary lookup failed" }));
    return json({ error: "Failed to fetch dictionary data" }, 502);
  }
}

async function getDictionaryBatch(request: Request) {
  let body: { words?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  const words = body?.words;
  if (!Array.isArray(words) || !words.every((word) => typeof word === "string")) {
    return json({ error: "Words must be an array of strings" }, 400);
  }
  const results = await Promise.all(words.map(async (word: string) => {
    try {
      return await lookupWord(word);
    } catch {
      return { word, def: [] };
    }
  }));
  return json({ results });
}

const worker = {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (url.pathname === "/api/anagrams" && request.method === "GET") return getAnagrams(url);
    if (url.pathname === "/api/dictionary") {
      if (!env.YANDEX_DICTIONARY_API_KEY) return json({ error: "Dictionary API key not configured" }, 500);
      if (request.method === "GET") return getDictionary(url);
      if (request.method === "POST") return getDictionaryBatch(request);
    }
    if (["/api/anagrams", "/api/dictionary"].includes(url.pathname)) {
      return json({ error: "Method not allowed" }, 405);
    }
    return json({ error: "Not found" }, 404);
  },
};

export default worker;
