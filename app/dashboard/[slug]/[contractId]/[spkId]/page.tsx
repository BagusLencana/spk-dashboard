import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getDatabaseErrorMessage } from "@/lib/database-error";
import { getCurrentUser } from "@/lib/auth";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import { AddSpkUpdateDialog } from "@/components/dashboard/add-spk-update-dialog";
import { EditSpkUpdateDialog } from "@/components/dashboard/edit-spk-update-dialog";
import { DeleteSpkUpdateButton } from "@/components/dashboard/delete-spk-update-button";

type PageProps = {
  params: Promise<{
    slug: string;
    contractId: string;
    spkId: string;
  }>;
};

type SpkIssue = "Delayed" | "Exceeded Budget";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: Date | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatDateTime(value: Date | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function clampPercent(value: number) {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

function getStatusBadgeClass(status: string) {
  switch (status) {
    case "COMPLETED":
      return "border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
    case "IN_PROGRESS":
      return "border-blue-200 bg-blue-100 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300";
    case "DELAYED":
      return "border-amber-200 bg-amber-100 text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300";
    case "CANCELLED":
      return "border-rose-200 bg-rose-100 text-rose-700 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-300";
    default:
      return "";
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "COMPLETED":
      return "Completed";
    case "IN_PROGRESS":
      return "In Progress";
    case "DELAYED":
      return "Delayed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
}

function getIssueBadgeClass(issue: SpkIssue) {
  switch (issue) {
    case "Delayed":
      return "border-red-200 bg-red-100 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400";
    case "Exceeded Budget":
      return "border-rose-200 bg-rose-100 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-400";
    default:
      return "";
  }
}

function getUpdateCategoryClass(category: string) {
  switch (category) {
    case "PROCUREMENT":
      return "border-amber-200 bg-amber-100 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400";
    case "DOCUMENT":
      return "border-sky-200 bg-sky-100 text-sky-700 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-400";
    case "VENDOR":
      return "border-violet-200 bg-violet-100 text-violet-700 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-400";
    case "ENGINEERING":
      return "border-blue-200 bg-blue-100 text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-400";
    case "CONSTRUCTION":
      return "border-orange-200 bg-orange-100 text-orange-700 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-400";
    case "QAQC":
      return "border-cyan-200 bg-cyan-100 text-cyan-700 dark:border-cyan-900 dark:bg-cyan-950/40 dark:text-cyan-400";
    case "HSSE":
      return "border-red-200 bg-red-100 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400";
    case "PAYMENT":
      return "border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400";
    default:
      return "border-muted bg-muted/40 text-muted-foreground";
  }
}

function getUpdatePriorityClass(priority: string) {
  switch (priority) {
    case "CRITICAL":
      return "border-red-200 bg-red-100 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400";
    case "HIGH":
      return "border-orange-200 bg-orange-100 text-orange-700 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-400";
    case "MEDIUM":
      return "border-amber-200 bg-amber-100 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400";
    case "LOW":
      return "border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400";
    default:
      return "border-muted bg-muted/40 text-muted-foreground";
  }
}

function getUpdateStatusClass(status: string) {
  switch (status) {
    case "OPEN":
      return "border-red-200 bg-red-100 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400";
    case "IN_PROGRESS":
      return "border-blue-200 bg-blue-100 text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-400";
    case "RESOLVED":
      return "border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400";
    case "CLOSED":
      return "border-muted bg-muted/40 text-muted-foreground";
    default:
      return "border-muted bg-muted/40 text-muted-foreground";
  }
}

function formatEnumLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getProgressTimeline(spk: {
  mulai: Date | null;
  selesaiTarget: Date | null;
}) {
  if (!spk.mulai || !spk.selesaiTarget) return null;

  const start = new Date(spk.mulai).getTime();
  const target = new Date(spk.selesaiTarget).getTime();
  const now = Date.now();

  const totalDuration = target - start;
  const elapsedDuration = now - start;

  if (totalDuration <= 0) return null;

  const progressTimeline = (elapsedDuration / totalDuration) * 100;

  return Math.max(0, Math.min(100, progressTimeline));
}

function getSpkIssues(spk: {
  statusSpk: string;
  selesaiTarget: Date | null;
  nilaiSpk: number;
  totalRealization: number;
}): SpkIssue[] {
  const issues: SpkIssue[] = [];
  const today = new Date();

  if (spk.statusSpk === "CANCELLED" || spk.statusSpk === "COMPLETED") {
    return issues;
  }

  if (spk.selesaiTarget && new Date(spk.selesaiTarget) < today) {
    issues.push("Delayed");
  }

  if (spk.totalRealization > spk.nilaiSpk) {
    issues.push("Exceeded Budget");
  }

  return issues;
}

function getTimelineInfo(spk: {
  selesaiTarget: Date | null;
  selesaiActual: Date | null;
  statusSpk: string;
}) {
  const today = new Date();
  const isCancelled = spk.statusSpk === "CANCELLED";
  const isCompleted = spk.statusSpk === "COMPLETED";

  if (isCancelled) {
    return {
      label: "SPK was cancelled",
      description:
        "This SPK is kept for history and monitoring, but should not be counted in active dashboard totals.",
      daysText: "-",
    };
  }

  if (isCompleted) {
    return {
      label: "SPK completed",
      description: spk.selesaiActual
        ? `Completed on ${formatDate(spk.selesaiActual)}`
        : "Marked as completed.",
      daysText: "-",
    };
  }

  if (!spk.selesaiTarget) {
    return {
      label: "No target date",
      description: "Target finish date has not been set yet.",
      daysText: "-",
    };
  }

  const diffMs = new Date(spk.selesaiTarget).getTime() - today.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      label: "Past target date",
      description: `This SPK is ${Math.abs(
        diffDays,
      )} day(s) past its target finish date.`,
      daysText: `${Math.abs(diffDays)} day(s) overdue`,
    };
  }

  if (diffDays === 0) {
    return {
      label: "Due today",
      description: "This SPK reaches its target finish date today.",
      daysText: "Due today",
    };
  }

  return {
    label: "On schedule window",
    description: `${diffDays} day(s) remaining until target finish date.`,
    daysText: `${diffDays} day(s) remaining`,
  };
}

export default async function SpkDetailPage({ params }: PageProps) {
  const { slug, contractId, spkId } = await params;
  const currentUser = await getCurrentUser();
  const hasUpdatePermission =
    currentUser?.role === "ADMIN" || currentUser?.role === "SUPERADMIN";

  const { spk, errorMessage } = await prisma.sPK
    .findFirst({
      where: {
        id: spkId,
        contractId,
        contract: {
          department: {
            slug,
          },
        },
      },
      include: {
        contract: {
          include: {
            department: true,
          },
        },
        createdBy: true,
        updatedBy: true,
        updates: {
          orderBy: {
            createdAt: "desc",
          },
          include: {
            createdBy: true,
            updatedBy: true,
          },
        },
      },
    })
    .then((data) => ({
      spk: data,
      errorMessage: null as string | null,
    }))
    .catch((error) => {
      console.error("SPK detail page error:", error);
      return {
        spk: null,
        errorMessage: getDatabaseErrorMessage(
          error,
          "Failed to load SPK detail.",
        ),
      };
    });

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Dashboard / SPK Detail
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">SPK Detail</h1>
        </div>

        <Alert variant="destructive">
          <AlertTitle>Failed to load SPK detail</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!spk) {
    notFound();
  }

  const isArchived = spk.contract.lifecycle === "ARCHIVED";
  const canManageUpdates = hasUpdatePermission && !isArchived;
  const isCancelled = spk.statusSpk === "CANCELLED";
  const nilaiSpk = Number(spk.nilaiSpk);
  const totalRealization = Number(spk.realisasiAktual);
  const remainingBudget = nilaiSpk - totalRealization;
  const realizationPercent =
    nilaiSpk > 0 ? (totalRealization / nilaiSpk) * 100 : 0;

  const progressTimelineRaw = getProgressTimeline({
    mulai: spk.mulai,
    selesaiTarget: spk.selesaiTarget,
  });

  const progressTimeline = clampPercent(progressTimelineRaw ?? 0);

  const issues = getSpkIssues({
    statusSpk: spk.statusSpk,
    selesaiTarget: spk.selesaiTarget,
    nilaiSpk,
    totalRealization,
  });

  const timelineInfo = getTimelineInfo({
    selesaiTarget: spk.selesaiTarget,
    selesaiActual: spk.selesaiActual,
    statusSpk: spk.statusSpk,
  });

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link
            href={`/dashboard${isArchived ? "?view=archived" : ""}`}
            className="transition-colors hover:text-foreground"
          >
            Dashboard
          </Link>
          <span>/</span>
          <Link
            href={`/dashboard/${spk.contract.department.slug}${
              isArchived ? "?view=archived" : ""
            }`}
            className="transition-colors hover:text-foreground"
          >
            {spk.contract.department.name}
          </Link>
          <span>/</span>
          <Link
            href={`/dashboard/${spk.contract.department.slug}/${spk.contract.id}`}
            className="transition-colors hover:text-foreground"
          >
            {spk.contract.contractNo}
          </Link>
          <span>/</span>
          <span className="text-foreground">{spk.noSpk}</span>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              {spk.judulSpk}
            </h1>

            <div className="flex flex-wrap items-center gap-2">
              {isArchived ? (
                <Badge className="border-slate-600 bg-slate-700 text-white">
                  Archived
                </Badge>
              ) : null}

              <Badge
                variant="outline"
                className={getStatusBadgeClass(spk.statusSpk)}
              >
                {getStatusLabel(spk.statusSpk)}
              </Badge>

              <Badge variant="secondary">{spk.noSpk}</Badge>

              {spk.area ? <Badge variant="outline">{spk.area}</Badge> : null}

              {issues.map((issue) => (
                <Badge
                  key={issue}
                  variant="outline"
                  className={getIssueBadgeClass(issue)}
                >
                  {issue}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isArchived ? (
        <Alert className="border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-100">
          <AlertTitle>Archived contract — read-only SPK</AlertTitle>
          <AlertDescription>
            <span className="block">
              This SPK belongs to archived contract{" "}
              {spk.contract.contractNo}. It remains available as historical
              data, but operational updates are disabled.
            </span>
            <span className="mt-2 block">
              Archived {formatDate(spk.contract.archivedAt)}
              {spk.contract.archivedByName
                ? ` by ${spk.contract.archivedByName}`
                : ""}
              .
            </span>
            {spk.contract.archiveReason ? (
              <span className="mt-1 block">
                Reason: {spk.contract.archiveReason}
              </span>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : null}

      {isCancelled ? (
        <Alert className="border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-100">
          <AlertTitle>Cancelled SPK</AlertTitle>
          <AlertDescription>
            This SPK is displayed for history and traceability. It should remain
            visible on detail and history pages, but it should not be counted in
            active dashboard totals, contract summaries, financial totals, or
            attention lists.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              SPK Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{formatCurrency(nilaiSpk)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Realization
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatCurrency(totalRealization)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {realizationPercent.toFixed(1)}% of SPK value
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Remaining Budget
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {formatCurrency(remainingBudget)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Informational only for this SPK detail page
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Timeline Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              {isCancelled ? "Cancelled" : `${progressTimeline.toFixed(1)}%`}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Based on start date and target finish date
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Timeline & Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Start Date</p>
                <p className="font-medium">{formatDate(spk.mulai)}</p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Target Finish</p>
                <p className="font-medium">{formatDate(spk.selesaiTarget)}</p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Actual Finish</p>
                <p className="font-medium">{formatDate(spk.selesaiActual)}</p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">
                  Progress Timeline
                </p>
                <p className="font-medium">
                  {progressTimelineRaw === null
                    ? "-"
                    : `${progressTimeline.toFixed(1)}%`}
                </p>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium">
                  {isCancelled
                    ? "Timeline Progress (historical)"
                    : "Timeline Progress"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isCancelled
                    ? "Cancelled"
                    : `${progressTimeline.toFixed(1)}%`}
                </p>
              </div>

              <Progress value={isCancelled ? 0 : progressTimeline} />

              <div className="space-y-1">
                <p className="text-sm font-medium">{timelineInfo.label}</p>
                <p className="text-sm text-muted-foreground">
                  {timelineInfo.description}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-sm font-medium">Current Issues</p>

                {issues.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {issues.map((issue) => (
                      <Badge
                        key={`detail-${issue}`}
                        variant="outline"
                        className={getIssueBadgeClass(issue)}
                      >
                        {issue}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No current issue detected from the monitoring rules.
                  </p>
                )}
              </div>

              <div className="rounded-lg border">
                <div className="flex items-center justify-between border-b px-4 py-3">
                  <div>
                    <h3 className="font-medium">SPK Updates</h3>
                    <p className="text-sm text-muted-foreground">
                      Manual operational notes and follow-up updates.
                    </p>
                  </div>

                  {canManageUpdates ? (
                    <AddSpkUpdateDialog
                      spkId={spk.id}
                      slug={slug}
                      contractId={contractId}
                    />
                  ) : null}
                </div>

                <div className="p-4">
                  {spk.updates.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
                      No manual update has been added for this SPK yet.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {spk.updates.map((update) => {
                        const isEdited =
                          new Date(update.updatedAt).getTime() >
                          new Date(update.createdAt).getTime();

                        return (
                          <div
                            key={update.id}
                            className="rounded-lg border p-4"
                          >
                            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-medium">{update.title}</p>

                                  <Badge
                                    variant="outline"
                                    className={getUpdateCategoryClass(
                                      update.category,
                                    )}
                                  >
                                    {formatEnumLabel(update.category)}
                                  </Badge>

                                  <Badge
                                    variant="outline"
                                    className={getUpdatePriorityClass(
                                      update.priority,
                                    )}
                                  >
                                    {formatEnumLabel(update.priority)}
                                  </Badge>

                                  <Badge
                                    variant="outline"
                                    className={getUpdateStatusClass(
                                      update.status,
                                    )}
                                  >
                                    {formatEnumLabel(update.status)}
                                  </Badge>
                                </div>

                                {update.description ? (
                                  <p className="text-sm text-muted-foreground">
                                    {update.description}
                                  </p>
                                ) : null}

                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                  <span>Due: {formatDate(update.dueDate)}</span>
                                  <span>
                                    Created by:{" "}
                                    {update.createdByName ||
                                      update.createdBy?.email ||
                                      "-"}
                                  </span>
                                  <span>
                                    Created: {formatDateTime(update.createdAt)}
                                  </span>
                                </div>

                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                  <span>
                                    Updated by:{" "}
                                    {update.updatedByName ||
                                      update.updatedBy?.email ||
                                      "-"}
                                  </span>
                                  <span>
                                    Updated: {formatDateTime(update.updatedAt)}
                                  </span>
                                  {isEdited ? (
                                    <span className="font-medium text-amber-600 dark:text-amber-400">
                                      Edited
                                    </span>
                                  ) : null}
                                </div>
                              </div>

                              {canManageUpdates ? (
                                <div className="flex items-center gap-2">
                                  <EditSpkUpdateDialog
                                    update={{
                                      id: update.id,
                                      title: update.title,
                                      description: update.description,
                                      category: update.category,
                                      priority: update.priority,
                                      status: update.status,
                                      dueDate: update.dueDate,
                                    }}
                                    spkId={spk.id}
                                    slug={slug}
                                    contractId={contractId}
                                  />

                                  <DeleteSpkUpdateButton
                                    updateId={update.id}
                                    spkId={spk.id}
                                    slug={slug}
                                    contractId={contractId}
                                  />
                                </div>
                              ) : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SPK Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Department</p>
              <p className="font-medium">{spk.contract.department.name}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Contract No</p>
              <p className="font-medium">{spk.contract.contractNo}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Contract Title</p>
              <p className="font-medium">{spk.contract.title}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Vendor</p>
              <p className="font-medium">{spk.contract.vendorName || "-"}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Created By</p>
              <p className="font-medium">
                {spk.createdByName ||
                  spk.createdBy?.name ||
                  spk.createdBy?.email ||
                  "-"}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Updated By</p>
              <p className="font-medium">
                {spk.updatedByName ||
                  spk.updatedBy?.name ||
                  spk.updatedBy?.email ||
                  "-"}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Purchase Request</p>
              <p className="font-medium">{spk.purchaseRequest || "-"}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Release Order</p>
              <p className="font-medium">{spk.releaseOrder || "-"}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">
                Service Acceptance
              </p>
              <p className="font-medium">{spk.serviceAcceptance || "-"}</p>
            </div>

            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Last Updated</p>
              <p className="font-medium">{formatDateTime(spk.updatedAt)}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
