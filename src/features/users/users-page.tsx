import { Ban, KeyRound, LockOpen, Plus } from "lucide-react";
import { useState } from "react";

import {
  Confirm,
  DeleteButton,
  EditButton,
  NameCell,
  PageHeader,
  RowActions,
  ViewButton,
} from "@/components/common";
import { DataTable, type Column } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { useAdmin } from "@/features/layout/session-context";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useOptimisticRows } from "@/lib/mutations";
import { useList } from "@/lib/queries";
import type { Role, User } from "@/lib/types";

import { UserBadges } from "./user-badges";
import { AddUserDialog, ChangePasswordDialog, EditUserDialog } from "./user-forms";

const EMPTY: User[] = [];
const ROLES: Role[] = ["user", "seller", "admin"];

export default function UsersPage() {
  const admin = useAdmin();
  const users = useList<User>("users");
  const { rows, commit, isSaving } = useOptimisticRows(users.data ?? EMPTY);
  const [role, setRole] = useState("all");

  const setUserRole = (user: User, next: Role) =>
    commit(
      { type: "patch", id: user._id, patch: { role: next } },
      () => api(`users/${user._id}`, { method: "PUT", body: { role: next } }),
      `${user.name} is now ${next}`,
    );

  const toggleBlock = (user: User) =>
    commit(
      { type: "patch", id: user._id, patch: { blocked: !user.blocked } },
      () =>
        user.blocked
          ? api(`users/${user._id}`, { method: "PUT", body: { blocked: false } })
          : api(`users/${user._id}`, { method: "PATCH" }),
      user.blocked ? `${user.name} unblocked` : `${user.name} blocked`,
    );

  const remove = (user: User) =>
    commit(
      { type: "remove", id: user._id },
      () => api(`users/${user._id}`, { method: "DELETE" }),
      `${user.name} deleted`,
    );

  const columns: Column<User>[] = [
    {
      header: "User",
      sort: (u) => u.name,
      cell: (u) => (
        <NameCell to={`/dashboard/users/${u._id}`} name={u.name} image={u.image} round subtitle={u.email} />
      ),
    },
    {
      header: "Role",
      sort: (u) => u.role,
      cell: (u) => (
        <NativeSelect
          size="sm"
          aria-label={`Role of ${u.name}`}
          value={u.role}
          disabled={u._id === admin.id}
          onChange={(event) => setUserRole(u, event.target.value as Role)}
        >
          {ROLES.map((option) => (
            <NativeSelectOption key={option} value={option}>
              {option}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      ),
    },
    { header: "Status", cell: (u) => <UserBadges user={u} /> },
    { header: "Age", sort: (u) => u.age, cell: (u) => u.age },
    { header: "Joined", sort: (u) => u.createdAt, cell: (u) => formatDate(u.createdAt) },
    {
      header: "",
      cell: (u) => (
        <RowActions>
          <ViewButton to={`/dashboard/users/${u._id}`} label="View user" />
          <EditUserDialog user={u} trigger={<EditButton label="Edit user" />} />
          <ChangePasswordDialog
            user={u}
            trigger={
              <Button variant="ghost" size="icon-sm" aria-label="Set password" title="Set password">
                <KeyRound />
              </Button>
            }
          />
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={u._id === admin.id}
            aria-label={u.blocked ? "Unblock user" : "Block user"}
            title={u.blocked ? "Unblock user" : "Block user"}
            onClick={() => toggleBlock(u)}
          >
            {u.blocked ? <LockOpen /> : <Ban />}
          </Button>
          <Confirm
            title={`Delete ${u.name}?`}
            description="The account is removed for good. Their orders and reviews stay."
            onConfirm={() => remove(u)}
            trigger={<DeleteButton label="Delete user" disabled={u._id === admin.id} />}
          />
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Users" description={users.data && `${users.data.length} accounts`}>
        <AddUserDialog
          trigger={
            <Button>
              <Plus /> Add user
            </Button>
          }
        />
      </PageHeader>
      <DataTable
        columns={columns}
        data={role === "all" ? rows : rows.filter((user) => user.role === role)}
        search={(u) => `${u.name} ${u.email} ${u.phone ?? ""}`}
        isLoading={users.isPending}
        isBusy={isSaving}
        error={users.error}
        onRetry={() => users.refetch()}
        toolbar={
          <NativeSelect aria-label="Filter by role" value={role} onChange={(e) => setRole(e.target.value)}>
            <NativeSelectOption value="all">All roles</NativeSelectOption>
            {ROLES.map((option) => (
              <NativeSelectOption key={option} value={option}>
                {option}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        }
      />
    </>
  );
}
