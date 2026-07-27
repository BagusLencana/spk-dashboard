"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { updateContractAction } from "@/app/(protected)/database/[slug]/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const initialState = {
  success: false,
  message: "",
};

type EditableContractLifecycle = "ACTIVE" | "COMPLETED" | "CANCELLED";

type EditContractDialogProps = {
  contract: {
    id: string;
    contractNo: string;
    title: string;
    vendorName: string | null;
    description: string | null;
    startDate: Date | null;
    endDate: Date | null;
    completionDate: Date | null;
    contractValue: string;
    lifecycle: "ACTIVE" | "COMPLETED" | "CANCELLED" | "ARCHIVED";
  };
  departmentSlug: string;
};

function formatDateInput(date: Date | null) {
  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getEditableLifecycle(
  lifecycle: EditContractDialogProps["contract"]["lifecycle"],
): EditableContractLifecycle {
  return lifecycle === "ARCHIVED" ? "ACTIVE" : lifecycle;
}

export function EditContractDialog({
  contract,
  departmentSlug,
}: EditContractDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const [lifecycle, setLifecycle] = useState<EditableContractLifecycle>(
    getEditableLifecycle(contract.lifecycle),
  );

  const [state, formAction, pending] = useActionState(
    updateContractAction,
    initialState,
  );

  const defaultStartDate = useMemo(
    () => formatDateInput(contract.startDate),
    [contract.startDate],
  );

  const defaultEndDate = useMemo(
    () => formatDateInput(contract.endDate),
    [contract.endDate],
  );

  const defaultCompletionDate = useMemo(
    () => formatDateInput(contract.completionDate),
    [contract.completionDate],
  );

  useEffect(() => {
    if (!state.message) return;

    if (state.success) {
      toast.success(state.message);

      const timer = setTimeout(() => {
        setOpen(false);
        router.refresh();
      }, 0);

      return () => clearTimeout(timer);
    }

    toast.error(state.message);
  }, [state.success, state.message, router]);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);

        if (nextOpen) {
          setLifecycle(getEditableLifecycle(contract.lifecycle));
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" type="button">
          Edit
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Contract</DialogTitle>
          <DialogDescription>
            Update the selected contract data.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-5">
          <input type="hidden" name="contractId" value={contract.id} />
          <input type="hidden" name="departmentSlug" value={departmentSlug} />
          <input type="hidden" name="lifecycle" value={lifecycle} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`contractNo-${contract.id}`}>Contract No</Label>
              <Input
                id={`contractNo-${contract.id}`}
                name="contractNo"
                defaultValue={contract.contractNo}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`vendorName-${contract.id}`}>Vendor</Label>
              <Input
                id={`vendorName-${contract.id}`}
                name="vendorName"
                defaultValue={contract.vendorName ?? ""}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor={`title-${contract.id}`}>Title</Label>
              <Input
                id={`title-${contract.id}`}
                name="title"
                defaultValue={contract.title}
                required
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor={`description-${contract.id}`}>Description</Label>
              <Textarea
                id={`description-${contract.id}`}
                name="description"
                defaultValue={contract.description ?? ""}
                placeholder="Enter contract description"
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`startDate-${contract.id}`}>Start Date</Label>
              <Input
                id={`startDate-${contract.id}`}
                name="startDate"
                type="date"
                defaultValue={defaultStartDate}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`endDate-${contract.id}`}>End Date</Label>
              <Input
                id={`endDate-${contract.id}`}
                name="endDate"
                type="date"
                defaultValue={defaultEndDate}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`completionDate-${contract.id}`}>
                Completion Date
              </Label>
              <Input
                id={`completionDate-${contract.id}`}
                name="completionDate"
                type="date"
                defaultValue={defaultCompletionDate}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`lifecycle-${contract.id}`}>
                Contract Status
              </Label>

              <Select
                value={lifecycle}
                onValueChange={(value) =>
                  setLifecycle(value as EditableContractLifecycle)
                }
              >
                <SelectTrigger id={`lifecycle-${contract.id}`}>
                  <SelectValue placeholder="Select contract status" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`contractValue-${contract.id}`}>
                Contract Value
              </Label>
              <Input
                id={`contractValue-${contract.id}`}
                name="contractValue"
                type="number"
                min="0"
                step="1"
                defaultValue={contract.contractValue}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
