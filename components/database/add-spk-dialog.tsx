"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { createSpkAction } from "@/app/(protected)/database/[slug]/[contractId]/actions";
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

type AddSpkDialogProps = {
  contractId: string;
  departmentId: string;
  departmentSlug: string;
};

export function AddSpkDialog({
  contractId,
  departmentId,
  departmentSlug,
}: AddSpkDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [noSpk, setNoSpk] = useState("");
  const [judulSpk, setJudulSpk] = useState("");
  const [mulai, setMulai] = useState("");
  const [selesaiTarget, setSelesaiTarget] = useState("");
  const [selesaiActual, setSelesaiActual] = useState("");
  const [nilaiSpk, setNilaiSpk] = useState("");
  const [realisasiAktual, setRealisasiAktual] = useState("");
  // const [progressSpk, setProgressSpk] = useState("0");
  const [statusSpk, setStatusSpk] = useState("IN_PROGRESS");
  const [area, setArea] = useState("");
  const [purchaseRequest, setPurchaseRequest] = useState("");
  const [releaseOrder, setReleaseOrder] = useState("");
  const [serviceAcceptance, setServiceAcceptance] = useState("");

  function resetForm() {
    setNoSpk("");
    setJudulSpk("");
    setMulai("");
    setSelesaiTarget("");
    setSelesaiActual("");
    setNilaiSpk("");
    setRealisasiAktual("");
    // setProgressSpk("0");
    setStatusSpk("IN_PROGRESS");
    setArea("");
    setPurchaseRequest("");
    setReleaseOrder("");
    setServiceAcceptance("");
  }

  async function handleSubmit() {
    const formData = new FormData();

    formData.set("contractId", contractId);
    formData.set("departmentId", departmentId);
    formData.set("departmentSlug", departmentSlug);

    formData.set("noSpk", noSpk);
    formData.set("judulSpk", judulSpk);
    formData.set("mulai", mulai);
    formData.set("selesaiTarget", selesaiTarget);
    formData.set("selesaiActual", selesaiActual);
    formData.set("nilaiSpk", nilaiSpk);
    formData.set("realisasiAktual", realisasiAktual);
    // formData.set("progressSpk", progressSpk);
    formData.set("statusSpk", statusSpk);
    formData.set("area", area);
    formData.set("purchaseRequest", purchaseRequest);
    formData.set("releaseOrder", releaseOrder);
    formData.set("serviceAcceptance", serviceAcceptance);

    startTransition(async () => {
      const result = await createSpkAction(
        { success: false, message: "" },
        formData,
      );

      if (result.success) {
        toast.success(result.message);
        setOpen(false);
        resetForm();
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
          resetForm();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button type="button">Add SPK</Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add SPK</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="noSpk">No SPK</Label>
            <Input
              id="noSpk"
              value={noSpk}
              onChange={(e) => setNoSpk(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="judulSpk">Judul SPK</Label>
            <Input
              id="judulSpk"
              value={judulSpk}
              onChange={(e) => setJudulSpk(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mulai">Mulai</Label>
            <Input
              id="mulai"
              type="date"
              value={mulai}
              onChange={(e) => setMulai(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="selesaiTarget">Selesai Target</Label>
            <Input
              id="selesaiTarget"
              type="date"
              value={selesaiTarget}
              onChange={(e) => setSelesaiTarget(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="selesaiActual">Selesai Actual</Label>
            <Input
              id="selesaiActual"
              type="date"
              value={selesaiActual}
              onChange={(e) => setSelesaiActual(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nilaiSpk">Nilai SPK</Label>
            <Input
              id="nilaiSpk"
              type="number"
              value={nilaiSpk}
              onChange={(e) => setNilaiSpk(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="realisasiAktual">Realisasi Aktual</Label>
            <Input
              id="realisasiAktual"
              type="number"
              value={realisasiAktual}
              onChange={(e) => setRealisasiAktual(e.target.value)}
            />
          </div>

          {/* <div className="space-y-2">
            <Label htmlFor="progressSpk">Progress SPK (%)</Label>
            <Input
              id="progressSpk"
              type="number"
              min="0"
              max="100"
              value={progressSpk}
              onChange={(e) => setProgressSpk(e.target.value)}
            />
          </div> */}

          <div className="space-y-2">
            <Label htmlFor="statusSpk">Status SPK</Label>
            <select
              id="statusSpk"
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
            <Label htmlFor="area">Area</Label>
            <Input
              id="area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="purchaseRequest">Purchase Request</Label>
            <Input
              id="purchaseRequest"
              value={purchaseRequest}
              onChange={(e) => setPurchaseRequest(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="releaseOrder">Release Order</Label>
            <Input
              id="releaseOrder"
              value={releaseOrder}
              onChange={(e) => setReleaseOrder(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="serviceAcceptance">Service Acceptance</Label>
            <Input
              id="serviceAcceptance"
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
              resetForm();
            }}
          >
            Cancel
          </Button>

          <Button type="button" disabled={isPending} onClick={handleSubmit}>
            {isPending ? "Saving..." : "Save SPK"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
