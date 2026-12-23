import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Boxes,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  Star,
  Tags,
  Ticket,
  Users,
} from "lucide-react";
import {
  Link,
  Outlet,
  useLoaderData,
  useLocation,
  useNavigate,
  type LoaderFunctionArgs,
} from "react-router";

import { Thumb } from "@/components/common";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { useItem } from "@/lib/queries";
import type { User } from "@/lib/types";
import { requireAdmin } from "@/server/session.server";

import { SessionContext, useAdmin } from "./session-context";

export async function loader({ request }: LoaderFunctionArgs) {
  const { user } = await requireAdmin(request);
  return { user };
}

// The session is checked on entry; after that the API proxy rejects a dead session.
export const shouldRevalidate = () => false;

const NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/dashboard/orders", label: "Orders", icon: ShoppingBag },
  { to: "/dashboard/products", label: "Products", icon: Package },
  { to: "/dashboard/categories", label: "Categories", icon: Boxes },
  { to: "/dashboard/subcategories", label: "Subcategories", icon: FolderTree },
  { to: "/dashboard/brands", label: "Brands", icon: Tags },
  { to: "/dashboard/coupons", label: "Coupons", icon: Ticket },
  { to: "/dashboard/reviews", label: "Reviews", icon: Star },
  { to: "/dashboard/users", label: "Users", icon: Users },
];

function AppSidebar() {
  const admin = useAdmin();
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const me = useItem<User>("users", admin.id);

  const logout = useMutation({
    mutationFn: () => fetch("/session", { method: "DELETE" }),
    onSuccess: async () => {
      await navigate("/", { replace: true });
      queryClient.clear();
    },
  });

  const isActive = (to: string) =>
    to === "/dashboard" ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link
          to="/dashboard"
          className="truncate px-2 py-1.5 text-xl font-bold group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:text-center"
        >
          <span className="group-data-[collapsible=icon]:hidden">Souqly</span>
          <span className="hidden group-data-[collapsible=icon]:inline">S</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map(({ to, label, icon: Icon }) => (
                <SidebarMenuItem key={to}>
                  <SidebarMenuButton asChild isActive={isActive(to)} tooltip={label}>
                    <Link to={to} onClick={() => setOpenMobile(false)}>
                      <Icon />
                      <span>{label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              tooltip="My account"
              isActive={isActive("/dashboard/account")}
            >
              <Link to="/dashboard/account" onClick={() => setOpenMobile(false)}>
                <Thumb round image={me.data?.image} name={me.data?.name ?? admin.name} />
                <span className="truncate">{me.data?.name ?? admin.name}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Sign out" disabled={logout.isPending} onClick={() => logout.mutate()}>
              <LogOut />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

export default function DashboardLayout() {
  const { user } = useLoaderData<typeof loader>();

  return (
    <SessionContext value={user}>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="min-w-0">
          <div className="flex h-12 items-center gap-2 border-b px-4">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4" />
            <span className="text-sm text-muted-foreground">Souqly admin</span>
          </div>
          <div className="min-w-0 space-y-6 p-4 md:p-6">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </SessionContext>
  );
}
