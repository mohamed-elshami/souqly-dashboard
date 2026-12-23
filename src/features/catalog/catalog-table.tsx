import { FormDialog } from "@/components/api-form";
import { Confirm, DeleteButton, EditButton, NameCell, RowActions, ViewButton } from "@/components/common";
import { DataTable, type Column } from "@/components/data-table";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useOptimisticRows } from "@/lib/mutations";
import { useList } from "@/lib/queries";
import type { CatalogItem, Product } from "@/lib/types";

import { itemImage, useCatalogForm, type useKind } from "./catalog";

const EMPTY: CatalogItem[] = [];

export function CatalogTable({
  kind,
  items,
  isLoading,
  error,
  onRetry,
}: {
  kind: ReturnType<typeof useKind>;
  items: CatalogItem[] | undefined;
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
}) {
  const form = useCatalogForm(kind);
  const products = useList<Product>("products");
  const subCategories = useList<CatalogItem>("subCategories");
  const { rows, commit, isSaving } = useOptimisticRows(items ?? EMPTY);
  const path = `/dashboard/${kind.name}`;

  const productCount = (item: CatalogItem) =>
    products.data?.filter((p) => p[kind.productKey]?._id === item._id).length ?? 0;
  const subCount = (item: CatalogItem) =>
    subCategories.data?.filter((s) => s.category?._id === item._id).length ?? 0;

  const columns: Column<CatalogItem>[] = [
    {
      header: "Name",
      sort: (i) => i.name,
      cell: (i) => <NameCell to={`${path}/${i._id}`} name={i.name} image={itemImage(i)} />,
    },
    ...(kind.name === "categories"
      ? [{ header: "Subcategories", sort: subCount, cell: subCount }]
      : []),
    ...(kind.name === "subcategories"
      ? [
          {
            header: "Category",
            sort: (i: CatalogItem) => i.category?.name ?? "",
            cell: (i: CatalogItem) => i.category?.name ?? "—",
          },
        ]
      : []),
    { header: "Products", sort: productCount, cell: productCount },
    { header: "Created", sort: (i) => i.createdAt, cell: (i) => formatDate(i.createdAt) },
    {
      header: "",
      cell: (item) => (
        <RowActions>
          <ViewButton to={`${path}/${item._id}`} label={`View ${kind.singular}`} />
          <FormDialog
            trigger={<EditButton label={`Edit ${kind.singular}`} />}
            title={`Edit ${kind.singular}`}
            success={`${item.name} updated`}
            {...form(item)}
          />
          <Confirm
            title={`Delete ${item.name}?`}
            description="Products that use it are not deleted, but lose this link."
            trigger={<DeleteButton label={`Delete ${kind.singular}`} />}
            onConfirm={() =>
              commit(
                { type: "remove", id: item._id },
                () => api(`${kind.resource}/${item._id}`, { method: "DELETE" }),
                `${item.name} deleted`,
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
      search={(i) => `${i.name} ${i.category?.name ?? ""}`}
      emptyText={`No ${kind.title.toLowerCase()}.`}
    />
  );
}
