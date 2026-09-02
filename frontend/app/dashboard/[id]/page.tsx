import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { formatRelativeTime } from "@/lib/format";
import IssueFilter from "./IssueFilter";
import type { ReviewIssue } from "./IssueFilter";

interface ReviewDetail {
  id: number;
  repo_full_name: string;
  pr_number: number;
  title: string;
  author: string;
  summary: string;
  created_at: string;
  issues: ReviewIssue[];
}

export default async function ReviewDetailPage({
  params,
}: Readonly<{
  params: { id: string };
}>) {
  const review: ReviewDetail = await apiFetch(`/reviews/${params.id}`);

  const counts = {
    critical: review.issues.filter((i) => i.severity === "critical").length,
    warning: review.issues.filter((i) => i.severity === "warning").length,
    info: review.issues.filter((i) => i.severity === "info").length,
  };

  return (
    <div className="max-w-[860px] mx-auto px-8 py-8">
      {/* 뒤로 가기 */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-foreground transition-colors mb-7"
      >
        ← 대시보드
      </Link>

      {/* 메타 */}
      <div className="flex items-center gap-2 mb-3">
        <span className="font-mono text-[11.5px] text-muted-2 bg-surface-2 border border-border rounded px-1.5 py-0.5">
          {review.repo_full_name}
        </span>
        <span className="font-mono text-[11.5px] text-muted-2">
          PR #{review.pr_number}
        </span>
      </div>

      <h1 className="text-[28px] font-bold tracking-[-0.02em] leading-snug mb-3">
        {review.title}
      </h1>

      <div className="flex items-center gap-2 text-[13px] text-muted mb-8">
        <span>@{review.author}</span>
        <span className="text-muted-2">·</span>
        <span className="text-muted-2">{formatRelativeTime(review.created_at)}</span>
        {counts.critical > 0 && (
          <>
            <span className="text-muted-2">·</span>
            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-crit-soft text-crit border border-crit-border">
              C {counts.critical}
            </span>
          </>
        )}
        {counts.warning > 0 && (
          <>
            <span className="text-muted-2">·</span>
            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-warn-soft text-warn border border-warn-border">
              W {counts.warning}
            </span>
          </>
        )}
        {counts.info > 0 && (
          <>
            <span className="text-muted-2">·</span>
            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-info-soft text-info border border-info-border">
              I {counts.info}
            </span>
          </>
        )}
      </div>

      {/* AI 요약 */}
      <div className="bg-surface-2 border border-border rounded-2xl px-6 py-5 mb-8">
        <div className="text-[11px] font-bold text-muted uppercase tracking-widest mb-2.5">
          AI 요약
        </div>
        <p className="text-[15px] leading-relaxed text-foreground">
          {review.summary}
        </p>
      </div>

      <IssueFilter issues={review.issues} />
    </div>
  );
}
