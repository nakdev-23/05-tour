import { Clock, CheckCircle2, Flag, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { STATUS_META } from "@/lib/data/constants";
import type { BookingStatus } from "@/lib/types";

const ICON: Record<BookingStatus, React.ReactNode> = {
  pending: <Clock className="size-3" />,
  confirmed: <CheckCircle2 className="size-3" />,
  completed: <Flag className="size-3" />,
  cancelled: <XCircle className="size-3" />,
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const meta = STATUS_META[status];
  return (
    <Badge tone={meta.tone}>
      {ICON[status]}
      {meta.label}
    </Badge>
  );
}
