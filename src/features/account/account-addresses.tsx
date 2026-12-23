import { Plus } from "lucide-react";

import { FormDialog } from "@/components/api-form";
import { Confirm, DeleteButton, RowActions } from "@/components/common";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formJson } from "@/lib/format";
import { useOptimisticRows } from "@/lib/mutations";
import type { Address } from "@/lib/types";

import { useMe } from "./account-layout";

const EMPTY: Address[] = [];

export default function AccountAddresses() {
  const me = useMe();
  const { rows, commit, isSaving } = useOptimisticRows(me.address ?? EMPTY);

  return (
    <DataTable
      data={rows}
      isBusy={isSaving}
      emptyText="No saved addresses."
      toolbar={
        <FormDialog
          trigger={
            <Button>
              <Plus /> Add address
            </Button>
          }
          title="Add address"
          success="Address added"
          fields={[
            { name: "city", label: "City", required: true },
            { name: "street", label: "Street", required: true },
            { name: "phone", label: "Phone", required: true, pattern: "[0-9]+" },
          ]}
          submit={(data) => api("address", { method: "POST", body: formJson(data) })}
        />
      }
      columns={[
        { header: "City", sort: (a) => a.city ?? "", cell: (a) => a.city || "—" },
        { header: "Street", cell: (a) => a.street || "—" },
        { header: "Phone", cell: (a) => a.phone || "—" },
        {
          header: "",
          cell: (address) => (
            <RowActions>
              <Confirm
                title="Delete this address?"
                description={`${address.street ?? ""} ${address.city ?? ""}`}
                trigger={<DeleteButton label="Delete address" />}
                onConfirm={() =>
                  commit(
                    { type: "remove", id: address._id },
                    () => api(`address/${address._id}`, { method: "DELETE" }),
                    "Address deleted",
                  )
                }
              />
            </RowActions>
          ),
        },
      ]}
    />
  );
}
