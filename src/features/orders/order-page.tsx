import { Link, useParams } from "react-router";

import { Details, PageHeader, PageState, Thumb } from "@/components/common";
import { DataTable } from "@/components/data-table";
import { formatDate, formatMoney } from "@/lib/format";
import { useItem, useOrders } from "@/lib/queries";
import type { User } from "@/lib/types";

import { DeliveryBadge, orderNumber, PaidBadge } from "./orders-table";

export default function OrderPage() {
  const { orderId = "" } = useParams();
  const orders = useOrders();
  // The API has no single-order endpoint, so pick it from the list.
  const order = orders.data?.find((item) => item._id === orderId);

  if (!order) {
    return <PageState back="/dashboard/orders" error={orders.error ?? (orders.data && "Order not found")} />;
  }
  return <OrderDetails order={order} />;
}

function OrderDetails({ order }: { order: NonNullable<ReturnType<typeof useOrders>["data"]>[number] }) {
  const customer = useItem<User>("users", order.user);
  const address = order.shippingAddress;

  return (
    <>
      <PageHeader back="/dashboard/orders" title={`Order ${orderNumber(order)}`} description={formatDate(order.createdAt)}>
        <PaidBadge paid={order.isPaid} />
        <DeliveryBadge delivered={order.isDelivered} />
      </PageHeader>

      <Details
        items={[
          [
            "Customer",
            <Link key="customer" to={`/dashboard/users/${order.user}`} className="underline">
              {customer.data?.name ?? "View user"}
            </Link>,
          ],
          ["Email", customer.data?.email],
          ["Total", formatMoney(order.totalPrice)],
          ["Payment method", <span key="method" className="capitalize">{order.paymentMethod}</span>],
          ["Address", [address?.street, address?.city].filter(Boolean).join(", ")],
          ["Phone", address?.phone],
        ]}
      />

      <DataTable
        data={order.cartItems}
        columns={[
          {
            header: "Product",
            cell: ({ product }) =>
              product ? (
                <Link to={`/dashboard/products/${product._id}`} className="flex items-center gap-3 hover:underline">
                  <Thumb image={product.imageCover} name={product.title} />
                  {product.title}
                </Link>
              ) : (
                "Deleted product"
              ),
          },
          { header: "Unit price", cell: (item) => formatMoney(item.price) },
          { header: "Quantity", cell: (item) => item.quantity },
          { header: "Line total", cell: (item) => formatMoney(item.price * item.quantity) },
        ]}
      />
    </>
  );
}
