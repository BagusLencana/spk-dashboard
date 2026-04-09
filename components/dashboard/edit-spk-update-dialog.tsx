"use client";

import { useActionState, useEffect, useState } from "react";
import { updateSpkUpdateAction } from "@/app/dashboard/[slug]/[contractId]/[spkId]/actions";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type EditSpkUpdateDialogProps = {
  update: {
    id: string;
    title: string;
    description: string | null;
    category: string;
    priority: string;
    status: string;
    dueDate: Date | null;
  };
  spkId: string;
  slug: string;
  contractId: string;
};

const initialState = {
  success: false,
  error: null as string | null,
};

function formatDateInput(value: Date | null) {
  if (!value) return "";
  const d = new Date(value);
  const year = d.getFullYear();
  const month = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function EditSpkUpdateDialog({
  update,
  spkId,
  slug,
  contractId,
}: EditSpkUpdateDialogProps) {
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    updateSpkUpdateAction,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      setOpen(false);
    }
  }, [state.success]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          Edit
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit SPK Update</DialogTitle>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="updateId" value={update.id} />
          <input type="hidden" name="spkId" value={spkId} />
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="contractId" value={contractId} />

          <div className="space-y-2">
            <Label htmlFor={`title-${update.id}`}>Title</Label>
            <Input
              id={`title-${update.id}`}
              name="title"
              defaultValue={update.title}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`description-${update.id}`}>Description</Label>
            <Textarea
              id={`description-${update.id}`}
              name="description"
              defaultValue={update.description ?? ""}
              rows={4}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor={`category-${update.id}`}>Category</Label>
              <select
                id={`category-${update.id}`}
                name="category"
                defaultValue={update.category}
                className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="GENERAL">General</option>
                <option value="PROCUREMENT">Procurement</option>
                <option value="DOCUMENT">Document</option>
                <option value="VENDOR">Vendor</option>
                <option value="ENGINEERING">Engineering</option>
                <option value="CONSTRUCTION">Construction</option>
                <option value="QAQC">QAQC</option>
                <option value="HSSE">HSSE</option>
                <option value="PAYMENT">Payment</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`priority-${update.id}`}>Priority</Label>
              <select
                id={`priority-${update.id}`}
                name="priority"
                defaultValue={update.priority}
                className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`status-${update.id}`}>Status</Label>
              <select
                id={`status-${update.id}`}
                name="status"
                defaultValue={update.status}
                className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`dueDate-${update.id}`}>Due Date</Label>
            <Input
              id={`dueDate-${update.id}`}
              name="dueDate"
              type="date"
              defaultValue={formatDateInput(update.dueDate)}
            />
          </div>

          {state.error ? (
            <p className="text-sm text-red-600 dark:text-red-400">
              {state.error}
            </p>
          ) : null}

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
