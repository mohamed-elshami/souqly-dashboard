import { ApiForm } from "@/components/api-form";
import { Thumb } from "@/components/common";
import { PASSWORD } from "@/components/form-fields";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { cleanForm, formJson } from "@/lib/format";

import { useMe } from "./account-layout";

export default function AccountProfile() {
  const me = useMe();

  return (
    <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent>
          <ApiForm
            success="Profile saved"
            fields={[
              { name: "name", label: "Name", required: true, minLength: 3, maxLength: 30, defaultValue: me.name },
              { name: "age", label: "Age", type: "number", required: true, min: 18, defaultValue: me.age },
              { name: "phone", label: "Phone", required: Boolean(me.phone), pattern: "[0-9]+", title: "Digits only", defaultValue: me.phone },
            ]}
            submit={(data) => api("auth/updateData", { method: "PUT", body: formJson(data) })}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Photo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Thumb round image={me.image} name={me.name} />
          <ApiForm
            reset
            success="Photo updated"
            submitLabel="Upload"
            fields={[{ name: "image", label: "New photo", type: "file", accept: "image/*", required: true }]}
            submit={(data) => api("users/image", { method: "POST", body: cleanForm(data) })}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>You will be signed out afterwards.</CardDescription>
        </CardHeader>
        <CardContent>
          <ApiForm
            success="Password changed. Sign in again."
            submitLabel="Change password"
            fields={[
              { name: "currentPassword", label: "Current password", required: true, ...PASSWORD, help: undefined },
              { name: "password", label: "New password", required: true, ...PASSWORD },
              { name: "rePassword", label: "Repeat new password", type: "password", required: true },
            ]}
            submit={async (data) => {
              await api("auth/updatePassword", { method: "PATCH", body: formJson(data) });
              // The old token is now rejected, so end the session here.
              await fetch("/session", { method: "DELETE" });
              window.location.assign("/");
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
