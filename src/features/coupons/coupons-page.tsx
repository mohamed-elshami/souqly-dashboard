import { Plus } from "lucide-react";
import { Link } from "react-router";

import { Confirm, DeleteButton, EditButton, PageHeader, RowActions, ViewButton } from "@/components/common";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useOptimisticRows } from "@/lib/mutations";
import { useList } from "@/lib/queries";
import type { Coupon } from "@/lib/types";

import { CouponBadge, CouponDialog } from "./coupon-form";

const EMPTY: Coupon[] = [];

export default function CouponsPage() {
  const coupons = useList<Coupon>("coupon");
  const { rows, commit, isSaving } = useOptimisticRows(coupons.data ?? EMPTY);

  return (
    <>
      <PageHeader title="Coupons" description={coupons.data && `${coupons.data.length} in total`}>
        <CouponDialog
          trigger={
            <Button>
              <Plus /> Add coupon
            </Button>
          }
        />
      </PageHeader>
      <DataTable
        data={rows}
        isLoading={coupons.isPending}
        isBusy={isSaving}
        error={coupons.error}
        onRetry={() => coupons.refetch()}
        search={(c) => c.coupon}
        emptyText="No coupons."
        columns={[
          {
            header: "Code",
            sort: (c) => c.coupon,
            cell: (c) => (
              <Link to={`/dashboard/coupons/${c._id}`} className="font-medium hover:underline">
                {c.coupon}
              </Link>
            ),
          },
          { header: "Discount", sort: (c) => c.discount, cell: (c) => `${c.discount}%` },
          { header: "Status", cell: (c) => <CouponBadge coupon={c} /> },
          { header: "Expires", sort: (c) => c.expiries, cell: (c) => formatDate(c.expiries) },
          { header: "Used by", sort: (c) => c.usedBy.length, cell: (c) => c.usedBy.length },
          {
            header: "",
            cell: (c) => (
              <RowActions>
                <ViewButton to={`/dashboard/coupons/${c._id}`} label="View coupon" />
                <CouponDialog coupon={c} trigger={<EditButton label="Edit coupon" />} />
                <Confirm
                  title={`Delete ${c.coupon}?`}
                  description="Customers will no longer be able to use it."
                  trigger={<DeleteButton label="Delete coupon" />}
                  onConfirm={() =>
                    commit(
                      { type: "remove", id: c._id },
                      () => api(`coupon/${c._id}`, { method: "DELETE" }),
                      `${c.coupon} deleted`,
                    )
                  }
                />
              </RowActions>
            ),
          },
        ]}
      />
    </>
  );
}
