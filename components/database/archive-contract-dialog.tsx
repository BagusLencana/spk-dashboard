"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  archiveContractAction,
  restoreContractAction,
} from "@/app/(protected)/database/[slug]/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type ArchiveContractDialogProps = {
  contractId: string;
  contractTitle: string;
  departmentSlug: string;
  lifecycle: "ACTIVE" | "COMPLETED" | "CANCELLED" | "ARCHIVED";
};

export function ArchiveContractDialog({
  contractId,
  contractTitle,
  departmentSlug,
  lifecycle,
}: ArchiveContractDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [archiveReason, setArchiveReason] = useState("");
  const [isPending, startTransition] = useTransition();

  const isArchived = lifecycle === "ARCHIVED";

  async function handleSubmit() {
    const formData = new FormData();

    formData.set("contractId", contractId);
    formData.set("departmentSlug", departmentSlug);
    formData.set("archiveReason", archiveReason);

    startTransition(async () => {
      const action = isArchived
        ? restoreContractAction
        : archiveContractAction;

      const result = await action(
        { success: false, message: "" },
        formData,
      );

      if (result.success) {
        toast.success(result.message);
        setOpen(false);
        setArchiveReason("");
        router.refresh();
        return;
      }

      toast.error(result.message);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant={isArchived ? "outline" : "secondary"}
          size="sm"
          type="button"
        >
          {isArchived ? "Restore" : "Archive"}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isArchived ? "Restore Contract" : "Archive Contract"}
          </DialogTitle>

          <DialogDescription>
            {isArchived
              ? `Restore "${contractTitle}" to the active contract list?`
              : `Archive "${contractTitle}"? The contract and all SPK data will be kept.`}
          </DialogDescription>
        </DialogHeader>

        {!isArchived ? (
          <div className="space-y-2">
            <Label htmlFor={`archive-reason-${contractId}`}>
              Archive reason <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id={`archive-reason-${contractId}`}
              value={archiveReason}
              onChange={(event) => setArchiveReason(event.target.value)}
              placeholder="Example: Contract period ended and final work was completed."
              maxLength={500}
              disabled={isPending}
            />
            <p className="text-xs text-muted-foreground">
              The due date alone never archives a contract.
            </p>
          </div>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant={isArchived ? "default" : "secondary"}
            disabled={isPending || (!isArchived && !archiveReason.trim())}
            onClick={handleSubmit}
          >
            {isPending
              ? isArchived
                ? "Restoring..."
                : "Archiving..."
              : isArchived
                ? "Restore"
                : "Archive"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
