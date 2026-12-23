import { Outlet, useOutletContext } from "react-router";

import { PageHeader, PageState, RouteTabs } from "@/components/common";
import { useAdmin } from "@/features/layout/session-context";
import { useItem } from "@/lib/queries";
import type { User } from "@/lib/types";

export const useMe = () => useOutletContext<User>();

const BASE = "/dashboard/account";

export default function AccountLayout() {
  const admin = useAdmin();
  const { data: me, error } = useItem<User>("users", admin.id);

  if (!me) return <PageState back="/dashboard" error={error} />;

  return (
    <>
      <PageHeader title="My account" description={me.email} />
      <RouteTabs
        tabs={[
          { to: BASE, label: "Profile", end: true },
          { to: `${BASE}/addresses`, label: "Addresses" },
          { to: `${BASE}/wishlist`, label: "Wishlist" },
          { to: `${BASE}/cart`, label: "Cart" },
        ]}
      />
      <Outlet context={me} />
    </>
  );
}
