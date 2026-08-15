import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { SONG_STATUS_LABEL } from "@/shared/constants/app";
import type { SongStatus } from "@/shared/types/domain";

const STATUS_CLASS: Record<SongStatus, string> = {
  DRAFT: "border-transparent bg-muted text-muted-foreground",
  IN_PROGRESS: "border-transparent bg-chart-2/15 text-chart-2",
  COMPLETED: "border-transparent bg-warning/15 text-warning",
  RELEASED: "border-transparent bg-success/15 text-success",
  ARCHIVED: "border-transparent bg-muted text-muted-foreground",
};

export function StatusBadge({ status, className }: { status: SongStatus; className?: string }) {
  return (
    <Badge
      className={cn("rounded-full px-2.5 py-0.5 font-medium", STATUS_CLASS[status], className)}
    >
      {SONG_STATUS_LABEL[status]}
    </Badge>
  );
}
