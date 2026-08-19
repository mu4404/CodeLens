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
}: {
  params: { id: string };
}) {
  const review: ReviewDetail = await apiFetch(`/reviews/${params.id}`);

  return (
    <div className="max-w-[980px] mx-auto px-8 py-8">
      <div className="font-mono text-xs text-muted mb-2">
        {review.repo_full_name} #{review.pr_number}
      </div>
      <h2 className="text-[27px] font-bold tracking-tight mb-6">
        {review.title}
      </h2>
      <div className="text-sm text-muted mb-6">
        {review.author} · {formatRelativeTime(review.created_at)}
      </div>
      <p className="text-[15px] text-muted mb-8">{review.summary}</p>
      <IssueFilter issues={review.issues} />
    </div>
  );
}
