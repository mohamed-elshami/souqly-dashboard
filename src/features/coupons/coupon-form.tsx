import type { ReactNode } from "react";

import { FormDialog } from "@/components/api-form";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { formJson } from "@/lib/format";
import type { Coupon } from "@/lib/types";

export function CouponBadge({ coupon }: { coupon: Coupon }) {
  const expired = new Date(coupon.expiries) < new Date();
  return <Badge variant={expired ? "destructive" : "secondary"}>{expired ? "Expired" : "Active"}</Badge>;
}

export function CouponDialog({ coupon, trigger }: { coupon?: Coupon; trigger: ReactNode }) {
  return (
    <FormDialog
      trigger={trigger}
      title={coupon ? "Edit coupon" : "Add coupon"}
      success={coupon ? "Coupon updated" : "Coupon added"}
      fields={[
        { name: "coupon", label: "Code", required: true, minLength: 3, defaultValue: coupon?.coupon },
        {
          name: "discount",
          label: "Discount %",
          type: "number",
          required: true,
          min: 1,
          max: 100,
          defaultValue: coupon?.discount,
          help: "The API caps the money off at 500 EGP.",
        },
        {
          name: "expiries",
          label: "Expires on",
          type: "date",
          required: true,
          // en-CA formats as YYYY-MM-DD in local time.
          defaultValue: coupon && new Date(coupon.expiries).toLocaleDateString("en-CA"),
        },
      ]}
      submit={(data) =>
        api(coupon ? `coupon/${coupon._id}` : "coupon", {
          method: coupon ? "PATCH" : "POST",
          body: formJson(data, ["discount"]),
        })
      }
    />
  );
}
