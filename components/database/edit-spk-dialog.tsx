"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { updateSpkAction } from "@/app/(protected)/database/[slug]/[contractId]/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SPKStatus } from "@prisma/client";

type EditSpkDialogProps = {
  spk: {
    id: string;
    noSpk: string;
    judulSpk: string;
    mulai: Date;
    selesaiTarget: Date | null;
    selesaiActual: Date | null;
    nilaiSpk: number;
    realisasiAktual: number;
    purchaseRequest: string | null;
    releaseOrder: string | null;
    serviceAcceptance: string | null;
    area: string | null;
    statusSpk: SPKStatus;
    progressSpk: number;
  };
  departmentSlug: string;
  contractId: string;
};

function toDateInputValue(date: Date | null) {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 10);
}

export function EditSpkDialog({
  spk,
  departmentSlug,
  contractId,
}: EditSpkDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [noSpk, setNoSpk] = useState(spk.noSpk);
  const [judulSpk, setJudulSpk] = useState(spk.judulSpk);
  const [mulai, setMulai] = useState(toDateInputValue(spk.mulai));
  const [selesaiTarget, setSelesaiTarget] = useState(
    toDateInputValue(spk.selesaiTarget),
  );
  const [selesaiActual, setSelesaiActual] = useState(
    toDateInputValue(spk.selesaiActual),
  );
  const [nilaiSpk, setNilaiSpk] = useState(String(spk.nilaiSpk));
  const [realisasiAktual, setRealisasiAktual] = useState(
    String(spk.realisasiAktual),
  );
  const [progressSpk, setProgressSpk] = useState(String(spk.progressSpk));
  const [statusSpk, setStatusSpk] = useState<string>(spk.statusSpk);
  const [area, setArea] = useState(spk.area ?? "");
  const [purchaseRequest, setPurchaseRequest] = useState(
    spk.purchaseRequest ?? "",
  );
  const [releaseOrder, setReleaseOrder] = useState(spk.releaseOrder ?? "");
  const [serviceAcceptance, setServiceAcceptance] = useState(
    spk.serviceAcceptance ?? "",
  );

  function resetFormFromProps() {
    setNoSpk(spk.noSpk);
    setJudulSpk(spk.judulSpk);
    setMulai(toDateInputValue(spk.mulai));
    setSelesaiTarget(toDateInputValue(spk.selesaiTarget));
    setSelesaiActual(toDateInputValue(spk.selesaiActual));
    setNilaiSpk(String(spk.nilaiSpk));
    setRealisasiAktual(String(spk.realisasiAktual));
    setProgressSpk(String(spk.progressSpk));
    setStatusSpk(spk.statusSpk);
    setArea(spk.area ?? "");
    setPurchaseRequest(spk.purchaseRequest ?? "");
    setReleaseOrder(spk.releaseOrder ?? "");
    setServiceAcceptance(spk.serviceAcceptance ?? "");
  }

  async function handleSubmit() {
    const formData = new FormData();

    formData.set("spkId", spk.id);
    formData.set("departmentSlug", departmentSlug);
    formData.set("contractId", contractId);

    formData.set("noSpk", noSpk);
    formData.set("judulSpk", judulSpk);
    formData.set("mulai", mulai);
    formData.set("selesaiTarget", selesaiTarget);
    formData.set("selesaiActual", selesaiActual);
    formData.set("nilaiSpk", nilaiSpk);
    formData.set("realisasiAktual", realisasiAktual);
    formData.set("progressSpk", progressSpk);
    formData.set("statusSpk", statusSpk);
    formData.set("area", area);
    formData.set("purchaseRequest", purchaseRequest);
    formData.set("releaseOrder", releaseOrder);
    formData.set("serviceAcceptance", serviceAcceptance);

    startTransition(async () => {
      const result = await updateSpkAction(
        { success: false, message: "" },
        formData,
      );

      if (result.success) {
        toast.success(result.message);
        setOpen(false);
        router.refresh();
        return;
      }

      toast.error(result.message);
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);

        if (!value) {
          resetFormFromProps();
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
          <DialogTitle>Edit SPK</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="edit-noSpk">No SPK</Label>
            <Input
              id="edit-noSpk"
              value={noSpk}
              onChange={(e) => setNoSpk(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-judulSpk">Judul SPK</Label>
            <Input
              id="edit-judulSpk"
              value={judulSpk}
              onChange={(e) => setJudulSpk(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-mulai">Mulai</Label>
            <Input
              id="edit-mulai"
              type="date"
              value={mulai}
              onChange={(e) => setMulai(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-selesaiTarget">Selesai Target</Label>
            <Input
              id="edit-selesaiTarget"
              type="date"
              value={selesaiTarget}
              onChange={(e) => setSelesaiTarget(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-selesaiActual">Selesai Actual</Label>
            <Input
              id="edit-selesaiActual"
              type="date"
              value={selesaiActual}
              onChange={(e) => setSelesaiActual(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-nilaiSpk">Nilai SPK</Label>
            <Input
              id="edit-nilaiSpk"
              type="number"
              value={nilaiSpk}
              onChange={(e) => setNilaiSpk(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-realisasiAktual">Realisasi Aktual</Label>
            <Input
              id="edit-realisasiAktual"
              type="number"
              value={realisasiAktual}
              onChange={(e) => setRealisasiAktual(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-progressSpk">Progress SPK (%)</Label>
            <Input
              id="edit-progressSpk"
              type="number"
              min="0"
              max="100"
              value={progressSpk}
              onChange={(e) => setProgressSpk(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-statusSpk">Status SPK</Label>
            <select
              id="edit-statusSpk"
              value={statusSpk}
              onChange={(e) => setStatusSpk(e.target.value)}
              className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm"
            >
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="DELAYED">DELAYED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-area">Area</Label>
            <Input
              id="edit-area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-purchaseRequest">Purchase Request</Label>
            <Input
              id="edit-purchaseRequest"
              value={purchaseRequest}
              onChange={(e) => setPurchaseRequest(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-releaseOrder">Release Order</Label>
            <Input
              id="edit-releaseOrder"
              value={releaseOrder}
              onChange={(e) => setReleaseOrder(e.target.value)}
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="edit-serviceAcceptance">Service Acceptance</Label>
            <Input
              id="edit-serviceAcceptance"
              value={serviceAcceptance}
              onChange={(e) => setServiceAcceptance(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setOpen(false);
              resetFormFromProps();
            }}
          >
            Cancel
          </Button>

          <Button type="button" disabled={isPending} onClick={handleSubmit}>
            {isPending ? "Saving..." : "Update SPK"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
