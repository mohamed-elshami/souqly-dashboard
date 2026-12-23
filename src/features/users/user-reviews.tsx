import { ReviewsTable } from "@/features/reviews/reviews-table";
import { useList } from "@/lib/queries";
import type { Review } from "@/lib/types";

import { useViewedUser } from "./user-layout";

export default function UserReviews() {
  const user = useViewedUser();
  const reviews = useList<Review>("reviews");

  return (
    <ReviewsTable
      hideUser
      reviews={reviews.data?.filter((review) => review.user?._id === user._id)}
      isLoading={reviews.isPending}
      error={reviews.error}
    />
  );
}
