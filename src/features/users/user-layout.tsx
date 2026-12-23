import { Pencil } from "lucide-react";
import { Outlet, useOutletContext, useParams } from "react-router";

import { PageHeader, PageState, RouteTabs, Thumb } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useItem } from "@/lib/queries";
import type { User } from "@/lib/types";

import { UserBadges } from "./user-badges";
import { EditUserDialog } from "./user-forms";

export const useViewedUser = () => useOutletContext<User>();

export default function UserLayout() {
  const { userId = "" } = useParams();
  const { data: user, error } = useItem<User>("users", userId);

  if (!user) return <PageState back="/dashboard/users" error={error} />;

  const base = `/dashboard/users/${user._id}`;
  return (
    <>
      <PageHeader back="/dashboard/users" title={user.name} description={user.email}>
        <EditUserDialog
          user={user}
          trigger={
            <Button variant="outline">
              <Pencil /> Edit
            </Button>
          }
        />
      </PageHeader>
      <div className="flex items-center gap-3">
        <Thumb round image={user.image} name={user.name} />
        <span className="text-sm capitalize">{user.role}</span>
        <UserBadges user={user} />
      </div>
      <RouteTabs
        tabs={[
          { to: base, label: "Profile", end: true },
          { to: `${base}/orders`, label: "Orders" },
          { to: `${base}/cart`, label: "Cart" },
          { to: `${base}/reviews`, label: "Reviews" },
          { to: `${base}/wishlist`, label: "Wishlist" },
          { to: `${base}/addresses`, label: "Addresses" },
        ]}
      />
      <Outlet context={user} />
    </>
  );
}
