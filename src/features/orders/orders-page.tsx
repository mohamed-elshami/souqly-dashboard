import { useDeferredValue, useState } from "react";

import { PageHeader } from "@/components/common";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { useOrders } from "@/lib/queries";

import { OrdersTable } from "./orders-table";

export default function OrdersPage() {
  const orders = useOrders();
  const [filter, setFilter] = useState("all");
  const deferred = useDeferredValue(filter);

  const shown = orders.data?.filter((order) => {
    if (deferred === "paid") return order.isPaid;
    if (deferred === "unpaid") return !order.isPaid;
    if (deferred === "cash" || deferred === "card") return order.paymentMethod === deferred;
    return true;
  });

  return (
    <>
      <PageHeader
        title="Orders"
        description="Read only: the API has no endpoint to change payment or delivery status."
      />
      <OrdersTable
        orders={shown}
        isLoading={orders.isPending}
        error={orders.error}
        onRetry={() => orders.refetch()}
        toolbar={
          <NativeSelect aria-label="Filter orders" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <NativeSelectOption value="all">All orders</NativeSelectOption>
            <NativeSelectOption value="paid">Paid</NativeSelectOption>
            <NativeSelectOption value="unpaid">Unpaid</NativeSelectOption>
            <NativeSelectOption value="cash">Cash</NativeSelectOption>
            <NativeSelectOption value="card">Card</NativeSelectOption>
          </NativeSelect>
        }
      />
    </>
  );
}
