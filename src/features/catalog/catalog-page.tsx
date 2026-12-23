import { Plus } from "lucide-react";

import { FormDialog } from "@/components/api-form";
import { PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useList } from "@/lib/queries";
import type { CatalogItem } from "@/lib/types";

import { useCatalogForm, useKind } from "./catalog";
import { CatalogTable } from "./catalog-table";

export default function CatalogPage() {
  const kind = useKind();
  // Keyed, so search and sorting do not carry over between the three pages.
  return <Catalog key={kind.name} />;
}

function Catalog() {
  const kind = useKind();
  const form = useCatalogForm(kind);
  const items = useList<CatalogItem>(kind.resource);

  return (
    <>
      <PageHeader title={kind.title} description={items.data && `${items.data.length} in total`}>
        <FormDialog
          trigger={
            <Button>
              <Plus /> Add {kind.singular}
            </Button>
          }
          title={`Add ${kind.singular}`}
          success={`The ${kind.singular} was added`}
          {...form()}
        />
      </PageHeader>
      <CatalogTable
        kind={kind}
        items={items.data}
        isLoading={items.isPending}
        error={items.error}
        onRetry={() => items.refetch()}
      />
    </>
  );
}
