import type { ReactNode } from "react";

import { NameCell } from "@/components/common";
import { DataTable, type Column } from "@/components/data-table";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/types";

export function WishlistTable({
  products,
  isLoading,
  error,
  isBusy,
  actions,
}: {
  products: Product[] | undefined;
  isLoading?: boolean;
  error?: unknown;
  isBusy?: boolean;
  actions?: (product: Product) => ReactNode;
}) {
  const columns: Column<Product>[] = [
    {
      header: "Product",
      sort: (p) => p.title,
      cell: (p) => (
        <NameCell to={`/dashboard/products/${p._id}`} name={p.title} image={p.imageCover} subtitle={p.brand?.name} />
      ),
    },
    { header: "Price", sort: (p) => p.paymentPrice, cell: (p) => formatMoney(p.paymentPrice) },
    { header: "Stock", sort: (p) => p.quantity, cell: (p) => p.quantity },
    ...(actions ? [{ header: "", cell: actions }] : []),
  ];

  return (
    <DataTable
      columns={columns}
      data={products}
      isLoading={isLoading}
      error={error}
      isBusy={isBusy}
      emptyText="The wishlist is empty."
    />
  );
}
