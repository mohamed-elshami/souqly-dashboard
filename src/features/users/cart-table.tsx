import type { ReactNode } from "react";

import { NameCell } from "@/components/common";
import { DataTable, type Column } from "@/components/data-table";
import { formatMoney } from "@/lib/format";
import { byId, useList } from "@/lib/queries";
import type { Cart, Product } from "@/lib/types";

export type CartItem = Cart["cartItems"][number];

export function CartTable({
  items,
  isLoading,
  isBusy,
  quantity = (item) => item.quantity,
  actions,
}: {
  items: CartItem[] | undefined;
  isLoading?: boolean;
  isBusy?: boolean;
  quantity?: (item: CartItem) => ReactNode;
  actions?: (item: CartItem) => ReactNode;
}) {
  const products = byId(useList<Product>("products").data);

  const columns: Column<CartItem>[] = [
    {
      header: "Product",
      cell: (item) => {
        const product = products.get(item.product);
        return product ? (
          <NameCell to={`/dashboard/products/${product._id}`} name={product.title} image={product.imageCover} />
        ) : (
          "Unknown product"
        );
      },
    },
    { header: "Unit price", cell: (item) => formatMoney(item.price) },
    { header: "Quantity", cell: quantity },
    { header: "Line total", cell: (item) => formatMoney(item.price * item.quantity) },
    ...(actions ? [{ header: "", cell: actions }] : []),
  ];

  return (
    <DataTable
      columns={columns}
      data={items}
      isLoading={isLoading}
      isBusy={isBusy}
      emptyText="The cart is empty."
    />
  );
}
