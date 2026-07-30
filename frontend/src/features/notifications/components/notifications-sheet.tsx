import { Bell, CheckCheck } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/shared/store/ui-store";
import { useStringNavigate } from "@/shared/utils/navigation";
import { formatRelative } from "@/shared/utils/format";
import { ListSkeleton } from "@/shared/components/skeletons";
import { EmptyState } from "@/shared/components/empty-state";
import { useMarkAllNotificationsRead, useNotifications } from "../hooks/use-notifications";

export function NotificationsSheet() {
  const open = useUiStore((state) => state.notificationsOpen);
  const setOpen = useUiStore((state) => state.setNotificationsOpen);
  const { data, isPending } = useNotifications();
  const markAll = useMarkAllNotificationsRead();
  const navigate = useStringNavigate();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Notifications</SheetTitle>
          <SheetDescription>Comments, versions and tasks across your workspaces.</SheetDescription>
        </SheetHeader>

        <div className="flex items-center justify-end px-4 pb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => markAll.mutate()}
            disabled={markAll.isPending}
          >
            <CheckCheck className="size-4" aria-hidden="true" />
            Mark all read
          </Button>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto px-4 pb-6">
          {isPending ? <ListSkeleton rows={4} /> : null}
          {!isPending && (data?.length ?? 0) === 0 ? (
            <EmptyState
              icon={Bell}
              title="You're all caught up"
              description="New comments, versions and mentions will show up here."
            />
          ) : null}
          {(data ?? []).map((notification) => (
            <button
              key={notification.id}
              type="button"
              onClick={() => {
                setOpen(false);
                navigate(notification.href);
              }}
              className="block w-full rounded-lg border border-border bg-card p-3.5 text-left transition-colors hover:bg-accent"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium leading-snug">{notification.title}</p>
                {!notification.read ? (
                  <span
                    className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                    aria-label="Unread"
                  />
                ) : null}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{notification.body}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {formatRelative(notification.createdAt)}
              </p>
            </button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
