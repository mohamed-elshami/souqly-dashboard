import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { ApiForm } from "@/components/api-form";
import { EMAIL, PASSWORD } from "@/components/form-fields";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { formJson } from "@/lib/format";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string>();

  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <title>Reset password · Souqly</title>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Reset your password</CardTitle>
          <CardDescription>
            {email ? `Enter the code sent to ${email}.` : "We email you a six-character code."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {email ? (
            <ApiForm
              key="reset"
              submitLabel="Change password"
              success="Password changed. Sign in with the new one."
              fields={[
                { name: "resetCode", label: "Code", required: true, minLength: 6, maxLength: 6 },
                { name: "password", label: "New password", required: true, ...PASSWORD },
                { name: "rePassword", label: "Repeat new password", required: true, type: "password" },
              ]}
              submit={(data) =>
                api("auth/resetPassword", { method: "PATCH", body: { email, ...formJson(data) } })
              }
              onDone={() => navigate("/")}
            />
          ) : (
            <ApiForm
              key="email"
              submitLabel="Send code"
              success="Code sent"
              fields={[{ name: "email", label: "Email", required: true, ...EMAIL }]}
              submit={async (data) => {
                const body = formJson(data);
                await api("auth/forgotPassword", { method: "PATCH", body });
                setEmail(String(body.email));
              }}
            />
          )}
          <Link to="/" className="block text-center text-sm text-muted-foreground hover:underline">
            Back to sign in
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
