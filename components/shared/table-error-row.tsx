import { TableCell, TableRow } from "@/components/ui/table";

type TableErrorRowProps = {
  colSpan: number;
  message: string;
};

export function TableErrorRow({ colSpan, message }: TableErrorRowProps) {
  return (
    <TableRow>
      <TableCell
        colSpan={colSpan}
        className="h-24 text-center text-muted-foreground"
      >
        {message}
      </TableCell>
    </TableRow>
  );
}
