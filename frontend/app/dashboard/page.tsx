import { apiFetch } from "@/lib/api";
import ReviewList from "./ReviewList";
import type { Review } from "./ReviewList";

export default async function DashboardPage() {
  const reviews: Review[] = await apiFetch("/reviews");

  const totalCritical = reviews.reduce((s, r) => s + r.critical_count, 0);
  const totalWarning = reviews.reduce((s, r) => s + r.warning_count, 0);

  return (
    <div className="max-w-[1080px] mx-auto px-8 py-10">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-[32px] font-bold tracking-[-0.02em] leading-tight mb-1">
          리뷰 대시보드
        </h1>
        <p className="text-[15px] text-muted">PR 코드 리뷰 이력을 확인합니다.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <div className="bg-white border border-border rounded-2xl shadow-card px-5 py-4">
          <div className="text-[11px] font-semibold text-muted uppercase tracking-wide mb-2">
            전체 리뷰
          </div>
          <div className="text-[34px] font-bold tracking-[-0.02em] leading-none">
            {reviews.length}
          </div>
        </div>
        <div className="bg-crit-soft border border-crit-border rounded-2xl shadow-card px-5 py-4">
          <div className="text-[11px] font-semibold text-crit uppercase tracking-wide mb-2">
            Critical 이슈
          </div>
          <div className="text-[34px] font-bold tracking-[-0.02em] leading-none text-crit">
            {totalCritical}
          </div>
        </div>
        <div className="bg-warn-soft border border-warn-border rounded-2xl shadow-card px-5 py-4">
          <div className="text-[11px] font-semibold text-warn uppercase tracking-wide mb-2">
            Warning 이슈
          </div>
          <div className="text-[34px] font-bold tracking-[-0.02em] leading-none text-warn">
            {totalWarning}
          </div>
        </div>
      </div>

      <ReviewList reviews={reviews} />
    </div>
  );
}
