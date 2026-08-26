"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { formatRelativeTime } from "@/lib/format";

export interface Review {
  id: number;
  repo_full_name: string;
  pr_number: number;
  title: string;
  author: string;
  summary: string;
  created_at: string;
  critical_count: number;
  warning_count: number;
  info_count: number;
}

const badgeStyles = {
  critical: "bg-crit-soft text-crit border-crit-border",
  warning: "bg-warn-soft text-warn border-warn-border",
  info: "bg-info-soft text-info border-info-border",
};

type SeverityFilter = "all" | "critical" | "warning";
type SortOrder = "newest" | "oldest";

function severityChipColor(key: SeverityFilter): string {
  if (key === "critical") return "bg-crit-soft text-crit border-crit-border";
  if (key === "warning") return "bg-warn-soft text-warn border-warn-border";
  return "bg-surface-2 text-foreground border-border";
}

export default function ReviewList({ reviews }: Readonly<{ reviews: Review[] }>) {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [repoFilter, setRepoFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  const repos = useMemo(() => {
    const unique = Array.from(new Set(reviews.map((r) => r.repo_full_name)));
    return unique.sort((a, b) => a.localeCompare(b));
  }, [reviews]);

  const filtered = useMemo(() => {
    let result = reviews;

    if (repoFilter !== "all") {
      result = result.filter((r) => r.repo_full_name === repoFilter);
    }

    if (severityFilter === "critical") {
      result = result.filter((r) => r.critical_count > 0);
    } else if (severityFilter === "warning") {
      result = result.filter((r) => r.warning_count > 0);
    }

    const sorted = [...result].sort((a, b) => {
      const diff =
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sortOrder === "newest" ? -diff : diff;
    });

    return sorted;
  }, [reviews, repoFilter, severityFilter, sortOrder]);

  const severityChips: { key: SeverityFilter; label: string }[] = [
    { key: "all", label: "전체" },
    { key: "critical", label: "Critical 있음" },
    { key: "warning", label: "Warning 있음" },
  ];

  return (
    <>
      {/* 컨트롤 바 */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {/* 심각도 필터 */}
        <div className="flex gap-1.5">
          {severityChips.map((chip) => (
            <button
              key={chip.key}
              onClick={() => setSeverityFilter(chip.key)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${severityChipColor(chip.key)} ${
                severityFilter === chip.key
                  ? "opacity-100 ring-2 ring-offset-1 ring-current"
                  : "opacity-50 hover:opacity-80"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* 저장소 필터 */}
        {repos.length > 1 && (
          <select
            value={repoFilter}
            onChange={(e) => setRepoFilter(e.target.value)}
            className="px-3 py-1 rounded-lg text-xs border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-current"
          >
            <option value="all">모든 저장소</option>
            {repos.map((repo) => (
              <option key={repo} value={repo}>
                {repo}
              </option>
            ))}
          </select>
        )}

        {/* 날짜 정렬 — 오른쪽 끝 */}
        <button
          onClick={() =>
            setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"))
          }
          className="ml-auto px-3 py-1 rounded-lg text-xs font-semibold border border-border bg-surface-2 text-muted hover:text-foreground transition-colors"
        >
          {sortOrder === "newest" ? "최신순 ↓" : "오래된순 ↑"}
        </button>
      </div>

      {/* 리뷰 목록 */}
      <div className="bg-surface border border-border rounded-2xl shadow overflow-hidden">
        {filtered.length === 0 ? (
          <p className="text-sm text-muted text-center py-16">
            조건에 맞는 리뷰가 없습니다.
          </p>
        ) : (
          filtered.map((review) => (
            <Link
              key={review.id}
              href={`/dashboard/${review.id}`}
              className="block px-5 py-4 border-b border-border last:border-b-0 hover:bg-surface-2 transition-colors"
            >
              <div className="font-mono text-xs text-muted mb-1">
                {review.repo_full_name} #{review.pr_number}
              </div>
              <div className="text-[15px] font-semibold mb-2">
                {review.title}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted">{review.author}</span>
                <span className="text-sm text-muted-2">
                  · {formatRelativeTime(review.created_at)}
                </span>
                <div className="flex gap-1.5 ml-auto">
                  {review.critical_count > 0 && (
                    <span
                      className={`font-mono text-xs font-semibold px-2 py-0.5 rounded border ${badgeStyles.critical}`}
                    >
                      {review.critical_count}
                    </span>
                  )}
                  {review.warning_count > 0 && (
                    <span
                      className={`font-mono text-xs font-semibold px-2 py-0.5 rounded border ${badgeStyles.warning}`}
                    >
                      {review.warning_count}
                    </span>
                  )}
                  {review.info_count > 0 && (
                    <span
                      className={`font-mono text-xs font-semibold px-2 py-0.5 rounded border ${badgeStyles.info}`}
                    >
                      {review.info_count}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </>
  );
}
