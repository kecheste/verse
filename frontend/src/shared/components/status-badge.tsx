import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { SONG_STATUS_LABEL } from "@/shared/constants/app";
import type { SongStatus } from "@/shared/types/domain";

const STATUS_CLASS: Record<SongStatus, string> = {
  idea: "border-transparent bg-muted text-muted-foreground",
  drafting: "border-transparent bg-chart-2/15 text-chart-2",
  review: "border-transparent bg-warning/15 text-warning",
  final: "border-transparent bg-success/15 text-success",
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
