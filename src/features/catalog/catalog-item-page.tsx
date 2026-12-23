import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Link, useParams } from "react-router";

import { FormDialog } from "@/components/api-form";
import { Details, PageHeader, PageState, Thumb } from "@/components/common";
import { Button } from "@/components/ui/button";
import { ProductsTable } from "@/features/products/products-table";
import { formatDate } from "@/lib/format";
import { fetchAll, useItem, useList } from "@/lib/queries";
import type { CatalogItem, Product } from "@/lib/types";

import { itemImage, useCatalogForm, useKind } from "./catalog";
import { CatalogTable } from "./catalog-table";

export default function CatalogItemPage() {
  const kind = useKind();
  const { itemId = "" } = useParams();
  const { data: item, error } = useItem<CatalogItem>(kind.resource, itemId);
  const products = useList<Product>("products");

  if (!item) return <PageState back={`/dashboard/${kind.name}`} error={error} />;

  return (
    <>
      <PageHeader back={`/dashboard/${kind.name}`} title={item.name} description={formatDate(item.createdAt)} />
      <div className="flex items-start gap-4">
        <Thumb image={itemImage(item)} name={item.name} />
        <div className="flex-1">
          <Details
            items={[
              ["Slug", item.slug],
              ...(kind.name === "subcategories"
                ? ([
                    [
                      "Category",
                      item.category && (
                        <Link key="c" to={`/dashboard/categories/${item.category._id}`} className="underline">
                          {item.category.name}
                        </Link>
                      ),
                    ],
                  ] as [string, React.ReactNode][])
                : []),
            ]}
          />
        </div>
      </div>

      {kind.name === "categories" && <CategorySubcategories categoryId={item._id} />}

      <h2 className="text-lg font-semibold">Products</h2>
      <ProductsTable
        products={products.data?.filter((p) => p[kind.productKey]?._id === item._id)}
        isLoading={products.isPending}
        error={products.error}
      />
    </>
  );
}

const SUBCATEGORIES = {
  name: "subcategories",
  resource: "subCategories",
  title: "Subcategories",
  singular: "subcategory",
  imageField: "image",
  productKey: "subCategory",
} as const;

function CategorySubcategories({ categoryId }: { categoryId: string }) {
  const form = useCatalogForm(SUBCATEGORIES);
  const subCategories = useQuery({
    queryKey: ["subCategories", "byCategory", categoryId],
    queryFn: () => fetchAll<CatalogItem>(`categories/${categoryId}/subCategories`),
  });

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Subcategories</h2>
        <FormDialog
          trigger={
            <Button variant="outline">
              <Plus /> Add subcategory
            </Button>
          }
          title="Add subcategory"
          success="The subcategory was added"
          {...form(undefined, categoryId)}
        />
      </div>
      <CatalogTable
        kind={SUBCATEGORIES}
        items={subCategories.data}
        isLoading={subCategories.isPending}
        error={subCategories.error}
      />
    </>
  );
}
