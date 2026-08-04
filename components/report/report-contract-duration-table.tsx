import type { ContractTimelineChartItem } from "@/lib/dashboard";

type ContractDurationRow = ContractTimelineChartItem & {
  departmentName?: string;
};

type Props = {
  data: ContractDurationRow[];
  showDepartment?: boolean;
};

function formatDate(value: Date | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(value);
}

function formatDateRange(start: Date | null, end: Date | null) {
  if (!start && !end) return "-";
  return `${formatDate(start)} - ${formatDate(end)}`;
}

export function ReportContractDurationTable({
  data,
  showDepartment = true,
}: Props) {
  const sortedData = [...data].sort((a, b) => {
    const departmentCompare = (a.departmentName ?? "").localeCompare(
      b.departmentName ?? "",
    );
    if (departmentCompare !== 0) return departmentCompare;
    return a.contractNo.localeCompare(b.contractNo);
  });

  return (
    <div className="report-table-block">
      <h4 className="mb-2 text-sm font-semibold">
        Contract Completion and Duration Summary
      </h4>

      <table className="report-table w-full border-collapse text-[10px]">
        <thead>
          <tr className="bg-gray-100">
            {showDepartment ? (
              <th className="border p-2 text-left">Department</th>
            ) : null}
            <th className="border p-2 text-left">Contract No</th>
            <th className="border p-2 text-left">Title</th>
            <th className="border p-2 text-left">Completion</th>
            <th className="border p-2 text-left">Contract Period</th>
          </tr>
        </thead>

        <tbody>
          {sortedData.length === 0 ? (
            <tr>
              <td
                colSpan={showDepartment ? 5 : 4}
                className="border p-4 text-center text-gray-500"
              >
                No contract duration data available.
              </td>
            </tr>
          ) : (
            sortedData.map((contract) => (
              <tr key={contract.contractId}>
                {showDepartment ? (
                  <td className="border p-2">{contract.departmentName}</td>
                ) : null}
                <td className="border p-2 font-medium">
                  {contract.contractNo}
                </td>
                <td className="border p-2">{contract.title}</td>
                <td className="whitespace-nowrap border p-2">
                  {formatDateRange(
                    contract.startDate,
                    contract.completionDate,
                  )}
                </td>
                <td className="whitespace-nowrap border p-2">
                  {formatDateRange(contract.startDate, contract.endDate)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
