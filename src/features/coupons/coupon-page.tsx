import { Pencil } from "lucide-react";
import { useParams } from "react-router";

import { Details, NameCell, PageHeader, PageState } from "@/components/common";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { byId, useItem, useList } from "@/lib/queries";
import type { Coupon, User } from "@/lib/types";

import { CouponBadge, CouponDialog } from "./coupon-form";

export default function CouponPage() {
  const { couponId = "" } = useParams();
  const { data: coupon, error } = useItem<Coupon>("coupon", couponId);
  const users = useList<User>("users");

  if (!coupon) return <PageState back="/dashboard/coupons" error={error} />;

  const byUser = byId(users.data);
  const creator = byUser.get(coupon.createdBy);

  return (
    <>
      <PageHeader back="/dashboard/coupons" title={coupon.coupon} description={`${coupon.discount}% off`}>
        <CouponBadge coupon={coupon} />
        <CouponDialog
          coupon={coupon}
          trigger={
            <Button variant="outline">
              <Pencil /> Edit
            </Button>
          }
        />
      </PageHeader>
      <div className="flex flex-wrap items-start gap-4">
        {coupon.qrCode && (
          <img src={coupon.qrCode} alt={`QR code for ${coupon.coupon}`} className="size-36 rounded-lg border" />
        )}
        <div className="min-w-64 flex-1">
          <Details
            items={[
              ["Expires", formatDate(coupon.expiries)],
              ["Created", formatDate(coupon.createdAt)],
              ["Created by", creator?.name],
            ]}
          />
        </div>
      </div>
      <h2 className="text-lg font-semibold">Used by</h2>
      <DataTable
        data={users.data?.filter((user) => coupon.usedBy.includes(user._id))}
        isLoading={users.isPending}
        error={users.error}
        emptyText="Nobody has used this coupon."
        columns={[
          {
            header: "User",
            sort: (u) => u.name,
            cell: (u) => (
              <NameCell to={`/dashboard/users/${u._id}`} name={u.name} image={u.image} round subtitle={u.email} />
            ),
          },
        ]}
      />
    </>
  );
}
