import { useQuery } from "@tanstack/react-query";

import { DeleteButton, RowActions } from "@/components/common";
import { WishlistTable } from "@/features/users/wishlist-table";
import { api } from "@/lib/api";
import { useOptimisticRows } from "@/lib/mutations";
import { useList } from "@/lib/queries";
import type { Product } from "@/lib/types";

const EMPTY: Product[] = [];

export default function AccountWishlist() {
  const products = useList<Product>("products");
  const wishlist = useQuery({
    queryKey: ["wishList"],
    queryFn: () => api<{ wishList: string[] }>("wishList"),
  });

  const saved = products.data && wishlist.data
    ? products.data.filter((product) => wishlist.data.wishList.includes(product._id))
    : EMPTY;
  const { rows, commit, isSaving } = useOptimisticRows(saved);

  return (
    <WishlistTable
      products={rows}
      isBusy={isSaving}
      isLoading={products.isPending || wishlist.isPending}
      error={products.error ?? wishlist.error}
      actions={(product) => (
        <RowActions>
          <DeleteButton
            label="Remove from wishlist"
            onClick={() =>
              commit(
                { type: "remove", id: product._id },
                () => api(`wishList/${product._id}`, { method: "DELETE" }),
                "Removed from wishlist",
              )
            }
          />
        </RowActions>
      )}
    />
  );
}
