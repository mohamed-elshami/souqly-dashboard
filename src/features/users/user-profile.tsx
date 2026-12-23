import { Link } from "react-router";

import { Details } from "@/components/common";
import { formatDate, formatMoney } from "@/lib/format";
import { useList, useOrders } from "@/lib/queries";
import type { Coupon } from "@/lib/types";

import { useViewedUser } from "./user-layout";

export default function UserProfile() {
  const user = useViewedUser();
  const orders = useOrders();
  const coupons = useList<Coupon>("coupon");

  const own = orders.data?.filter((order) => order.user === user._id);
  const used = coupons.data?.filter((coupon) => coupon.usedBy.includes(user._id));

  return (
    <Details
      items={[
        ["Age", user.age],
        ["Phone", user.phone],
        ["Joined", formatDate(user.createdAt)],
        ["Orders", own ? own.length : "…"],
        ["Total ordered", own ? formatMoney(own.reduce((sum, o) => sum + o.totalPrice, 0)) : "…"],
        [
          "Coupons used",
          used?.length ? (
            <span key="coupons" className="flex flex-wrap gap-2">
              {used.map((coupon) => (
                <Link key={coupon._id} to={`/dashboard/coupons/${coupon._id}`} className="underline">
                  {coupon.coupon}
                </Link>
              ))}
            </span>
          ) : (
            "None"
          ),
        ],
      ]}
    />
  );
}
