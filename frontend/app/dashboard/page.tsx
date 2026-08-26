import { apiFetch } from "@/lib/api";
import ReviewList from "./ReviewList";
import type { Review } from "./ReviewList";

export default async function DashboardPage() {
  const reviews: Review[] = await apiFetch("/reviews");

  return (
    <div className="max-w-[1080px] mx-auto px-8 py-10">
      <h2 className="text-[27px] font-bold tracking-tight mb-6">
        리뷰 대시보드
      </h2>
      <ReviewList reviews={reviews} />
    </div>
  );
}
