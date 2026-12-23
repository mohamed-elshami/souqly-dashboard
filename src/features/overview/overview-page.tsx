import { Banknote, Package, ShoppingBag, Users, type LucideIcon } from "lucide-react";
import { Link } from "react-router";

import { NameCell, PageHeader } from "@/components/common";
import { DataTable } from "@/components/data-table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { OrdersTable } from "@/features/orders/orders-table";
import { errorMessage } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { useList, useOrders } from "@/lib/queries";
import type { Order, Product, User } from "@/lib/types";

const LOW_STOCK = 5;

function Stat({
  label,
  value,
  hint,
  icon: Icon,
  to,
}: {
  label: string;
  value: string | number | undefined;
  hint?: string;
  icon: LucideIcon;
  to: string;
}) {
  return (
    <Link to={to} className="group">
      <Card className="h-full transition-shadow group-hover:shadow-md">
        <CardHeader className="flex items-center justify-between">
          <CardDescription>{label}</CardDescription>
          <Icon className="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {value === undefined ? (
            <Skeleton className="h-8 w-24" />
          ) : (
            <p className="text-2xl font-semibold tabular-nums">{value}</p>
          )}
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </CardContent>
      </Card>
    </Link>
  );
}

/** Order totals for the six months ending with the newest order. */
function monthlySales(orders: Order[]) {
  const latest = orders.length ? new Date(orders[0].createdAt) : new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const month = new Date(latest.getFullYear(), latest.getMonth() - 5 + index, 1);
    const total = orders
      .filter((order) => {
        const date = new Date(order.createdAt);
        return date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth();
      })
      .reduce((sum, order) => sum + order.totalPrice, 0);
    return { label: month.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }), total };
  });
}

function SalesChart({ orders }: { orders: Order[] }) {
  const months = monthlySales(orders);
  const max = Math.max(1, ...months.map((month) => month.total));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order value by month</CardTitle>
      </CardHeader>
      <CardContent className="flex h-52 items-end gap-3">
        {months.map((month) => (
          <div key={month.label} className="flex h-full flex-1 flex-col justify-end gap-1 text-center">
            <span className="truncate text-xs text-muted-foreground">
              {month.total ? Math.round(month.total).toLocaleString("en") : ""}
            </span>
            <div
              title={`${month.label}: ${formatMoney(month.total)}`}
              className="rounded-t-md bg-primary transition-[height] duration-500"
              style={{ height: `${(month.total / max) * 75}%`, minHeight: 2 }}
            />
            <span className="text-xs">{month.label}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export default function OverviewPage() {
  const orders = useOrders();
  const products = useList<Product>("products");
  const users = useList<User>("users");

  const revenue = orders.data?.filter((o) => o.isPaid).reduce((sum, o) => sum + o.totalPrice, 0);
  const total = orders.data?.reduce((sum, o) => sum + o.totalPrice, 0);
  const lowStock = products.data?.filter((p) => p.quantity <= LOW_STOCK);
  const bestSellers = products.data?.toSorted((a, b) => b.sold - a.sold).slice(0, 5);
  const failure = orders.error ?? products.error ?? users.error;

  return (
    <>
      <PageHeader title="Overview" description="How the store is doing." />
      {failure && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage(failure)}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Paid revenue"
          icon={Banknote}
          to="/dashboard/orders"
          value={revenue === undefined ? undefined : formatMoney(revenue)}
          hint={total === undefined ? undefined : `${formatMoney(total)} across all orders`}
        />
        <Stat
          label="Orders"
          icon={ShoppingBag}
          to="/dashboard/orders"
          value={orders.data?.length}
          hint={orders.data && `${orders.data.filter((o) => !o.isDelivered).length} not delivered`}
        />
        <Stat
          label="Products"
          icon={Package}
          to="/dashboard/products"
          value={products.data?.length}
          hint={lowStock && `${lowStock.length} low on stock`}
        />
        <Stat
          label="Users"
          icon={Users}
          to="/dashboard/users"
          value={users.data?.length}
          hint={users.data && `${users.data.filter((u) => u.blocked).length} blocked`}
        />
      </div>

      <SalesChart orders={orders.data ?? []} />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Recent orders</h2>
        <OrdersTable
          orders={orders.data?.slice(0, 5)}
          isLoading={orders.isPending}
          error={orders.error}
          searchable={false}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="min-w-0 space-y-3">
          <h2 className="text-lg font-semibold">Low stock</h2>
          <DataTable
            data={lowStock}
            isLoading={products.isPending}
            error={products.error}
            pageSize={5}
            emptyText={`Every product has more than ${LOW_STOCK} in stock.`}
            columns={[
              {
                header: "Product",
                cell: (p) => <NameCell to={`/dashboard/products/${p._id}`} name={p.title} image={p.imageCover} />,
              },
              { header: "Stock", sort: (p) => p.quantity, cell: (p) => p.quantity },
            ]}
          />
        </section>
        <section className="min-w-0 space-y-3">
          <h2 className="text-lg font-semibold">Best sellers</h2>
          <DataTable
            data={bestSellers}
            isLoading={products.isPending}
            error={products.error}
            columns={[
              {
                header: "Product",
                cell: (p) => <NameCell to={`/dashboard/products/${p._id}`} name={p.title} image={p.imageCover} />,
              },
              { header: "Sold", cell: (p) => p.sold },
              { header: "Price", cell: (p) => formatMoney(p.paymentPrice) },
            ]}
          />
        </section>
      </div>
    </>
  );
}
