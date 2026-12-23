import { useQuery } from "@tanstack/react-query";

import { Details } from "@/components/common";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api, ApiError, errorMessage } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { Cart } from "@/lib/types";

import { CartTable } from "./cart-table";
import { useViewedUser } from "./user-layout";

export default function UserCart() {
  const user = useViewedUser();
  const cart = useQuery({
    queryKey: ["users", user._id, "cart"],
    queryFn: () => api<{ cart: Cart | null }>(`users/${user._id}/cart`),
    retry: false,
  });

  const unsupported = cart.error instanceof ApiError && cart.error.status === 404;

  if (unsupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>The API can't show another user's cart yet</CardTitle>
          <CardDescription>
            <code>GET /cart</code> only returns the signed-in account's cart.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm">
          Add an admin-only <code>GET /users/:id/cart</code> route to the API that answers with{" "}
          <code>{"{ cart }"}</code>, and this tab will show it.
        </CardContent>
      </Card>
    );
  }

  if (cart.error) return <p className="text-destructive">{errorMessage(cart.error)}</p>;

  const data = cart.data?.cart;
  return (
    <>
      <CartTable items={data?.cartItems} isLoading={cart.isPending} />
      {data && (
        <Details
          items={[
            ["Total", formatMoney(data.totalPrice)],
            ["Discount", `${data.discount ?? 0}%`],
            ["To pay", formatMoney(data.tPAD)],
          ]}
        />
      )}
    </>
  );
}
