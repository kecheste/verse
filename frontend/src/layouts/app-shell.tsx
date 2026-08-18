import { useEffect, useMemo } from "react";
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  ChevronsLeft,
  ChevronsRight,
  Disc3,
  LayoutGrid,
  LogOut,
  Music4,
  Search,
  Settings,
  User as UserIcon,
  Mic2,
  CheckSquare,
  Wrench,
  Music
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/shared/store/ui-store";
import { ThemeToggle } from "@/shared/components/theme-toggle";
import { CommandPalette } from "@/shared/components/command-palette";
import { UserAvatar } from "@/shared/components/user-avatar";
import { NotificationsSheet } from "@/features/notifications/components/notifications-sheet";
import { useNotifications } from "@/features/notifications/hooks/use-notifications";
import { useWorkspaces } from "@/features/workspace/hooks/use-workspaces";
import { useAuthStore } from "@/features/auth/store/auth-store";
import { useCurrentUser, useLogout } from "@/features/auth/hooks/use-auth";

const PRIMARY_LINKS = [
  { to: "/app", label: "Dashboard", icon: LayoutGrid },
  { to: "/app/workspaces", label: "Workspaces", icon: Disc3 },
  { to: "/app/songs", label: "Songs Library", icon: Music },
  { to: "/app/memos", label: "Voice Memos", icon: Mic2 },
  { to: "/app/tasks", label: "Tasks Board", icon: CheckSquare },
  { to: "/app/toolkit", label: "Creator Toolkit", icon: Wrench },
  { to: "/app/profile", label: "Profile", icon: UserIcon },
  { to: "/app/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell() {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const setCommandPaletteOpen = useUiStore((state) => state.setCommandPaletteOpen);
  const setNotificationsOpen = useUiStore((state) => state.setNotificationsOpen);
  const navigate = useNavigate();

  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { data: workspaces, isPending: workspacesPending } = useWorkspaces();
  const { data: notifications } = useNotifications();
  const { isPending: userPending } = useCurrentUser();
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const logout = useLogout();

  useEffect(() => {
    if (status === "anonymous") void navigate({ to: "/login", replace: true });
  }, [status, navigate]);

  const unread = useMemo(
    () => (notifications ?? []).filter((notification) => !notification.read).length,
    [notifications],
  );

  return (
    <div className="flex min-h-dvh w-full bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <aside
        aria-label="Primary"
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 md:flex",
          collapsed ? "w-[68px]" : "w-64",
        )}
      >
        <div className="flex h-14 items-center gap-2 px-4">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Music4 className="size-4" aria-hidden="true" />
          </span>
          {!collapsed ? <span className="font-display text-base font-semibold">Verse</span> : null}
        </div>

        <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {PRIMARY_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={cn(
                    "flex min-h-9 items-center gap-3 rounded-md px-2.5 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent",
                    collapsed && "justify-center px-0",
                  )}
                  activeProps={{
                    className: "bg-sidebar-accent text-sidebar-accent-foreground font-medium",
                  }}
                  activeOptions={{ exact: link.to === "/app/workspaces" }}
                  title={collapsed ? link.label : undefined}
                >
                  <link.icon className="size-4 shrink-0" aria-hidden="true" />
                  {!collapsed ? link.label : <span className="sr-only">{link.label}</span>}
                </Link>
              </li>
            ))}
          </ul>

          <div className="space-y-2">
            {!collapsed ? (
              <p className="px-2.5 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Workspaces
              </p>
            ) : null}
            <ul className="space-y-1">
              {workspacesPending
                ? Array.from({ length: 3 }).map((_, index) => (
                    <li key={index} className="px-2.5 py-1.5">
                      <Skeleton className="h-4 w-full" />
                    </li>
                  ))
                : (workspaces?.items ?? []).map((workspace) => (
                    <li key={workspace.id}>
                      <Link
                        to="/app/workspaces/$workspaceId"
                        params={{ workspaceId: workspace.id }}
                        className={cn(
                          "flex min-h-9 items-center gap-3 rounded-md px-2.5 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent",
                          collapsed && "justify-center px-0",
                        )}
                        activeProps={{
                          className: "bg-sidebar-accent text-sidebar-accent-foreground font-medium",
                        }}
                        title={collapsed ? workspace.name : undefined}
                      >
                        <Disc3 className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        {!collapsed ? (
                          <span className="truncate">{workspace.name}</span>
                        ) : (
                          <span className="sr-only">{workspace.name}</span>
                        )}
                      </Link>
                    </li>
                  ))}
            </ul>
          </div>
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="w-full justify-center"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronsRight className="size-4" aria-hidden="true" />
            ) : (
              <>
                <ChevronsLeft className="size-4" aria-hidden="true" />
                Collapse
              </>
            )}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/80 px-4 backdrop-blur">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 text-muted-foreground md:w-72 md:justify-start"
            onClick={() => setCommandPaletteOpen(true)}
          >
            <Search className="size-4" aria-hidden="true" />
            <span className="hidden md:inline">Search Verse…</span>
            <kbd className="ml-auto hidden rounded border border-border px-1.5 py-0.5 font-mono text-[10px] md:inline">
              ⌘K
            </kbd>
          </Button>

          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="relative min-h-9 min-w-9"
              aria-label={`Notifications${unread > 0 ? `, ${unread} unread` : ""}`}
              onClick={() => setNotificationsOpen(true)}
            >
              <Bell className="size-4" aria-hidden="true" />
              {unread > 0 ? (
                <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary" />
              ) : null}
            </Button>

            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="min-h-9 min-w-9"
                  aria-label="Account menu"
                >
                  {userPending && !user ? (
                    <Skeleton className="size-7 rounded-full" />
                  ) : (
                    <UserAvatar
                      name={user ? `${user.firstName} ${user.lastName}` : "Verse user"}
                      colorKey={user?.avatarColor}
                      size="sm"
                    />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="space-y-0.5">
                  <span className="block text-sm font-medium">
                    {user ? `${user.firstName} ${user.lastName}` : "Verse user"}
                  </span>
                  <span className="block text-xs font-normal text-muted-foreground">
                    {user?.email ?? ""}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/app/profile">
                    <UserIcon className="size-4" aria-hidden="true" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/app/settings">
                    <Settings className="size-4" aria-hidden="true" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => logout.mutate()}>
                  <LogOut className="size-4" aria-hidden="true" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main
          id="main-content"
          className={cn(
            "flex-1 min-w-0",
            pathname.includes("/songs/")
              ? "h-[calc(100dvh-56px)] overflow-hidden p-0"
              : "px-4 py-8 md:px-8 lg:px-10"
          )}
        >
          <div className={cn("mx-auto w-full", pathname.includes("/songs/") && "h-full flex flex-col")}>
            <Outlet />
          </div>
        </main>
      </div>

      <CommandPalette />
      <NotificationsSheet />
    </div>
  );
}
