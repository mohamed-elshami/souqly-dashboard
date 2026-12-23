import { Star } from "lucide-react";
import { Link } from "react-router";

import {
  Confirm,
  DeleteButton,
  EditButton,
  RowActions,
  ViewButton,
} from "@/components/common";
import { FormDialog } from "@/components/api-form";
import { DataTable, type Column } from "@/components/data-table";
import type { Field } from "@/components/form-fields";
import { useAdmin } from "@/features/layout/session-context";
import { api } from "@/lib/api";
import { formatDate, formJson } from "@/lib/format";
import { useOptimisticRows } from "@/lib/mutations";
import { byId, useList } from "@/lib/queries";
import type { Product, Review } from "@/lib/types";

const EMPTY: Review[] = [];

export const Rating = ({ value }: { value: number }) => (
  <span className="inline-flex" role="img" aria-label={`${value} out of 5`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className={star <= Math.round(value) ? "size-4 fill-amber-400 text-amber-400" : "size-4 text-muted-foreground/40"}
      />
    ))}
  </span>
);

export const reviewFields = (review?: Review): Field[] => [
  {
    name: "rating",
    label: "Rating",
    type: "select",
    required: true,
    defaultValue: review?.rating,
    options: [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} / 5` })),
  },
  {
    name: "comment",
    label: "Comment",
    type: "textarea",
    required: true,
    minLength: 3,
    maxLength: 300,
    defaultValue: review?.comment,
  },
];

export function ReviewsTable({
  reviews,
  isLoading,
  error,
  hideUser,
  hideProduct,
}: {
  reviews: Review[] | undefined;
  isLoading?: boolean;
  error?: unknown;
  hideUser?: boolean;
  hideProduct?: boolean;
}) {
  const admin = useAdmin();
  const products = byId(useList<Product>("products").data);
  const { rows, commit, isSaving } = useOptimisticRows(reviews ?? EMPTY);
  const productName = (review: Review) => products.get(review.product)?.title ?? "Unknown product";

  const columns: Column<Review>[] = [];
  if (!hideProduct) {
    columns.push({
      header: "Product",
      sort: productName,
      cell: (r) => (
        <Link to={`/dashboard/products/${r.product}`} className="hover:underline">
          {productName(r)}
        </Link>
      ),
    });
  }
  if (!hideUser) {
    columns.push({
      header: "User",
      sort: (r) => r.user?.name ?? "",
      cell: (r) =>
        r.user ? (
          <Link to={`/dashboard/users/${r.user._id}`} className="hover:underline">
            {r.user.name}
          </Link>
        ) : (
          "Deleted user"
        ),
    });
  }
  columns.push(
    { header: "Rating", sort: (r) => r.rating, cell: (r) => <Rating value={r.rating} /> },
    { header: "Comment", cell: (r) => <span className="block max-w-80 truncate">{r.comment}</span> },
    { header: "Date", sort: (r) => r.createdAt, cell: (r) => formatDate(r.createdAt) },
    {
      header: "",
      cell: (r) => (
        <RowActions>
          <ViewButton to={`/dashboard/reviews/${r._id}`} label="View review" />
          {r.user?._id === admin.id && (
            <FormDialog
              trigger={<EditButton label="Edit review" />}
              title="Edit your review"
              success="Review updated"
              fields={reviewFields(r)}
              submit={(data) =>
                api(`reviews/${r._id}`, { method: "PUT", body: formJson(data, ["rating"]) })
              }
            />
          )}
          <Confirm
            title="Delete this review?"
            description="This cannot be undone."
            trigger={<DeleteButton label="Delete review" />}
            onConfirm={() =>
              commit(
                { type: "remove", id: r._id },
                () => api(`reviews/${r._id}`, { method: "DELETE" }),
                "Review deleted",
              )
            }
          />
        </RowActions>
      ),
    },
  );

  return (
    <DataTable
      columns={columns}
      data={rows}
      isLoading={isLoading}
      isBusy={isSaving}
      error={error}
      emptyText="No reviews yet."
      search={(r) => `${r.comment} ${r.user?.name ?? ""} ${productName(r)}`}
    />
  );
}
