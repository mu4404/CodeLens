"use client";

import { useState, useMemo, useEffect } from "react";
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

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;
type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

function severityChipColor(key: SeverityFilter): string {
  if (key === "critical") return "bg-crit-soft text-crit border-crit-border";
  if (key === "warning") return "bg-warn-soft text-warn border-warn-border";
  return "bg-surface-2 text-foreground border-border";
}

export default function ReviewList({ reviews }: Readonly<{ reviews: Review[] }>) {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [repoFilter, setRepoFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(10);

  useEffect(() => {
    setPage(1);
  }, [severityFilter, repoFilter, sortOrder, pageSize]);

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

    return [...result].sort((a, b) => {
      const diff =
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sortOrder === "newest" ? -diff : diff;
    });
  }, [reviews, repoFilter, severityFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const severityChips: { key: SeverityFilter; label: string }[] = [
    { key: "all", label: "전체" },
    { key: "critical", label: "Critical 있음" },
    { key: "warning", label: "Warning 있음" },
  ];

  return (
    <>
      {/* 컨트롤 바 */}
      <div className="flex flex-wrap items-center gap-2.5 mb-5">
        {/* 심각도 필터 */}
        <div className="flex gap-1.5">
          {severityChips.map((chip) => (
            <button
              key={chip.key}
              onClick={() => setSeverityFilter(chip.key)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all duration-100 ease-ios active:scale-[0.95] ${severityChipColor(chip.key)} ${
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
            className="px-3 py-1 rounded-lg text-xs border border-border bg-white text-foreground focus:outline-none focus:ring-2 focus:ring-accent/40"
          >
            <option value="all">모든 저장소</option>
            {repos.map((repo) => (
              <option key={repo} value={repo}>
                {repo}
              </option>
            ))}
          </select>
        )}

        <div className="ml-auto flex items-center gap-2">
          {/* 페이지 크기 */}
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value) as PageSize)}
            className="px-2 py-1 rounded-lg text-xs border border-border bg-white text-foreground focus:outline-none focus:ring-2 focus:ring-accent/40"
          >
            {PAGE_SIZE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}개씩
              </option>
            ))}
          </select>

          {/* 날짜 정렬 */}
          <button
            onClick={() =>
              setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"))
            }
            className="px-3 py-1 rounded-lg text-xs font-semibold border border-border bg-surface-2 text-muted hover:text-foreground active:scale-[0.95] transition-all duration-100 ease-ios"
          >
            {sortOrder === "newest" ? "최신순 ↓" : "오래된순 ↑"}
          </button>
        </div>
      </div>

      {/* 결과 수 */}
      {filtered.length > 0 && (
        <p className="text-[12px] text-muted mb-3">
          {filtered.length}개의 리뷰
        </p>
      )}

      {/* 리뷰 목록 */}
      <div className="flex flex-col gap-2">
        {filtered.length === 0 ? (
          <div className="bg-surface-2 border border-border rounded-2xl px-5 py-16 text-center">
            <p className="text-sm text-muted">조건에 맞는 리뷰가 없습니다.</p>
          </div>
        ) : (
          paginated.map((review) => (
            <Link
              key={review.id}
              href={`/dashboard/${review.id}`}
              className="block bg-white border border-border rounded-2xl shadow-card hover:shadow-card-hover hover:-translate-y-0.5 active:translate-y-0 active:shadow-card active:scale-[0.995] px-5 py-4 transition-[transform,box-shadow] duration-150 ease-ios"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span className="font-mono text-[11.5px] text-muted-2 bg-surface-2 border border-border rounded px-1.5 py-0.5">
                  {review.repo_full_name}
                </span>
                <span className="font-mono text-[11.5px] text-muted-2">
                  #{review.pr_number}
                </span>
              </div>
              <div className="text-[15px] font-semibold tracking-[-0.01em] mb-2.5">
                {review.title}
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-[13px] text-muted">{review.author}</span>
                <span className="text-[13px] text-muted-2">
                  {formatRelativeTime(review.created_at)}
                </span>
                <div className="flex gap-1.5 ml-auto">
                  {review.critical_count > 0 && (
                    <span
                      className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-full border ${badgeStyles.critical}`}
                    >
                      C {review.critical_count}
                    </span>
                  )}
                  {review.warning_count > 0 && (
                    <span
                      className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-full border ${badgeStyles.warning}`}
                    >
                      W {review.warning_count}
                    </span>
                  )}
                  {review.info_count > 0 && (
                    <span
                      className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-full border ${badgeStyles.info}`}
                    >
                      I {review.info_count}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-1.5 rounded-full text-[13px] font-semibold border border-border bg-white text-muted hover:text-foreground hover:border-muted/40 disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.95] transition-all duration-100 ease-ios"
          >
            ← 이전
          </button>
          <span className="font-mono text-[12px] text-muted tabular-nums">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-1.5 rounded-full text-[13px] font-semibold border border-border bg-white text-muted hover:text-foreground hover:border-muted/40 disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.95] transition-all duration-100 ease-ios"
          >
            다음 →
          </button>
        </div>
      )}
    </>
  );
}
