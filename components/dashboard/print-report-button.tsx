"use client";

import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

type PrintReportButtonProps = {
  slug: string;
  contractId: string;
};

export function PrintReportButton({
  slug,
  contractId,
}: PrintReportButtonProps) {
  return (
    <Button
      onClick={() => window.open(`/report/${slug}/${contractId}`, "_blank")}
    >
      <Printer className="mr-2 h-4 w-4" />
      Print Report
    </Button>
  );
}
