"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { createDepartment } from "@/app/(protected)/database/actions";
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

export function AddDepartmentDialog() {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function formAction(formData: FormData) {
    setIsPending(true);

    const result: ActionState = (await createDepartment(formData)) ?? {};

    if (result.error) {
      toast.error(result.error);
      setIsPending(false);
      return;
    }

    if (result.success) {
      toast.success(result.success);
      formRef.current?.reset();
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
        <Button>Add Department</Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Department</DialogTitle>
          <DialogDescription>
            Create a new department for contract and SPK management.
          </DialogDescription>
        </DialogHeader>

        <form ref={formRef} action={formAction} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Department Name
            </label>
            <Input
              id="name"
              name="name"
              placeholder="Example: Procurement"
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
              {isPending ? "Saving..." : "Save Department"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
