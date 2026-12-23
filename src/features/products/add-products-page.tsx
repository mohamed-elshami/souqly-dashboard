import { RotateCw } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

import { PageHeader, RowActions, ViewButton } from "@/components/common";
import { DataTable } from "@/components/data-table";
import { FormFields } from "@/components/form-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { api, errorMessage } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { useApiMutation } from "@/lib/mutations";

import { productFormData, useProductFields } from "./product-form";

type Entry = {
  _id: string; // local row key
  title: string;
  price: number;
  data: FormData;
  status: "saving" | "saved" | "failed";
  error?: string;
  productId?: string;
};

// Category, subcategory and brand stay filled in for the next product.
const CLEARED = ["title", "description", "price", "quantity", "discount", "size", "colors", "imageCover", "images"];

const upsert = (list: Entry[], entry: Entry) =>
  list.some((item) => item._id === entry._id)
    ? list.map((item) => (item._id === entry._id ? entry : item))
    : [entry, ...list];

export default function AddProductsPage() {
  const fields = useProductFields();
  const mutation = useApiMutation();
  const [entries, setEntries] = useState<Entry[]>([]);
  // New rows appear at once, while their upload is still running.
  const [rows, addOptimistic] = useOptimistic(entries, upsert);
  const [, startTransition] = useTransition();

  const save = (entry: Entry) =>
    startTransition(async () => {
      addOptimistic({ ...entry, status: "saving", error: undefined });
      let result: Entry;
      try {
        const response = (await mutation.mutateAsync(() =>
          api("products", { method: "POST", body: entry.data }),
        )) as { newProduct: { _id: string } };
        result = { ...entry, status: "saved", productId: response.newProduct._id };
        toast.success(`${entry.title} added`);
      } catch (error) {
        result = { ...entry, status: "failed", error: errorMessage(error) };
        toast.error(`${entry.title}: ${errorMessage(error)}`);
      }
      startTransition(() => setEntries((list) => upsert(list, result)));
    });

  return (
    <>
      <PageHeader
        back="/dashboard/products"
        title="Add products"
        description="Add one after another. Each uploads in the background."
      />
      <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <Card>
          <CardContent>
            <form
              className="space-y-3"
              onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                const data = productFormData(new FormData(form));
                save({
                  _id: crypto.randomUUID(),
                  title: String(data.get("title")),
                  price: Number(data.get("price")),
                  data,
                  status: "saving",
                });
                for (const name of CLEARED) {
                  const input = form.elements.namedItem(name) as HTMLInputElement | null;
                  if (input) input.value = input.defaultValue ?? "";
                }
                (form.elements.namedItem("title") as HTMLInputElement).focus();
              }}
            >
              <FormFields fields={fields} />
              <Button type="submit" className="w-full">
                Add product
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="min-w-0">
          <DataTable
            data={rows}
            emptyText="Products you add appear here."
            columns={[
              {
                header: "Product",
                cell: (e) =>
                  e.productId ? (
                    <Link to={`/dashboard/products/${e.productId}`} className="font-medium hover:underline">
                      {e.title}
                    </Link>
                  ) : (
                    e.title
                  ),
              },
              { header: "Price", cell: (e) => formatMoney(e.price) },
              {
                header: "Status",
                cell: (e) =>
                  e.status === "saving" ? (
                    <span className="flex items-center gap-2">
                      <Spinner /> Saving…
                    </span>
                  ) : e.status === "saved" ? (
                    <Badge variant="secondary">Saved</Badge>
                  ) : (
                    <span className="block max-w-64 whitespace-normal text-destructive">{e.error}</span>
                  ),
              },
              {
                header: "",
                cell: (e) => (
                  <RowActions>
                    {e.productId && <ViewButton to={`/dashboard/products/${e.productId}`} label="View product" />}
                    {e.status === "failed" && (
                      <Button variant="outline" size="sm" onClick={() => save(e)}>
                        <RotateCw /> Retry
                      </Button>
                    )}
                  </RowActions>
                ),
              },
            ]}
          />
        </div>
      </div>
    </>
  );
}
