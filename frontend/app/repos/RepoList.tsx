"use client";

import { useState } from "react";

interface Repo {
  full_name: string;
  name: string;
  owner: string;
  private: boolean;
  description: string | null;
  language: string | null;
  updated_at: string;
  connected: boolean;
}

function getButtonLabel(isLoading: boolean, connected: boolean): string {
  if (isLoading) return "…";
  return connected ? "연동됨" : "연동하기";
}

export default function RepoList({ initialRepos }: Readonly<{ initialRepos: Repo[] }>) {
  const [repos, setRepos] = useState(initialRepos);
  const [loading, setLoading] = useState<string | null>(null);

  async function toggle(repo: Repo) {
    setLoading(repo.full_name);
    const method = repo.connected ? "DELETE" : "POST";
    const url = repo.connected ? "/api/repos/disconnect" : "/api/repos/connect";

    const res = await fetch(url, {
      method,
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repo_full_name: repo.full_name }),
    });

    if (res.ok) {
      setRepos((prev) =>
        prev.map((r) =>
          r.full_name === repo.full_name
            ? { ...r, connected: !r.connected }
            : r,
        ),
      );
    }
    setLoading(null);
  }

  return (
    <div className="bg-white border border-border rounded-2xl shadow-card overflow-hidden">
      {repos.map((repo, idx) => (
        <div
          key={repo.full_name}
          className={`flex items-center justify-between gap-4 px-5 py-4 ${
            idx < repos.length - 1 ? "border-b border-border" : ""
          }`}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[14.5px] font-semibold tracking-[-0.01em]">
                <span className="text-muted font-normal">{repo.owner}/</span>
                {repo.name}
              </span>
              <span className="text-[11px] font-semibold text-muted-2 border border-border rounded-full px-2 py-0.5 bg-surface-2">
                {repo.private ? "Private" : "Public"}
              </span>
            </div>
            {repo.description && (
              <p className="text-[13px] text-muted truncate">{repo.description}</p>
            )}
            <p className="text-[11.5px] text-muted-2 mt-0.5">
              {repo.language ?? "Unknown"} ·{" "}
              {new Date(repo.updated_at).toLocaleDateString("ko-KR")} 업데이트
            </p>
          </div>
          <button
            onClick={() => toggle(repo)}
            disabled={loading === repo.full_name}
            className={`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-semibold border active:scale-[0.96] transition-all duration-100 ease-ios disabled:opacity-50 disabled:cursor-not-allowed ${
              repo.connected
                ? "bg-accent-soft text-accent border-accent-border hover:bg-accent/10"
                : "bg-white text-foreground border-border hover:bg-surface-2"
            }`}
          >
            {getButtonLabel(loading === repo.full_name, repo.connected)}
          </button>
        </div>
      ))}
    </div>
  );
}
