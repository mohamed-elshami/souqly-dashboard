import { PageHeader } from "@/components/common";
import { useList } from "@/lib/queries";
import type { Review } from "@/lib/types";

import { ReviewsTable } from "./reviews-table";

export default function ReviewsPage() {
  const reviews = useList<Review>("reviews");

  return (
    <>
      <PageHeader
        title="Reviews"
        description="The API currently lets an admin edit or delete only their own reviews."
      />
      <ReviewsTable reviews={reviews.data} isLoading={reviews.isPending} error={reviews.error} />
    </>
  );
}
