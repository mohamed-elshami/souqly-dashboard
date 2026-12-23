import { OrdersTable } from "@/features/orders/orders-table";
import { useOrders } from "@/lib/queries";

import { useViewedUser } from "./user-layout";

export default function UserOrders() {
  const user = useViewedUser();
  const orders = useOrders();

  return (
    <OrdersTable
      hideCustomer
      orders={orders.data?.filter((order) => order.user === user._id)}
      isLoading={orders.isPending}
      error={orders.error}
      onRetry={() => orders.refetch()}
    />
  );
}
