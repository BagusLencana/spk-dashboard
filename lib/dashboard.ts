import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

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
  issue: "Delayed" | "Behind Schedule" | "Low Realization";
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

export function getSpkMonitoringStatus(spk: {
  statusSpk: string | null;
  progressSpk: number | null;
  selesaiTarget: Date | null;
  selesaiActual: Date | null;
}) {
  const today = new Date();
  const rawStatus = (spk.statusSpk ?? "").toUpperCase();

  if (rawStatus === "CANCELLED" || rawStatus === "CANCELED") {
    return "CANCELLED" as const;
  }

  const isCompleted =
    rawStatus === "COMPLETED" ||
    (spk.progressSpk ?? 0) >= 100 ||
    spk.selesaiActual !== null;

  if (isCompleted) return "COMPLETED" as const;

  const isDelayed =
    spk.selesaiTarget !== null && new Date(spk.selesaiTarget) < today;

  if (isDelayed) return "DELAYED" as const;

  return "ON_TIME" as const;
}

function getDayDiff(start: Date, end: Date) {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.ceil((end.getTime() - start.getTime()) / msPerDay);
}

function getExpectedProgress(spk: {
  mulai: Date | null;
  selesaiTarget: Date | null;
}) {
  if (!spk.mulai || !spk.selesaiTarget) return null;

  const start = new Date(spk.mulai);
  const target = new Date(spk.selesaiTarget);
  const today = new Date();

  const totalDays = getDayDiff(start, target);

  if (totalDays <= 0) return null;

  const elapsedDays = getDayDiff(start, today);

  const expectedProgress = (elapsedDays / totalDays) * 100;

  return Math.max(0, Math.min(100, expectedProgress));
}

function isBehindSchedule(spk: {
  mulai: Date | null;
  selesaiTarget: Date | null;
  progressSpk: number | null;
}) {
  const expectedProgress = getExpectedProgress(spk);
  if (expectedProgress === null) return false;

  const actualProgress = spk.progressSpk ?? 0;

  // tolerance so small lag is not treated as an issue
  return actualProgress < expectedProgress - 20;
}

export async function getDashboardOverview(): Promise<DashboardOverview> {
  const departments = await prisma.department.findMany({
    include: {
      contracts: {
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
        if (isCancelledSpk(spk.statusSpk)) {
          continue;
        }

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

  const remainingContractAllocation = totalContractValue - totalSpkValue;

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
    remainingContractAllocation,
  };
}

export async function getDepartmentDashboardSummaries(): Promise<
  DepartmentDashboardSummary[]
> {
  const departments = await prisma.department.findMany({
    orderBy: {
      name: "asc",
    },
    include: {
      contracts: {
        include: {
          spks: {
            select: {
              id: true,
              statusSpk: true,
              progressSpk: true,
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
        if (isCancelledSpk(spk.statusSpk)) {
          continue;
        }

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

export async function getDepartmentComparisonData(): Promise<
  DepartmentComparisonItem[]
> {
  const departments = await prisma.department.findMany({
    orderBy: {
      name: "asc",
    },
    include: {
      contracts: {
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
        if (isCancelledSpk(spk.statusSpk)) {
          continue;
        }

        totalSpk += 1;
        totalSpkValue += toNumber(spk.nilaiSpk);
        totalRealization += toNumber(spk.realisasiAktual);
      }
    }

    return {
      name: dept.name,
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
): Promise<DepartmentDetailSummary> {
  const department = await prisma.department.findUnique({
    where: { slug },
    include: {
      contracts: {
        include: {
          spks: {
            select: {
              id: true,
              statusSpk: true,
              progressSpk: true,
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

  if (!department) {
    notFound();
  }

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
      if (isCancelledSpk(spk.statusSpk)) {
        continue;
      }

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

  const remainingContractAllocation = totalContractValue - totalSpkValue;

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
    remainingContractAllocation,
  };
}

export async function getDepartmentContractStatusChartData(
  slug: string,
): Promise<ContractStatusChartItem[]> {
  const department = await prisma.department.findUnique({
    where: { slug },
    include: {
      contracts: {
        orderBy: {
          createdAt: "desc",
        },
        include: {
          spks: {
            select: {
              id: true,
              statusSpk: true,
              progressSpk: true,
              selesaiTarget: true,
              selesaiActual: true,
            },
          },
        },
      },
    },
  });

  if (!department) {
    notFound();
  }

  return department.contracts
    .map((contract) => {
      let onTimeSpk = 0;
      let delayedSpk = 0;
      let completedSpk = 0;
      let totalSpk = 0;

      for (const spk of contract.spks) {
        if (isCancelledSpk(spk.statusSpk)) {
          continue;
        }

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
    .sort((a, b) => b.totalSpk - a.totalSpk);
}

export async function getDepartmentContractFinancialChartData(
  slug: string,
): Promise<ContractFinancialChartItem[]> {
  const department = await prisma.department.findUnique({
    where: { slug },
    include: {
      contracts: {
        orderBy: {
          createdAt: "desc",
        },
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

  if (!department) {
    notFound();
  }

  return department.contracts
    .map((contract) => {
      let spkValue = 0;
      let totalRealization = 0;

      for (const spk of contract.spks) {
        if (isCancelledSpk(spk.statusSpk)) {
          continue;
        }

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
    .sort((a, b) => b.contractValue - a.contractValue);
}

export async function getDepartmentContractSummaryTableData(
  slug: string,
): Promise<ContractSummaryTableItem[]> {
  const department = await prisma.department.findUnique({
    where: { slug },
    include: {
      contracts: {
        orderBy: {
          createdAt: "desc",
        },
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

  if (!department) {
    notFound();
  }

  return department.contracts
    .map((contract) => {
      let totalSpkValue = 0;
      let totalRealization = 0;
      let spkCount = 0;

      for (const spk of contract.spks) {
        if (isCancelledSpk(spk.statusSpk)) {
          continue;
        }

        spkCount += 1;
        totalSpkValue += toNumber(spk.nilaiSpk);
        totalRealization += toNumber(spk.realisasiAktual);
      }

      const contractValue = toNumber(contract.contractValue);

      const allocationPercent =
        contractValue > 0 ? (totalSpkValue / contractValue) * 100 : 0;

      const realizationPercent =
        contractValue > 0 ? (totalRealization / contractValue) * 100 : 0;

      const remainingAllocation = contractValue - totalSpkValue;

      let status: ContractSummaryTableItem["status"] = "On Track";

      if (allocationPercent > 100) {
        status = "Over Allocated";
      } else if (allocationPercent >= 90) {
        status = "Nearly Full";
      }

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
        remainingAllocation,
        status,
      };
    })
    .sort((a, b) => b.contractValue - a.contractValue);
}

export async function getDepartmentSpkAttentionTableData(
  slug: string,
): Promise<SpkAttentionTableItem[]> {
  const department = await prisma.department.findUnique({
    where: { slug },
    include: {
      contracts: {
        include: {
          spks: {
            select: {
              id: true,
              noSpk: true,
              judulSpk: true,
              statusSpk: true,
              progressSpk: true,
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

  if (!department) {
    notFound();
  }

  const items: SpkAttentionTableItem[] = [];

  for (const contract of department.contracts) {
    for (const spk of contract.spks) {
      const status = getSpkMonitoringStatus(spk);

      if (status === "CANCELLED") {
        continue;
      }

      const progressSpk = spk.progressSpk ?? 0;
      const nilaiSpk = toNumber(spk.nilaiSpk);
      const totalRealization = toNumber(spk.realisasiAktual);
      const remainingValue = nilaiSpk - totalRealization;

      let issue: SpkAttentionTableItem["issue"] | null = null;

      if (status === "DELAYED") {
        issue = "Delayed";
      } else if (status !== "COMPLETED" && isBehindSchedule(spk)) {
        issue = "Behind Schedule";
      } else if (
        status !== "COMPLETED" &&
        progressSpk >= 50 &&
        totalRealization < nilaiSpk * 0.3
      ) {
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
        progressSpk,
        nilaiSpk,
        totalRealization,
        targetDate: spk.selesaiTarget,
        remainingValue,
        issue,
      });
    }
  }

  const issuePriority: Record<SpkAttentionTableItem["issue"], number> = {
    Delayed: 3,
    "Behind Schedule": 2,
    "Low Realization": 1,
  };

  return items.sort((a, b) => {
    const diff = issuePriority[b.issue] - issuePriority[a.issue];
    if (diff !== 0) return diff;
    return a.progressSpk - b.progressSpk;
  });
}
