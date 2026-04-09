"use client";

import { useActionState } from "react";
import { deleteSpkUpdateAction } from "@/app/dashboard/[slug]/[contractId]/[spkId]/actions";
import { Button } from "@/components/ui/button";

type DeleteSpkUpdateButtonProps = {
  updateId: string;
  spkId: string;
  slug: string;
  contractId: string;
};

const initialState = {
  success: false,
  error: null as string | null,
};

export function DeleteSpkUpdateButton({
  updateId,
  spkId,
  slug,
  contractId,
}: DeleteSpkUpdateButtonProps) {
  const [state, formAction, isPending] = useActionState(
    deleteSpkUpdateAction,
    initialState,
  );

  return (
    <form action={formAction} className="inline-flex">
      <input type="hidden" name="updateId" value={updateId} />
      <input type="hidden" name="spkId" value={spkId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="contractId" value={contractId} />

      <Button
        type="submit"
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={(e) => {
          const ok = window.confirm("Delete this SPK update?");
          if (!ok) e.preventDefault();
        }}
      >
        {isPending ? "Deleting..." : "Delete"}
      </Button>

      {state.error ? (
        <span className="ml-2 text-xs text-red-600 dark:text-red-400">
          {state.error}
        </span>
      ) : null}
    </form>
  );
}
