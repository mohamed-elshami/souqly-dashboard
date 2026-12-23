import { Plus } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { Link } from "react-router";

import { PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { useList } from "@/lib/queries";
import type { CatalogItem, Product } from "@/lib/types";

import { ProductsTable } from "./products-table";

export default function ProductsPage() {
  const products = useList<Product>("products");
  const categories = useList<CatalogItem>("categories");
  const [category, setCategory] = useState("");
  const deferred = useDeferredValue(category);

  return (
    <>
      <PageHeader title="Products" description={products.data && `${products.data.length} products`}>
        <Button asChild>
          <Link to="/dashboard/products/new">
            <Plus /> Add products
          </Link>
        </Button>
      </PageHeader>
      <ProductsTable
        products={
          deferred ? products.data?.filter((p) => p.category?._id === deferred) : products.data
        }
        isLoading={products.isPending}
        error={products.error}
        onRetry={() => products.refetch()}
        toolbar={
          <NativeSelect
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <NativeSelectOption value="">All categories</NativeSelectOption>
            {categories.data?.map((item) => (
              <NativeSelectOption key={item._id} value={item._id}>
                {item.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        }
      />
    </>
  );
}
