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
  fieldArea: string;
};

export function EditDepartmentDialog({
  id,
  name,
  fieldArea,
}: EditDepartmentDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [selectedField, setSelectedField] = useState(fieldArea);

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

        if (nextOpen) {
          setSelectedField(fieldArea); // reset to current value when open
        }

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
            Update department name and field area. The department URL slug will
            also be updated.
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

          <div className="space-y-2">
            <label htmlFor={`field-area-${id}`} className="text-sm font-medium">
              Field / Area
            </label>

            <select
              id={`field-area-${id}`}
              name="fieldArea"
              value={selectedField}
              onChange={(e) => setSelectedField(e.target.value)}
              disabled={isPending}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="OSF_ZONA_7">OSF Zona 7</option>
              <option value="FIELD_SUBANG">Field Subang</option>
              <option value="FIELD_JATIBARANG">Field Jatibarang</option>
              <option value="FIELD_OGT">Field OGT</option>
              <option value="FIELD_TAMBUN">Field Tambun</option>
            </select>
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
