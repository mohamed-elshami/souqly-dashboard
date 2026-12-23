import { useList } from "@/lib/queries";
import type { Product } from "@/lib/types";

import { useViewedUser } from "./user-layout";
import { WishlistTable } from "./wishlist-table";

export default function UserWishlist() {
  const user = useViewedUser();
  const products = useList<Product>("products");

  return (
    <WishlistTable
      products={products.data?.filter((product) => user.wishList?.includes(product._id))}
      isLoading={products.isPending}
      error={products.error}
    />
  );
}
