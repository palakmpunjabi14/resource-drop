"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase, type Resource } from "@/lib/supabase";

const TAGS = ["design", "product", "tech", "career", "general"] as const;

const TAG_COLORS: Record<string, string> = {
  design: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  product: "bg-violet-500/20 text-violet-400 border-violet-500/30",
  tech: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  career: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  general: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
};

function timeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export default function Home() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [tag, setTag] = useState<string>(TAGS[0]);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const fetchResources = useCallback(async () => {
    const { data, error } = await supabase
      .from("resources")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setResources(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !url.trim() || !name.trim()) return;

    setSubmitting(true);
    setError(null);

    const { error: insertError } = await supabase.from("resources").insert({
      title: title.trim(),
      url: url.trim(),
      tag,
      submitted_by: name.trim(),
    });

    if (insertError) {
      setError(insertError.message);
    } else {
      setTitle("");
      setUrl("");
      setTag(TAGS[0]);
      setName("");
      await fetchResources();
    }

    setSubmitting(false);
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-12">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-bold tracking-tight mb-2">
          Resource Drop
        </h1>
        <p className="text-gray-400">
          Share useful links with the team
        </p>
      </header>

      {/* Submit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-10 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition"
          />
          <input
            type="url"
            placeholder="https://..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <select
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition"
          >
            {TAGS.map((t) => (
              <option key={t} value={t}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition"
          />
        </div>
        {error && (
          <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg px-4 py-2.5 text-sm transition cursor-pointer"
        >
          {submitting ? "Dropping..." : "Drop Resource"}
        </button>
      </form>

      {/* Feed */}
      <section className="space-y-3">
        {loading ? (
          <p className="text-center text-gray-500 py-12">Loading...</p>
        ) : resources.length === 0 ? (
          <p className="text-center text-gray-500 py-12">
            No resources yet. Be the first to drop one!
          </p>
        ) : (
          resources.map((r) => (
            <article
              key={r.id}
              className="bg-gray-900 border border-gray-800 rounded-xl px-5 py-4 flex items-start justify-between gap-4 hover:border-gray-700 transition"
            >
              <div className="min-w-0">
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-100 font-medium hover:text-cyan-400 transition truncate block"
                >
                  {r.title}
                </a>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
                  <span>{r.submitted_by}</span>
                  <span>·</span>
                  <span>{timeAgo(r.created_at)}</span>
                </div>
              </div>
              <span
                className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full border ${TAG_COLORS[r.tag] || TAG_COLORS.general}`}
              >
                {r.tag}
              </span>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
