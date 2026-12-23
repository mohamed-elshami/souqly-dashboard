import { useQuery } from "@tanstack/react-query";
import { useTransition } from "react";
import { toast } from "sonner";

import { FormDialog } from "@/components/api-form";
import { Confirm, DeleteButton, Details, RowActions } from "@/components/common";
import type { Field } from "@/components/form-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CartTable, type CartItem } from "@/features/users/cart-table";
import { api, errorMessage } from "@/lib/api";
import { formatMoney, formJson } from "@/lib/format";
import { useApiMutation, useOptimisticRows } from "@/lib/mutations";
import type { Cart } from "@/lib/types";

const EMPTY: CartItem[] = [];

const SHIPPING: Field[] = [
  { name: "city", label: "City", required: true },
  { name: "street", label: "Street", required: true },
  { name: "phone", label: "Phone", required: true, pattern: "[0-9]+" },
];

export default function AccountCart() {
  const query = useQuery({
    queryKey: ["cart"],
    queryFn: () => api<{ cart: Cart | null }>("cart"),
  });
  const cart = query.data?.cart;
  const { rows, commit, isSaving } = useOptimisticRows(cart?.cartItems ?? EMPTY);
  const mutation = useApiMutation();
  const [isPending, startTransition] = useTransition();

  // Same maths as the API, so totals follow the optimistic quantities.
  const total = rows.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const off = Math.min((total * (cart?.discount ?? 0)) / 100, 500);

  const setQuantity = (item: CartItem, input: HTMLInputElement) => {
    const quantity = Number(input.value);
    if (!Number.isInteger(quantity) || quantity < 1) {
      input.value = String(item.quantity);
      toast.error("Quantity must be a whole number of 1 or more");
      return;
    }
    if (quantity === item.quantity) return;
    commit(
      { type: "patch", id: item._id, patch: { quantity } },
      () => api(`cart/${item._id}`, { method: "PUT", body: { quantity } }),
      "Quantity updated",
    );
  };

  const run = (request: () => Promise<unknown>) =>
    startTransition(async () => {
      try {
        await mutation.mutateAsync(request);
      } catch (error) {
        toast.error(errorMessage(error));
      }
    });

  return (
    <>
      {query.error && <p className="text-destructive">{errorMessage(query.error)}</p>}
      <CartTable
        items={rows}
        isLoading={query.isPending}
        isBusy={isSaving}
        quantity={(item) => (
          <Input
            key={item.quantity}
            type="number"
            min={1}
            aria-label="Quantity"
            className="w-20"
            defaultValue={item.quantity}
            onBlur={(event) => setQuantity(item, event.currentTarget)}
            onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
          />
        )}
        actions={(item) => (
          <RowActions>
            <DeleteButton
              label="Remove item"
              onClick={() =>
                commit(
                  { type: "remove", id: item._id },
                  () => api(`cart/${item._id}`, { method: "PATCH" }),
                  "Item removed",
                )
              }
            />
          </RowActions>
        )}
      />

      {cart && (
        <>
          <Details
            items={[
              ["Total", formatMoney(total)],
              ["Discount", `${cart.discount ?? 0}%`],
              ["To pay", formatMoney(total - off)],
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <FormDialog
              trigger={<Button variant="outline">Apply coupon</Button>}
              title="Apply coupon"
              success="Coupon applied"
              fields={[{ name: "coupon", label: "Code", required: true }]}
              submit={(data) => api("coupon", { method: "PUT", body: formJson(data) })}
            />
            <FormDialog
              trigger={<Button>Place cash order</Button>}
              title="Place cash order"
              description="This creates a real order and takes the items out of stock."
              submitLabel="Place order"
              success="Order placed"
              fields={SHIPPING}
              submit={(data) =>
                api(`order/${cart._id}`, { method: "POST", body: { shippingAddress: formJson(data) } })
              }
            />
            <FormDialog
              trigger={<Button variant="outline">Pay by card</Button>}
              title="Pay by card"
              description="Opens Stripe Checkout."
              submitLabel="Continue to Stripe"
              success="Opening Stripe…"
              fields={SHIPPING}
              submit={async (data) => {
                const { session } = await api<{ session: { url: string } }>(
                  `order/checkout-session/${cart._id}`,
                  { method: "POST", body: { shippingAddress: formJson(data) } },
                );
                window.location.assign(session.url);
              }}
            />
            <Confirm
              title="Empty the cart?"
              description="Every item is removed."
              action="Empty cart"
              trigger={
                <Button variant="destructive" disabled={isPending}>
                  Empty cart
                </Button>
              }
              onConfirm={() => run(() => api(`cart/${cart._id}`, { method: "DELETE" }))}
            />
          </div>
        </>
      )}
    </>
  );
}
