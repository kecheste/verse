import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Disc3,
  Music4,
  Users,
  Sparkles,
  BookOpen,
  LayoutGrid,
  CheckSquare,
  ArrowRight,
  TrendingUp,
  Clock
} from "lucide-react";
import { PageHeader } from "@/shared/components/page-header";
import { Button } from "@/components/ui/button";
import { useWorkspaces } from "@/features/workspace/hooks/use-workspaces";
import { useUserMap } from "@/features/profile/hooks/use-users";
import { formatRelative } from "@/shared/utils/format";
import { UserAvatar } from "@/shared/components/user-avatar";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Verse" },
      { name: "description", content: "Your studio hub for lyrics, chords, splits, and collaborator feeds." },
    ],
  }),
  component: DashboardPage,
});

const RECENT_ACTIVITIES = [
  {
    user: "Sara Miller",
    action: "uploaded audio memo",
    target: "Tizita_hum_v2.mp3",
    song: "Tizita",
    time: "10m ago",
    avatarColor: "blue"
  },
  {
    user: "Alex Vance",
    action: "resolved comment",
    target: "on Chorus chords",
    song: "Midnight Jam",
    time: "1h ago",
    avatarColor: "green"
  },
  {
    user: "Marcus Vance",
    action: "updated split sheet",
    target: "to 50/30/20",
    song: "Tizita",
    time: "3h ago",
    avatarColor: "amber"
  },
  {
    user: "Sara Miller",
    action: "added version snapshot",
    target: "v2 - Chorus Redux",
    song: "Tizita",
    time: "Yesterday",
    avatarColor: "blue"
  }
];

function DashboardPage() {
  const { data, isPending } = useWorkspaces("");
  const userMap = useUserMap();
  const workspaces = data?.items ?? [];

  const totalWorkspaces = workspaces.length;
  const totalSongs = workspaces.reduce((sum, w) => sum + (w.songCount || 0), 0);
  const totalCollaborators = Array.from(
    new Set(workspaces.flatMap((w) => w.memberIds || []))
  ).length;

  // Short-list of recent workspaces (first 2)
  const recentWorkspaces = workspaces.slice(0, 2);

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Studio Control"
        title="Dashboard"
        description="Monitor project progress, review recent co-writer changes, and access songwriting tools."
      />

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl bg-surface/30 border-border/40">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Workspaces</div>
          <div className="text-3xl font-display font-bold text-foreground">{isPending ? "..." : totalWorkspaces}</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl bg-surface/30 border-border/40">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Songs Written</div>
          <div className="text-3xl font-display font-bold text-foreground">{isPending ? "..." : totalSongs}</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl bg-surface/30 border-border/40">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Collaborators</div>
          <div className="text-3xl font-display font-bold text-foreground">{isPending ? "..." : totalCollaborators}</div>
        </div>
        <div className="glass-panel p-5 rounded-2xl bg-surface/30 border-border/40">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">System Status</div>
          <div className="text-sm font-semibold text-primary flex items-center gap-1.5 mt-2">
            <span className="size-2 rounded-full bg-primary animate-pulse" />
            Vite Dev Server Live
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Left Column: Recent Workspaces Preview */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-border/20 pb-3">
            <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
              <TrendingUp className="size-4 text-primary" /> Recent Workspaces
            </h2>
            <Button variant="ghost" size="sm" className="rounded-xl h-8" asChild>
              <Link to="/app/workspaces">
                View All <ArrowRight className="size-3.5 ml-1" />
              </Link>
            </Button>
          </div>

          {isPending && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="h-40 bg-surface/10 rounded-2xl animate-pulse" />
              <div className="h-40 bg-surface/10 rounded-2xl animate-pulse" />
            </div>
          )}

          {!isPending && recentWorkspaces.length === 0 && (
            <div className="p-8 text-center text-muted-foreground bg-surface/10 rounded-2xl border border-dashed border-border/40">
              No workspaces found. Start by creating one from the Workspaces page.
            </div>
          )}

          {!isPending && recentWorkspaces.length > 0 && (
            <ul className="grid gap-4 sm:grid-cols-2">
              {recentWorkspaces.map((workspace) => (
                <li key={workspace.id}>
                  <Link
                    to="/app/workspaces/$workspaceId"
                    params={{ workspaceId: workspace.id }}
                    className="glass-panel hover:bg-surface/50 flex h-full flex-col gap-4 p-6 transition-all duration-300 rounded-2xl border-border/50 group"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                        <Disc3 className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold group-hover:text-primary transition-colors">{workspace.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          Updated {formatRelative(workspace.updatedAt)}
                        </p>
                      </div>
                    </div>

                    <p className="line-clamp-2 text-sm text-muted-foreground leading-relaxed">
                      {workspace.description || "No description provided."}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Music4 className="size-3.5" aria-hidden="true" />
                          {workspace.songCount} songs
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="size-3.5" aria-hidden="true" />
                          {workspace.memberIds?.length || 0}
                        </span>
                      </div>
                      <div className="flex -space-x-1.5">
                        {(workspace.memberIds || []).slice(0, 3).map((memberId) => {
                          const member = userMap.get(memberId);
                          return (
                            <UserAvatar
                              key={memberId}
                              name={member ? `${member.firstName} ${member.lastName}` : "Member"}
                              colorKey={member?.avatarColor}
                              size="xs"
                              className="ring-2 ring-background rounded-full"
                            />
                          );
                        })}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right Column: Sidebar activity & actions */}
        <div className="space-y-6">
          {/* Quick Actions Panel */}
          <div className="glass-panel p-6 rounded-2xl bg-surface/20 border-border/50 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Quick Actions</h3>
            <div className="flex flex-col gap-2">
              <Button size="sm" className="w-full justify-start rounded-xl gap-2 shadow" asChild>
                <Link to="/docs">
                  <BookOpen className="size-4" />
                  Read Documentation
                </Link>
              </Button>
              <Button size="sm" variant="outline" className="w-full justify-start rounded-xl gap-2 bg-background/50 border-border/50" asChild>
                <Link to="/app/toolkit">
                  <Sparkles className="size-4" />
                  Songwriter Toolkit
                </Link>
              </Button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="glass-panel p-6 rounded-2xl bg-surface/20 border-border/50 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Clock className="size-4" /> Studio Activity
            </h3>
            <div className="space-y-4">
              {RECENT_ACTIVITIES.map((activity, index) => (
                <div key={index} className="flex items-start gap-3 text-xs leading-relaxed">
                  <div className={`size-7 rounded-full bg-${activity.avatarColor}-500/10 border border-${activity.avatarColor}-500/20 flex items-center justify-center shrink-0 font-bold text-${activity.avatarColor}-500 uppercase`}>
                    {activity.user[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-foreground font-semibold truncate">{activity.user}</p>
                    <p className="text-muted-foreground">
                      {activity.action} <strong className="text-foreground font-medium">{activity.target}</strong> in <span className="underline cursor-pointer">{activity.song}</span>
                    </p>
                    <span className="text-[10px] text-muted-foreground/60">{activity.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
