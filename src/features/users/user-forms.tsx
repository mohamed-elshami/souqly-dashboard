import { FormDialog } from "@/components/api-form";
import { EMAIL, PASSWORD, type Field } from "@/components/form-fields";
import { useAdmin } from "@/features/layout/session-context";
import { api } from "@/lib/api";
import { formJson } from "@/lib/format";
import type { User } from "@/lib/types";

const profileFields = (user?: User): Field[] => [
  { name: "name", label: "Name", required: true, minLength: 3, maxLength: 30, defaultValue: user?.name },
  { name: "age", label: "Age", type: "number", required: true, min: 18, defaultValue: user?.age },
  // The API can't clear a phone number, so it is required once set.
  { name: "phone", label: "Phone", required: Boolean(user?.phone), pattern: "[0-9]+", title: "Digits only", defaultValue: user?.phone },
];

const roleField = (roles: string[], value: string): Field => ({
  name: "role",
  label: "Role",
  type: "select",
  required: true,
  defaultValue: value,
  options: roles.map((role) => ({ value: role, label: role })),
});

export function AddUserDialog({ trigger }: { trigger: React.ReactNode }) {
  return (
    <FormDialog
      trigger={trigger}
      title="Add user"
      description="The API cannot confirm an email for you, so confirm it in the database before this user signs in."
      success="User added"
      fields={[
        ...profileFields(),
        { name: "email", label: "Email", required: true, ...EMAIL },
        { name: "password", label: "Password", required: true, ...PASSWORD },
        { name: "rePassword", label: "Repeat password", type: "password", required: true },
        roleField(["user", "admin"], "user"),
      ]}
      submit={(data) => api("users", { method: "POST", body: formJson(data) })}
    />
  );
}

const accessFields = (user: User): Field[] => [
  roleField(["user", "seller", "admin"], user.role),
  {
    name: "active",
    label: "Account",
    type: "select",
    required: true,
    defaultValue: String(user.active),
    options: [
      { value: "true", label: "Active" },
      { value: "false", label: "Inactive" },
    ],
  },
];

export function EditUserDialog({ user, trigger }: { user: User; trigger: React.ReactNode }) {
  // Changing your own role or status would lock you out of the dashboard.
  const isSelf = useAdmin().id === user._id;

  return (
    <FormDialog
      trigger={trigger}
      title={`Edit ${user.name}`}
      success="User updated"
      fields={[...profileFields(user), ...(isSelf ? [] : accessFields(user))]}
      submit={(data) => api(`users/${user._id}`, { method: "PUT", body: formJson(data) })}
    />
  );
}

export function ChangePasswordDialog({ user, trigger }: { user: User; trigger: React.ReactNode }) {
  return (
    <FormDialog
      trigger={trigger}
      title={`New password for ${user.name}`}
      description="This signs the user out everywhere."
      success="Password changed"
      fields={[{ name: "password", label: "New password", required: true, ...PASSWORD }]}
      submit={(data) =>
        api("users/changePassword", { method: "PATCH", body: { email: user.email, ...formJson(data) } })
      }
    />
  );
}
