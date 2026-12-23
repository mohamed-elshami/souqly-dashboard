import { Link } from "react-router";

import { RowActions, ViewButton } from "@/components/common";
import { DataTable, type Column } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatMoney } from "@/lib/format";
import { byId, useList } from "@/lib/queries";
import type { Order, User } from "@/lib/types";

export const PaidBadge = ({ paid }: { paid: boolean }) => (
  <Badge variant={paid ? "default" : "outline"}>{paid ? "Paid" : "Unpaid"}</Badge>
);

export const DeliveryBadge = ({ delivered }: { delivered: boolean }) => (
  <Badge variant={delivered ? "secondary" : "outline"}>{delivered ? "Delivered" : "Not delivered"}</Badge>
);

export const orderNumber = (order: Order) => `#${order.orderId ?? order._id.slice(-8)}`;

export function OrdersTable({
  orders,
  isLoading,
  error,
  onRetry,
  hideCustomer,
  pageSize,
  searchable = true,
  toolbar,
}: {
  orders: Order[] | undefined;
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  hideCustomer?: boolean;
  pageSize?: number;
  searchable?: boolean;
  toolbar?: React.ReactNode;
}) {
  const users = byId(useList<User>("users").data);
  const customer = (order: Order) => users.get(order.user)?.name ?? "Deleted user";

  const columns: Column<Order>[] = [
    {
      header: "Order",
      sort: orderNumber,
      cell: (order) => (
        <Link to={`/dashboard/orders/${order._id}`} className="font-medium hover:underline">
          {orderNumber(order)}
        </Link>
      ),
    },
    ...(hideCustomer
      ? []
      : [
          {
            header: "Customer",
            sort: customer,
            cell: (order: Order) => (
              <Link to={`/dashboard/users/${order.user}`} className="hover:underline">
                {customer(order)}
              </Link>
            ),
          },
        ]),
    {
      header: "Items",
      sort: (order) => order.cartItems.length,
      cell: (order) => order.cartItems.reduce((sum, item) => sum + item.quantity, 0),
    },
    { header: "Total", sort: (o) => o.totalPrice, cell: (o) => formatMoney(o.totalPrice) },
    { header: "Method", cell: (o) => <span className="capitalize">{o.paymentMethod}</span> },
    { header: "Payment", cell: (o) => <PaidBadge paid={o.isPaid} /> },
    { header: "Delivery", cell: (o) => <DeliveryBadge delivered={o.isDelivered} /> },
    { header: "Date", sort: (o) => o.createdAt, cell: (o) => formatDate(o.createdAt) },
    {
      header: "",
      cell: (order) => (
        <RowActions>
          <ViewButton to={`/dashboard/orders/${order._id}`} label="View order" />
        </RowActions>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={orders}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      pageSize={pageSize}
      toolbar={toolbar}
      emptyText="No orders yet."
      search={
        searchable
          ? (o) => `${orderNumber(o)} ${customer(o)} ${o.paymentMethod} ${o.shippingAddress?.city ?? ""}`
          : undefined
      }
    />
  );
}
