"use client";
import React from "react";

const TOPICS = ["ai", "science", "technology", "health", "space", "climate"];

const SkeletonCard = () => (
  <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden flex flex-col">
    <div className="h-48 bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
    <div className="p-5 flex flex-col gap-3">
      <div className="h-3 w-2/5 bg-neutral-100 dark:bg-neutral-800 rounded-full animate-pulse" />
      <div className="h-4 w-11/12 bg-neutral-100 dark:bg-neutral-800 rounded-full animate-pulse" />
      <div className="h-4 w-3/4 bg-neutral-100 dark:bg-neutral-800 rounded-full animate-pulse" />
      <div className="h-3 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full animate-pulse mt-1" />
      <div className="h-3 w-4/5 bg-neutral-100 dark:bg-neutral-800 rounded-full animate-pulse" />
    </div>
  </div>
);

const ArticleCard = ({ article }) => {
  const domain = (() => {
    try { return new URL(article.url).hostname.replace("www.", ""); } catch { return ""; }
  })();

  const timeAgo = article.publishedAt
    ? (() => {
        const diff = (Date.now() - new Date(article.publishedAt)) / 1000;
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
        return `${Math.floor(diff / 86400)}d ago`;
      })()
    : "";

  return (
    <div className="group bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 rounded-2xl overflow-hidden flex flex-col transition-colors duration-150">
      {article.urlToImage && (
        <div className="h-48 overflow-hidden bg-neutral-100 dark:bg-neutral-800 shrink-0">
          <img
            src={article.urlToImage}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={e => { e.target.parentElement.style.display = "none"; }}
          />
        </div>
      )}
      <div className="p-5 flex flex-col gap-2 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700 truncate max-w-[140px]">
            {domain}
          </span>
          {timeAgo && (
            <span className="text-xs text-neutral-400 dark:text-neutral-500">{timeAgo}</span>
          )}
        </div>

        <h2 className="text-sm font-semibold leading-snug text-neutral-900 dark:text-neutral-100 line-clamp-3">
          {article.title}
        </h2>

        {article.description && (
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed line-clamp-2">
            {article.description}
          </p>
        )}

        <div className="mt-auto pt-3">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors duration-150"
          >
            Read article
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17L17 7M17 7H7M17 7v10" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
};

const Page = () => {
  const [newsData, setNewsData] = React.useState(null);
  const [topics, setTopics] = React.useState("ai");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  const fetchData = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    setNewsData(null);
    try {
      const apiUrl = `https://newsapi.org/v2/everything?q=${topics} research&apiKey=${process.env.NEWS_API_KEY}`;
      const response = await fetch(apiUrl);
      const data = await response.json();
      if (data.status === "error") throw new Error(data.message);
      setNewsData(data);
    } catch (err) {
      setError(err.message || "Failed to fetch news.");
    } finally {
      setLoading(false);
    }
  }, [topics]);

  React.useEffect(() => { fetchData(); }, [fetchData]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100 mb-1">
          Research news
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Latest articles from across the web
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {TOPICS.map(t => (
          <button
            key={t}
            onClick={() => setTopics(t)}
            className={`px-4 py-1.5 text-sm font-medium rounded-lg border transition-colors duration-150 capitalize
              ${topics === t
                ? "bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100"
                : "bg-transparent text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              }`}
          >
            {t}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 text-sm border border-red-200 dark:border-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : newsData?.articles
              ?.filter(a => a.title !== "[Removed]")
              .map(article => <ArticleCard key={article.url} article={article} />)
        }
      </div>

      {!loading && newsData?.articles?.length === 0 && (
        <p className="text-sm text-neutral-400 text-center mt-12">
          No articles found for this topic.
        </p>
      )}
    </div>
  );
};

export default Page;