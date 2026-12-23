import type { ReactNode } from "react";

import { FormDialog } from "@/components/api-form";
import { Confirm, DeleteButton, EditButton, NameCell, RowActions, ViewButton } from "@/components/common";
import { DataTable, type Column } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { useOptimisticRows } from "@/lib/mutations";
import type { Product } from "@/lib/types";

import { productFormData, useProductFields } from "./product-form";

const EMPTY: Product[] = [];

export function EditProductDialog({ product, trigger }: { product: Product; trigger: ReactNode }) {
  const fields = useProductFields(product);
  return (
    <FormDialog
      trigger={trigger}
      title="Edit product"
      success="Product updated"
      fields={fields}
      submit={(data) =>
        api(`products/${product._id}`, { method: "PUT", body: productFormData(data, product) })
      }
    />
  );
}

export function ProductsTable({
  products,
  isLoading,
  error,
  onRetry,
  toolbar,
}: {
  products: Product[] | undefined;
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  toolbar?: ReactNode;
}) {
  const { rows, commit, isSaving } = useOptimisticRows(products ?? EMPTY);

  const columns: Column<Product>[] = [
    {
      header: "Product",
      sort: (p) => p.title,
      cell: (p) => (
        <NameCell to={`/dashboard/products/${p._id}`} name={p.title} image={p.imageCover} subtitle={p.brand?.name} />
      ),
    },
    { header: "Category", sort: (p) => p.category?.name ?? "", cell: (p) => p.category?.name ?? "—" },
    {
      header: "Price",
      sort: (p) => p.paymentPrice,
      cell: (p) => (
        <span className="flex items-center gap-2">
          {formatMoney(p.paymentPrice)}
          {p.discount > 0 && <Badge variant="secondary">-{p.discount}%</Badge>}
        </span>
      ),
    },
    {
      header: "Stock",
      sort: (p) => p.quantity,
      cell: (p) => (p.quantity > 0 ? p.quantity : <Badge variant="destructive">Out</Badge>),
    },
    { header: "Sold", sort: (p) => p.sold, cell: (p) => p.sold },
    { header: "Rating", sort: (p) => p.ratingsAverage, cell: (p) => p.ratingsAverage?.toFixed(1) },
    {
      header: "",
      cell: (p) => (
        <RowActions>
          <ViewButton to={`/dashboard/products/${p._id}`} label="View product" />
          <EditProductDialog product={p} trigger={<EditButton label="Edit product" />} />
          <Confirm
            title={`Delete ${p.title}?`}
            description="The product and its images are removed for good."
            trigger={<DeleteButton label="Delete product" />}
            onConfirm={() =>
              commit(
                { type: "remove", id: p._id },
                () => api(`products/${p._id}`, { method: "DELETE" }),
                `${p.title} deleted`,
              )
            }
          />
        </RowActions>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={rows}
      isLoading={isLoading}
      isBusy={isSaving}
      error={error}
      onRetry={onRetry}
      toolbar={toolbar}
      emptyText="No products."
      search={(p) => `${p.title} ${p.brand?.name ?? ""} ${p.category?.name ?? ""} ${p.subCategory?.name ?? ""}`}
    />
  );
}
