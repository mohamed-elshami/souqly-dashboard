import { useQueryClient } from "@tanstack/react-query";
import { Heart, MessageSquarePlus, Pencil, ShoppingCart, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import { FormDialog } from "@/components/api-form";
import { Confirm, Details, PageHeader, PageState } from "@/components/common";
import { Button } from "@/components/ui/button";
import { reviewFields, ReviewsTable } from "@/features/reviews/reviews-table";
import { api, errorMessage } from "@/lib/api";
import { formatDate, formatMoney, formJson, imageUrl } from "@/lib/format";
import { useApiMutation } from "@/lib/mutations";
import { useItem } from "@/lib/queries";
import type { Product } from "@/lib/types";

import { EditProductDialog } from "./products-table";

export default function ProductPage() {
  const { productId = "" } = useParams();
  const { data: product, error } = useItem<Product>("products", productId);

  if (!product) return <PageState back="/dashboard/products" error={error} />;
  return <ProductDetails product={product} />;
}

function ProductDetails({ product }: { product: Product }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const mutation = useApiMutation();
  const [isPending, startTransition] = useTransition();

  const run = (request: () => Promise<unknown>, success: string) =>
    startTransition(async () => {
      try {
        await mutation.mutateAsync(request);
        toast.success(success);
      } catch (error) {
        toast.error(errorMessage(error));
      }
    });

  const remove = async () => {
    try {
      await api(`products/${product._id}`, { method: "DELETE" });
      toast.success(`${product.title} deleted`);
      // Leave first, so this page does not try to reload a deleted product.
      await navigate("/dashboard/products");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const pictures = [product.imageCover, ...(product.images ?? [])].map(imageUrl).filter(Boolean);
  const link = (path: string, item: Product["category"]) =>
    item && (
      <Link to={`/dashboard/${path}/${item._id}`} className="underline">
        {item.name}
      </Link>
    );

  return (
    <>
      <PageHeader back="/dashboard/products" title={product.title} description={formatDate(product.createdAt)}>
        <EditProductDialog
          product={product}
          trigger={
            <Button variant="outline">
              <Pencil /> Edit
            </Button>
          }
        />
        <Confirm
          title={`Delete ${product.title}?`}
          description="The product and its images are removed for good."
          onConfirm={remove}
          trigger={
            <Button variant="destructive">
              <Trash2 /> Delete
            </Button>
          }
        />
      </PageHeader>

      {pictures.length > 0 && (
        <div className="flex gap-3 overflow-x-auto">
          {pictures.map((src) => (
            <a key={src} href={src} target="_blank" rel="noreferrer" className="shrink-0">
              <img src={src} alt={product.title} className="h-48 w-48 rounded-lg border object-cover" />
            </a>
          ))}
        </div>
      )}

      <Details
        items={[
          ["Price", formatMoney(product.price)],
          ["Discount", `${product.discount}%`],
          ["Selling price", formatMoney(product.paymentPrice)],
          ["In stock", String(product.quantity)],
          ["Sold", String(product.sold)],
          ["Average rating", product.ratingsAverage?.toFixed(1)],
          ["Category", link("categories", product.category)],
          ["Subcategory", link("subcategories", product.subCategory)],
          ["Brand", link("brands", product.brand)],
          ["Size", product.size?.toUpperCase()],
          ["Colors", product.colors?.join(", ")],
          ["Description", <p key="d" className="whitespace-pre-line">{product.description}</p>],
        ]}
      />

      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-lg font-semibold">Reviews</h2>
        <Button
          variant="outline"
          disabled={isPending}
          onClick={() => run(() => api(`wishList/${product._id}`, { method: "POST" }), "Added to your wishlist")}
        >
          <Heart /> Add to my wishlist
        </Button>
        <Button
          variant="outline"
          disabled={isPending}
          onClick={() =>
            run(() => api("cart", { method: "POST", body: { product: product._id } }), "Added to your cart")
          }
        >
          <ShoppingCart /> Add to my cart
        </Button>
        <FormDialog
          trigger={
            <Button variant="outline">
              <MessageSquarePlus /> Write a review
            </Button>
          }
          title="Write a review"
          description="Posted under your admin account."
          success="Review added"
          fields={reviewFields()}
          submit={(data) =>
            api("reviews", { method: "POST", body: { product: product._id, ...formJson(data, ["rating"]) } })
          }
        />
      </div>
      <ReviewsTable
        hideProduct
        reviews={product.reviews?.map((review) => ({ ...review, product: product._id }))}
      />
    </>
  );
}
