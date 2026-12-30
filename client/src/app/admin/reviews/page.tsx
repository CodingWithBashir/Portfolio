import type { Metadata } from "next";
import { apiGet } from "@/lib/server-api";
import { ReviewList, type AdminReview } from "@/components/admin/review-list";

export const metadata: Metadata = { title: "Reviews", robots: { index: false } };

export default async function ReviewsPage() {
  const { data } = await apiGet<{ reviews: AdminReview[] }>("/api/admin/reviews");
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold sm:text-4xl">Reviews</h1>
        <p className="text-muted">Hide anything inappropriate. Hidden reviews stay here, but visitors cannot see them.</p>
      </header>
      <ReviewList reviews={data?.reviews ?? []} />
    </div>
  );
}
