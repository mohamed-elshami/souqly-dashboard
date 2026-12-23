import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";

import { errorMessage } from "./api";

/**
 * Runs a write request, then refreshes what is on screen. The mutation stays pending
 * until the fresh data has arrived, so optimistic UI never flickers back.
 */
export function useApiMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: () => Promise<unknown>) => request(),
    onSettled: () => queryClient.invalidateQueries(),
  });
}

export type Change<T> =
  | { type: "patch"; id: string; patch: Partial<T> }
  | { type: "remove"; id: string };

function applyChange<T extends { _id: string }>(rows: T[], change: Change<T>) {
  if (change.type === "remove") return rows.filter((row) => row._id !== change.id);
  return rows.map((row) => (row._id === change.id ? { ...row, ...change.patch } : row));
}

/**
 * Shows a change immediately with React's useOptimistic while the request runs.
 * If the request fails, React drops the optimistic value and an error is shown.
 */
export function useOptimisticRows<T extends { _id: string }>(serverRows: T[]) {
  const mutation = useApiMutation();
  const [rows, addChange] = useOptimistic(serverRows, applyChange<T>);
  const [isSaving, startTransition] = useTransition();

  const commit = (change: Change<T>, request: () => Promise<unknown>, success: string) =>
    startTransition(async () => {
      addChange(change);
      try {
        await mutation.mutateAsync(request);
        toast.success(success);
      } catch (error) {
        toast.error(errorMessage(error));
      }
    });

  return { rows, commit, isSaving };
}
