import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { FieldArea } from "@prisma/client";

export type DashboardScope = "current" | "archived";

function getContractLifecycleWhere(scope: DashboardScope) {
  return scope === "archived"
    ? { lifecycle: "ARCHIVED" as const }
    : { lifecycle: { not: "ARCHIVED" as const } };
}

export type DashboardOverview = {
  totalDepartments: number;
  totalContracts: number;
  totalSpk: number;
  totalContractValue: number;
  totalSpkValue: number;
  totalRealization: number;
  contractRealizationPercent: number;
  spkRealizationPercent: number;
  spkToContractPercent: number;
  remainingContractAllocation: number;
};

export type DepartmentDashboardSummary = {
  id: string;
  name: string;
  slug: string;
  fieldArea: FieldArea;
  totalContracts: number;
  totalSpk: number;
  onTimeSpk: number;
  delayedSpk: number;
  completedSpk: number;
  totalContractValue: number;
  totalSpkValue: number;
  totalRealization: number;
};

export type DepartmentComparisonItem = {
  name: string;
  fieldArea: FieldArea;
  totalContracts: number;
  totalSpk: number;
  totalContractValue: number;
  totalSpkValue: number;
  totalRealization: number;
};

export type DepartmentDetailSummary = {
  id: string;
  name: string;
  slug: string;
  totalContracts: number;
  totalSpk: number;
  onTimeSpk: number;
  delayedSpk: number;
  completedSpk: number;
  totalContractValue: number;
  totalSpkValue: number;
  totalRealization: number;
  contractRealizationPercent: number;
  spkRealizationPercent: number;
  spkToContractPercent: number;
  remainingContractAllocation: number;
};

export type ContractStatusChartItem = {
  contractId: string;
  contractNo: string;
  title: string;
  onTimeSpk: number;
  delayedSpk: number;
  completedSpk: number;
  totalSpk: number;
};

export type ContractFinancialChartItem = {
  contractId: string;
  contractNo: string;
  title: string;
  contractValue: number;
  spkValue: number;
  totalRealization: number;
};

export type ContractTimelineChartItem = {
  contractId: string;
  contractNo: string;
  title: string;
  startDate: Date | null;
  endDate: Date | null;
  completionDate: Date | null;
};

export type ContractSummaryTableItem = {
  contractId: string;
  contractNo: string;
  title: string;
  contractValue: number;
  totalSpkValue: number;
  totalRealization: number;
  spkCount: number;
  allocationPercent: number;
  realizationPercent: number;
  remainingAllocation: number;
  status: "Over Allocated" | "Nearly Full" | "On Track";
};

export type SpkAttentionTableItem = {
  spkId: string;
  departmentSlug: string;
  contractId: string;
  noSpk: string;
  judulSpk: string;
  contractNo: string;
  contractTitle: string;
  status: "ON_TIME" | "DELAYED" | "COMPLETED" | "CANCELLED";
  progressSpk: number;
  nilaiSpk: number;
  totalRealization: number;
  targetDate: Date | null;
  remainingValue: number;
  issue: "Delayed" | "Low Realization" | "Exceeded Budget";
};

function toNumber(value: unknown): number {
  if (typeof value === "number") return value;

  if (
    typeof value === "object" &&
    value !== null &&
    "toNumber" in value &&
    typeof (value as { toNumber: () => number }).toNumber === "function"
  ) {
    return (value as { toNumber: () => number }).toNumber();
  }

  return Number(value ?? 0);
}

function isCancelledSpk(statusSpk: string | null) {
  const rawStatus = (statusSpk ?? "").toUpperCase();
  return rawStatus === "CANCELLED" || rawStatus === "CANCELED";
}

function getProgressTimeline(spk: {
  mulai: Date | null;
  selesaiTarget: Date | null;
}) {
  if (!spk.mulai || !spk.selesaiTarget) return 0;

  const start = new Date(spk.mulai).getTime();
  const target = new Date(spk.selesaiTarget).getTime();
  const now = Date.now();

  const totalDuration = target - start;
  const elapsedDuration = now - start;

  if (totalDuration <= 0) return 0;

  const progressTimeline = (elapsedDuration / totalDuration) * 100;

  return Math.max(0, Math.min(100, progressTimeline));
}

export function getSpkMonitoringStatus(spk: {
  statusSpk: string | null;
  selesaiTarget: Date | null;
  selesaiActual: Date | null;
}) {
  const today = new Date();
  const rawStatus = (spk.statusSpk ?? "").toUpperCase();

  if (rawStatus === "CANCELLED" || rawStatus === "CANCELED") {
    return "CANCELLED" as const;
  }

  if (rawStatus === "COMPLETED") {
    return "COMPLETED" as const;
  }

  if (rawStatus === "DELAYED") {
    return "DELAYED" as const;
  }

  if (spk.selesaiTarget && new Date(spk.selesaiTarget) < today) {
    return "DELAYED" as const;
  }

  return "ON_TIME" as const;
}

export async function getDashboardOverview(
  scope: DashboardScope = "current",
): Promise<DashboardOverview> {
  const departments = await prisma.department.findMany({
    include: {
      contracts: {
        where: getContractLifecycleWhere(scope),
        include: {
          spks: {
            select: {
              id: true,
              statusSpk: true,
              nilaiSpk: true,
              realisasiAktual: true,
            },
          },
        },
      },
    },
  });

  let totalContracts = 0;
  let totalSpk = 0;
  let totalContractValue = 0;
  let totalSpkValue = 0;
  let totalRealization = 0;

  for (const department of departments) {
    totalContracts += department.contracts.length;

    for (const contract of department.contracts) {
      totalContractValue += toNumber(contract.contractValue);

      for (const spk of contract.spks) {
        if (isCancelledSpk(spk.statusSpk)) continue;

        totalSpk += 1;
        totalSpkValue += toNumber(spk.nilaiSpk);
        totalRealization += toNumber(spk.realisasiAktual);
      }
    }
  }

  const contractRealizationPercent =
    totalContractValue > 0 ? (totalRealization / totalContractValue) * 100 : 0;

  const spkRealizationPercent =
    totalSpkValue > 0 ? (totalRealization / totalSpkValue) * 100 : 0;

  const spkToContractPercent =
    totalContractValue > 0 ? (totalSpkValue / totalContractValue) * 100 : 0;

  return {
    totalDepartments: departments.length,
    totalContracts,
    totalSpk,
    totalContractValue,
    totalSpkValue,
    totalRealization,
    contractRealizationPercent,
    spkRealizationPercent,
    spkToContractPercent,
    remainingContractAllocation: totalContractValue - totalSpkValue,
  };
}

export async function getDepartmentDashboardSummaries(
  scope: DashboardScope = "current",
): Promise<
  DepartmentDashboardSummary[]
> {
  const departments = await prisma.department.findMany({
    orderBy: { name: "asc" },
    include: {
      contracts: {
        where: getContractLifecycleWhere(scope),
        include: {
          spks: {
            select: {
              id: true,
              statusSpk: true,
              selesaiTarget: true,
              selesaiActual: true,
              nilaiSpk: true,
              realisasiAktual: true,
            },
          },
        },
      },
    },
  });

  return departments.map((department) => {
    let totalSpk = 0;
    let onTimeSpk = 0;
    let delayedSpk = 0;
    let completedSpk = 0;
    let totalContractValue = 0;
    let totalSpkValue = 0;
    let totalRealization = 0;

    for (const contract of department.contracts) {
      totalContractValue += toNumber(contract.contractValue);

      for (const spk of contract.spks) {
        if (isCancelledSpk(spk.statusSpk)) continue;

        totalSpk += 1;
        totalSpkValue += toNumber(spk.nilaiSpk);
        totalRealization += toNumber(spk.realisasiAktual);

        const status = getSpkMonitoringStatus(spk);

        if (status === "COMPLETED") completedSpk += 1;
        else if (status === "DELAYED") delayedSpk += 1;
        else if (status === "ON_TIME") onTimeSpk += 1;
      }
    }

    return {
      id: department.id,
      name: department.name,
      slug: department.slug,
      fieldArea: department.fieldArea,
      totalContracts: department.contracts.length,
      totalSpk,
      onTimeSpk,
      delayedSpk,
      completedSpk,
      totalContractValue,
      totalSpkValue,
      totalRealization,
    };
  });
}

export async function getDepartmentComparisonData(
  scope: DashboardScope = "current",
): Promise<
  DepartmentComparisonItem[]
> {
  const departments = await prisma.department.findMany({
    orderBy: { name: "asc" },
    include: {
      contracts: {
        where: getContractLifecycleWhere(scope),
        include: {
          spks: {
            select: {
              id: true,
              statusSpk: true,
              nilaiSpk: true,
              realisasiAktual: true,
            },
          },
        },
      },
    },
  });

  return departments.map((dept) => {
    let totalSpk = 0;
    let totalContractValue = 0;
    let totalSpkValue = 0;
    let totalRealization = 0;

    for (const contract of dept.contracts) {
      totalContractValue += toNumber(contract.contractValue);

      for (const spk of contract.spks) {
        if (isCancelledSpk(spk.statusSpk)) continue;

        totalSpk += 1;
        totalSpkValue += toNumber(spk.nilaiSpk);
        totalRealization += toNumber(spk.realisasiAktual);
      }
    }

    return {
      name: dept.name,
      fieldArea: dept.fieldArea,
      totalContracts: dept.contracts.length,
      totalSpk,
      totalContractValue,
      totalSpkValue,
      totalRealization,
    };
  });
}

export async function getDepartmentDetailSummary(
  slug: string,
  scope: DashboardScope = "current",
): Promise<DepartmentDetailSummary> {
  const department = await prisma.department.findUnique({
    where: { slug },
    include: {
      contracts: {
        where: getContractLifecycleWhere(scope),
        include: {
          spks: {
            select: {
              id: true,
              statusSpk: true,
              selesaiTarget: true,
              selesaiActual: true,
              nilaiSpk: true,
              realisasiAktual: true,
            },
          },
        },
      },
    },
  });

  if (!department) notFound();

  let totalSpk = 0;
  let onTimeSpk = 0;
  let delayedSpk = 0;
  let completedSpk = 0;
  let totalRealization = 0;
  let totalContractValue = 0;
  let totalSpkValue = 0;

  for (const contract of department.contracts) {
    totalContractValue += toNumber(contract.contractValue);

    for (const spk of contract.spks) {
      if (isCancelledSpk(spk.statusSpk)) continue;

      totalSpk += 1;
      totalSpkValue += toNumber(spk.nilaiSpk);
      totalRealization += toNumber(spk.realisasiAktual);

      const status = getSpkMonitoringStatus(spk);

      if (status === "COMPLETED") completedSpk += 1;
      else if (status === "DELAYED") delayedSpk += 1;
      else if (status === "ON_TIME") onTimeSpk += 1;
    }
  }

  const contractRealizationPercent =
    totalContractValue > 0 ? (totalRealization / totalContractValue) * 100 : 0;

  const spkRealizationPercent =
    totalSpkValue > 0 ? (totalRealization / totalSpkValue) * 100 : 0;

  const spkToContractPercent =
    totalContractValue > 0 ? (totalSpkValue / totalContractValue) * 100 : 0;

  return {
    id: department.id,
    name: department.name,
    slug: department.slug,
    totalContracts: department.contracts.length,
    totalSpk,
    onTimeSpk,
    delayedSpk,
    completedSpk,
    totalContractValue,
    totalSpkValue,
    totalRealization,
    contractRealizationPercent,
    spkRealizationPercent,
    spkToContractPercent,
    remainingContractAllocation: totalContractValue - totalSpkValue,
  };
}

export async function getDepartmentContractStatusChartData(
  slug: string,
  scope: DashboardScope = "current",
): Promise<ContractStatusChartItem[]> {
  const department = await prisma.department.findUnique({
    where: { slug },
    include: {
      contracts: {
        where: getContractLifecycleWhere(scope),
        orderBy: { createdAt: "desc" },
        include: {
          spks: {
            select: {
              id: true,
              statusSpk: true,
              selesaiTarget: true,
              selesaiActual: true,
            },
          },
        },
      },
    },
  });

  if (!department) notFound();

  return department.contracts
    .map((contract) => {
      let onTimeSpk = 0;
      let delayedSpk = 0;
      let completedSpk = 0;
      let totalSpk = 0;

      for (const spk of contract.spks) {
        if (isCancelledSpk(spk.statusSpk)) continue;

        totalSpk += 1;

        const status = getSpkMonitoringStatus(spk);

        if (status === "COMPLETED") completedSpk += 1;
        else if (status === "DELAYED") delayedSpk += 1;
        else if (status === "ON_TIME") onTimeSpk += 1;
      }

      return {
        contractId: contract.id,
        contractNo: contract.contractNo,
        title: contract.title,
        onTimeSpk,
        delayedSpk,
        completedSpk,
        totalSpk,
      };
    })
    .sort((a, b) => a.contractNo.localeCompare(b.contractNo));
}

export async function getDepartmentContractFinancialChartData(
  slug: string,
  scope: DashboardScope = "current",
): Promise<ContractFinancialChartItem[]> {
  const department = await prisma.department.findUnique({
    where: { slug },
    include: {
      contracts: {
        where: getContractLifecycleWhere(scope),
        orderBy: { createdAt: "desc" },
        include: {
          spks: {
            select: {
              id: true,
              statusSpk: true,
              nilaiSpk: true,
              realisasiAktual: true,
            },
          },
        },
      },
    },
  });

  if (!department) notFound();

  return department.contracts
    .map((contract) => {
      let spkValue = 0;
      let totalRealization = 0;

      for (const spk of contract.spks) {
        if (isCancelledSpk(spk.statusSpk)) continue;

        spkValue += toNumber(spk.nilaiSpk);
        totalRealization += toNumber(spk.realisasiAktual);
      }

      return {
        contractId: contract.id,
        contractNo: contract.contractNo,
        title: contract.title,
        contractValue: toNumber(contract.contractValue),
        spkValue,
        totalRealization,
      };
    })
    .sort((a, b) => a.contractNo.localeCompare(b.contractNo));
}

export async function getDepartmentContractTimelineChartData(
  slug: string,
  scope: DashboardScope = "current",
): Promise<ContractTimelineChartItem[]> {
  const department = await prisma.department.findUnique({
    where: { slug },
    include: {
      contracts: {
        where: getContractLifecycleWhere(scope),
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          contractNo: true,
          title: true,
          startDate: true,
          endDate: true,
          completionDate: true,
        },
      },
    },
  });

  if (!department) notFound();

  return department.contracts
    .sort((a, b) => a.contractNo.localeCompare(b.contractNo))
    .map((contract) => ({
      contractId: contract.id,
      contractNo: contract.contractNo,
      title: contract.title,
      startDate: contract.startDate,
      endDate: contract.endDate,
      completionDate: contract.completionDate,
    }));
}

export async function getDepartmentContractSummaryTableData(
  slug: string,
  scope: DashboardScope = "current",
): Promise<ContractSummaryTableItem[]> {
  const department = await prisma.department.findUnique({
    where: { slug },
    include: {
      contracts: {
        where: getContractLifecycleWhere(scope),
        orderBy: { createdAt: "desc" },
        include: {
          spks: {
            select: {
              id: true,
              statusSpk: true,
              nilaiSpk: true,
              realisasiAktual: true,
            },
          },
        },
      },
    },
  });

  if (!department) notFound();

  return department.contracts
    .map((contract) => {
      let totalSpkValue = 0;
      let totalRealization = 0;
      let spkCount = 0;

      for (const spk of contract.spks) {
        if (isCancelledSpk(spk.statusSpk)) continue;

        spkCount += 1;
        totalSpkValue += toNumber(spk.nilaiSpk);
        totalRealization += toNumber(spk.realisasiAktual);
      }

      const contractValue = toNumber(contract.contractValue);

      const allocationPercent =
        contractValue > 0 ? (totalSpkValue / contractValue) * 100 : 0;

      const realizationPercent =
        contractValue > 0 ? (totalRealization / contractValue) * 100 : 0;

      let status: ContractSummaryTableItem["status"] = "On Track";

      if (allocationPercent > 100) status = "Over Allocated";
      else if (allocationPercent >= 90) status = "Nearly Full";

      return {
        contractId: contract.id,
        contractNo: contract.contractNo,
        title: contract.title,
        contractValue,
        totalSpkValue,
        totalRealization,
        spkCount,
        allocationPercent,
        realizationPercent,
        remainingAllocation: contractValue - totalSpkValue,
        status,
      };
    })
    .sort((a, b) => b.contractValue - a.contractValue);
}

export async function getDepartmentSpkAttentionTableData(
  slug: string,
  scope: DashboardScope = "current",
): Promise<SpkAttentionTableItem[]> {
  const department = await prisma.department.findUnique({
    where: { slug },
    include: {
      contracts: {
        where: getContractLifecycleWhere(scope),
        include: {
          spks: {
            select: {
              id: true,
              noSpk: true,
              judulSpk: true,
              statusSpk: true,
              mulai: true,
              selesaiTarget: true,
              selesaiActual: true,
              nilaiSpk: true,
              realisasiAktual: true,
            },
          },
        },
      },
    },
  });

  if (!department) notFound();

  const items: SpkAttentionTableItem[] = [];

  for (const contract of department.contracts) {
    for (const spk of contract.spks) {
      const status = getSpkMonitoringStatus(spk);

      if (status === "CANCELLED" || status === "COMPLETED") continue;

      const progressTimeline = getProgressTimeline({
        mulai: spk.mulai,
        selesaiTarget: spk.selesaiTarget,
      });

      const nilaiSpk = toNumber(spk.nilaiSpk);
      const totalRealization = toNumber(spk.realisasiAktual);
      const remainingValue = nilaiSpk - totalRealization;

      let issue: SpkAttentionTableItem["issue"] | null = null;

      if (status === "DELAYED") {
        issue = "Delayed";
      } else if (totalRealization > nilaiSpk) {
        issue = "Exceeded Budget";
      } else if (totalRealization === 0) {
        issue = "Low Realization";
      }

      if (!issue) continue;

      items.push({
        spkId: spk.id,
        departmentSlug: slug,
        contractId: contract.id,
        noSpk: spk.noSpk,
        judulSpk: spk.judulSpk,
        contractNo: contract.contractNo,
        contractTitle: contract.title,
        status,
        progressSpk: progressTimeline,
        nilaiSpk,
        totalRealization,
        targetDate: spk.selesaiTarget,
        remainingValue,
        issue,
      });
    }
  }

  const issuePriority: Record<SpkAttentionTableItem["issue"], number> = {
    Delayed: 4,
    "Exceeded Budget": 3,
    "Low Realization": 1,
  };

  return items.sort((a, b) => {
    const diff = issuePriority[b.issue] - issuePriority[a.issue];
    if (diff !== 0) return diff;
    return b.progressSpk - a.progressSpk;
  });
}
type FieldAreaValue =
  | "OSF_ZONA_7"
  | "FIELD_SUBANG"
  | "FIELD_JATIBARANG"
  | "FIELD_OGT"
  | "FIELD_TAMBUN";

export async function getFieldDashboardOverview(
  fieldArea: FieldAreaValue,
  scope: DashboardScope = "current",
): Promise<DashboardOverview> {
  const departments = await prisma.department.findMany({
    where: { fieldArea },
    include: {
      contracts: {
        where: getContractLifecycleWhere(scope),
        include: {
          spks: {
            select: {
              id: true,
              statusSpk: true,
              nilaiSpk: true,
              realisasiAktual: true,
            },
          },
        },
      },
    },
  });

  let totalContracts = 0;
  let totalSpk = 0;
  let totalContractValue = 0;
  let totalSpkValue = 0;
  let totalRealization = 0;

  for (const department of departments) {
    totalContracts += department.contracts.length;

    for (const contract of department.contracts) {
      totalContractValue += toNumber(contract.contractValue);

      for (const spk of contract.spks) {
        if (isCancelledSpk(spk.statusSpk)) continue;

        totalSpk += 1;
        totalSpkValue += toNumber(spk.nilaiSpk);
        totalRealization += toNumber(spk.realisasiAktual);
      }
    }
  }

  return {
    totalDepartments: departments.length,
    totalContracts,
    totalSpk,
    totalContractValue,
    totalSpkValue,
    totalRealization,
    contractRealizationPercent:
      totalContractValue > 0
        ? (totalRealization / totalContractValue) * 100
        : 0,
    spkRealizationPercent:
      totalSpkValue > 0 ? (totalRealization / totalSpkValue) * 100 : 0,
    spkToContractPercent:
      totalContractValue > 0 ? (totalSpkValue / totalContractValue) * 100 : 0,
    remainingContractAllocation: totalContractValue - totalSpkValue,
  };
}

export async function getFieldDepartmentDashboardSummaries(
  fieldArea: FieldAreaValue,
  scope: DashboardScope = "current",
): Promise<DepartmentDashboardSummary[]> {
  const departments = await prisma.department.findMany({
    where: { fieldArea },
    orderBy: { name: "asc" },
    include: {
      contracts: {
        where: getContractLifecycleWhere(scope),
        include: {
          spks: {
            select: {
              id: true,
              statusSpk: true,
              selesaiTarget: true,
              selesaiActual: true,
              nilaiSpk: true,
              realisasiAktual: true,
            },
          },
        },
      },
    },
  });

  return departments.map((department) => {
    let totalSpk = 0;
    let onTimeSpk = 0;
    let delayedSpk = 0;
    let completedSpk = 0;
    let totalContractValue = 0;
    let totalSpkValue = 0;
    let totalRealization = 0;

    for (const contract of department.contracts) {
      totalContractValue += toNumber(contract.contractValue);

      for (const spk of contract.spks) {
        if (isCancelledSpk(spk.statusSpk)) continue;

        totalSpk += 1;
        totalSpkValue += toNumber(spk.nilaiSpk);
        totalRealization += toNumber(spk.realisasiAktual);

        const status = getSpkMonitoringStatus(spk);

        if (status === "COMPLETED") completedSpk += 1;
        else if (status === "DELAYED") delayedSpk += 1;
        else if (status === "ON_TIME") onTimeSpk += 1;
      }
    }

    return {
      id: department.id,
      name: department.name,
      fieldArea: department.fieldArea,
      slug: department.slug,
      totalContracts: department.contracts.length,
      totalSpk,
      onTimeSpk,
      delayedSpk,
      completedSpk,
      totalContractValue,
      totalSpkValue,
      totalRealization,
    };
  });
}

export async function getFieldDepartmentComparisonData(
  fieldArea: FieldAreaValue,
  scope: DashboardScope = "current",
): Promise<DepartmentComparisonItem[]> {
  const summaries = await getFieldDepartmentDashboardSummaries(
    fieldArea,
    scope,
  );

  return summaries.map((item) => ({
    name: item.name,
    fieldArea: item.fieldArea,
    totalContracts: item.totalContracts,
    totalSpk: item.totalSpk,
    totalContractValue: item.totalContractValue,
    totalSpkValue: item.totalSpkValue,
    totalRealization: item.totalRealization,
  }));
}
