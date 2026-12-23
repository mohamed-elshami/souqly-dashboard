import { useMutation } from "@tanstack/react-query";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Link, redirect, useNavigate, useSearchParams, type LoaderFunctionArgs } from "react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { errorMessage } from "@/lib/api";
import { getSession } from "@/server/session.server";

export async function loader({ request }: LoaderFunctionArgs) {
  if (await getSession(request)) throw redirect("/dashboard");
  return null;
}

async function signIn(credentials: { email: string; password: string }) {
  const response = await fetch("/session", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(credentials),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "Sign in failed");
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending && <Spinner />}
      Sign in
    </Button>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const login = useMutation({ mutationFn: signIn });
  // Controlled, because React resets a form after its action runs.
  const [email, setEmail] = useState("");

  const [error, formAction] = useActionState(async (_previous: string | null, data: FormData) => {
    try {
      await login.mutateAsync({ email, password: String(data.get("password")) });
      await navigate("/dashboard", { replace: true });
      return null;
    } catch (failure) {
      return errorMessage(failure);
    }
  }, null);

  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <title>Sign in · Souqly</title>
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Souqly</CardTitle>
          <CardDescription>Admin dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-3">
            {params.has("expired") && !error && (
              <p className="text-sm text-muted-foreground">Your session ended. Sign in again.</p>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" autoComplete="current-password" required />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <SubmitButton />
            <Link to="/forgot-password" className="block text-center text-sm text-muted-foreground hover:underline">
              Forgot your password?
            </Link>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
