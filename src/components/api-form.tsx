import { startTransition, useActionState, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { errorMessage } from "@/lib/api";
import { useApiMutation } from "@/lib/mutations";

import { FormFields, type Field } from "./form-fields";

type FormProps = {
  fields: Field[];
  submit: (data: FormData) => Promise<unknown>;
  success: string;
  submitLabel?: string;
  /** Clear the inputs after a successful save. */
  reset?: boolean;
  onDone?: () => void;
};

export function ApiForm({ fields, submit, success, submitLabel = "Save", reset, onDone }: FormProps) {
  const mutation = useApiMutation();
  const [error, dispatch, isPending] = useActionState(
    async (_previous: string | null, { data, form }: { data: FormData; form: HTMLFormElement }) => {
      try {
        await mutation.mutateAsync(() => submit(data));
        toast.success(success);
        if (reset) form.reset();
        onDone?.();
        return null;
      } catch (failure) {
        return errorMessage(failure);
      }
    },
    null,
  );

  return (
    // onSubmit rather than action={}, so a failed save keeps what was typed.
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        startTransition(() => dispatch({ data, form }));
      }}
    >
      <FormFields fields={fields} />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={isPending} className="w-full">
        {isPending && <Spinner />}
        {submitLabel}
      </Button>
    </form>
  );
}

type DialogProps = Omit<FormProps, "onDone" | "reset"> & {
  trigger: ReactNode;
  title: string;
  description?: string;
};

export function FormDialog({ trigger, title, description, ...form }: DialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className={description ? undefined : "sr-only"}>
            {description ?? title}
          </DialogDescription>
        </DialogHeader>
        <ApiForm {...form} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
