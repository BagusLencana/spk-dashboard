"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { updateDepartment } from "@/app/(protected)/database/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type ActionState = {
  error?: string;
  success?: string;
};

type EditDepartmentDialogProps = {
  id: string;
  name: string;
};

export function EditDepartmentDialog({ id, name }: EditDepartmentDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function formAction(formData: FormData) {
    setIsPending(true);

    const result: ActionState = (await updateDepartment(formData)) ?? {};

    if (result.error) {
      toast.error(result.error);
      setIsPending(false);
      return;
    }

    if (result.success) {
      toast.success(result.success);
      setOpen(false);
    }

    setIsPending(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          formRef.current?.reset();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          Edit
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Department</DialogTitle>
          <DialogDescription>
            Update department name. The department URL slug will also be
            updated.
          </DialogDescription>
        </DialogHeader>

        <form ref={formRef} action={formAction} className="space-y-4">
          <input type="hidden" name="id" value={id} />

          <div className="space-y-2">
            <label
              htmlFor={`department-name-${id}`}
              className="text-sm font-medium"
            >
              Department Name
            </label>
            <Input
              id={`department-name-${id}`}
              name="name"
              defaultValue={name}
              disabled={isPending}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
