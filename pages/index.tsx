import { useEffect, useRef, useState } from "react";

async function searchApi(query: string, signal?: AbortSignal): Promise<string[]> {
  const resp = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal });
  
  if (!resp.ok) {
    const errorData = await resp.json().catch(() => ({ message: resp.statusText }));
    throw new Error(`Error ${resp.status}: ${errorData.message}`);
  }

  const data = await resp.json();
  return data.results;
}

// в реальном проекте я бы добавил вывод ошибкок возможных при работе с API для юзера,
// и если не эмулировать данные, а хранить на бэкенде, думаю правильно было было бы и удобнее настроить поиск с учетом опечаток в словах (fuzzy search, Levenshtein distance)

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debounceRef = useRef<number | null>(null);
  const currentControllerRef = useRef<AbortController | null>(null);
  const lastRequestIdRef = useRef(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q") ?? "";
    setQuery(q);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (query) params.set("q", query);
    else params.delete("q");
    window.history.replaceState({}, "", "?" + params.toString());
  }, [query]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      currentControllerRef.current?.abort();
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    debounceRef.current = window.setTimeout(() => {
      currentControllerRef.current?.abort();
      const controller = new AbortController();
      currentControllerRef.current = controller;
      const requestId = ++lastRequestIdRef.current;

      setLoading(true);
      setError(null);

      searchApi(query, controller.signal)
        .then((r) => {
          if (requestId !== lastRequestIdRef.current) return;
          setResults(r);
          setLoading(false);
        })
        .catch((err) => {
          if (err?.name === "AbortError") return;
          if (requestId !== lastRequestIdRef.current) return;
          setError(String(err?.message ?? err));
          setLoading(false);
        });
    }, 250);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex items-start justify-center">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-md p-6 border border-gray-400">
        <h1 className="text-2xl font-semibold mb-4 text-gray-900">Search</h1>

        <div className="flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type to search fruits..."
            className="flex-1 border border-gray-400 rounded-lg px-4 py-2 text-base text-gray-900 outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {query && (
            <button
              onClick={() => {
                setQuery("");
                currentControllerRef.current?.abort();
                setResults([]);
                setLoading(false);
                setError(null);
              }}
              className="px-3 py-2 border border-gray-400 rounded-lg text-sm text-gray-900 hover:bg-gray-100"
            >
              Clear
            </button>
          )}
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-sm text-gray-700 mb-2">
            <div>Results</div>
            <div>
              {loading ? <span>Loading…</span> : <span>{results.length} found</span>}
            </div>
          </div>

          <div className="min-h-[120px] border border-gray-400 rounded-lg p-3 bg-gray-100">
            {error && <div className="text-red-600">Error: {error}</div>}

            {!error && results.length === 0 && !loading && (
              <div className="text-gray-600">No results</div>
            )}

            {!error && (
              <ul className="space-y-2">
                {results.map((r) => (
                  <li
                    key={r}
                    className="p-2 rounded-md hover:bg-gray-200 transition cursor-pointer text-gray-900"
                  >
                    {r}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );

}
