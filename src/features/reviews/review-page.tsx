import { Link, useParams } from "react-router";

import { Details, PageHeader, PageState } from "@/components/common";
import { formatDate } from "@/lib/format";
import { useItem } from "@/lib/queries";
import type { Product, Review } from "@/lib/types";

import { Rating } from "./reviews-table";

export default function ReviewPage() {
  const { reviewId = "" } = useParams();
  const { data: review, error } = useItem<Review>("reviews", reviewId);

  if (!review) return <PageState back="/dashboard/reviews" error={error} />;
  return <ReviewDetails review={review} />;
}

function ReviewDetails({ review }: { review: Review }) {
  const product = useItem<Product>("products", review.product);

  return (
    <>
      <PageHeader back="/dashboard/reviews" title="Review" description={formatDate(review.createdAt)} />
      <Details
        items={[
          [
            "Product",
            <Link key="product" to={`/dashboard/products/${review.product}`} className="underline">
              {product.data?.title ?? "View product"}
            </Link>,
          ],
          [
            "User",
            review.user && (
              <Link key="user" to={`/dashboard/users/${review.user._id}`} className="underline">
                {review.user.name}
              </Link>
            ),
          ],
          ["Rating", <Rating key="rating" value={review.rating} />],
          ["Comment", review.comment],
        ]}
      />
    </>
  );
}
