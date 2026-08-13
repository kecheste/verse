import { cn } from "@/lib/utils";
import { initials } from "@/shared/utils/format";

const ACCENT_CLASSES: Record<string, string> = {
  "1": "bg-chart-1/20 text-chart-1",
  "2": "bg-chart-2/20 text-chart-2",
  "3": "bg-chart-3/20 text-chart-3",
  "4": "bg-chart-4/20 text-chart-4",
  "5": "bg-chart-5/20 text-chart-5",
};

interface UserAvatarProps {
  name: string;
  colorKey?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: "size-6 text-[10px]",
  md: "size-8 text-xs",
  lg: "size-11 text-sm",
} as const;

export function UserAvatar({ name, colorKey = "1", size = "md", className }: UserAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-medium tracking-wide",
        ACCENT_CLASSES[colorKey] ?? ACCENT_CLASSES["1"],
        SIZES[size],
        className,
      )}
      title={name}
    >
      {initials(name)}
    </span>
  );
}
