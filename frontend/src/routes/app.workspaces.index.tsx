import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Disc3, LayoutGrid, Music4, Search, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/shared/components/page-header";
import { CardGridSkeleton } from "@/shared/components/skeletons";
import { EmptyState } from "@/shared/components/empty-state";
import { ErrorState } from "@/shared/components/error-state";
import { UserAvatar } from "@/shared/components/user-avatar";
import { formatRelative } from "@/shared/utils/format";
import { useWorkspaces } from "@/features/workspace/hooks/use-workspaces";
import { useUserMap } from "@/features/profile/hooks/use-users";
import { CreateWorkspaceDialog } from "@/features/workspace/components/create-workspace-dialog";

export const Route = createFileRoute("/app/workspaces/")({
  head: () => ({
    meta: [
      { title: "Workspaces — Verse" },
      { name: "description", content: "All of your Verse songwriting workspaces in one place." },
    ],
  }),
  component: WorkspacesPage,
});

function WorkspacesPage() {
  const [search, setSearch] = useState("");
  const { data, isPending, isError, refetch } = useWorkspaces(search);
  const userMap = useUserMap();
  const workspaces = data?.items ?? [];

  return (
    <div className="space-y-8 pb-12">
      <PageHeader
        eyebrow="Directory"
        title="Workspaces"
        description="Organize your songs, albums, and collaboration spaces in one clean dashboard."
        actions={<CreateWorkspaceDialog />}
      />

      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search workspaces..."
            aria-label="Search workspaces"
            className="pl-9 rounded-xl border-border/60 bg-background/50"
          />
        </div>
      </div>

      {isPending ? <CardGridSkeleton /> : null}
      {isError ? <ErrorState onRetry={() => void refetch()} /> : null}

      {!isPending && !isError && workspaces.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="No workspaces yet"
          description="Create your first workspace to start collecting songs, versions and ideas."
          action={<CreateWorkspaceDialog />}
        />
      ) : null}

      {workspaces.length > 0 ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((workspace) => (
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
                    <h2 className="truncate text-base font-semibold group-hover:text-primary transition-colors">{workspace.name}</h2>
                    <p className="text-xs text-muted-foreground">
                      Updated {formatRelative(workspace.updatedAt)}
                    </p>
                  </div>
                </div>

                <p className="line-clamp-2 text-sm text-muted-foreground leading-relaxed flex-1">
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
                    {(workspace.memberIds || []).slice(0, 4).map((memberId) => {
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
      ) : null}
    </div>
  );
}
