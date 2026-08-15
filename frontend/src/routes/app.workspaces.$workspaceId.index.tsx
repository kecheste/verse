import { useState } from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Disc, Music4, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/shared/components/page-header";
import { ListSkeleton, PageSkeleton } from "@/shared/components/skeletons";
import { EmptyState } from "@/shared/components/empty-state";
import { ErrorState } from "@/shared/components/error-state";
import { StatusBadge } from "@/shared/components/status-badge";
import { UserAvatar } from "@/shared/components/user-avatar";
import { formatDate, formatRelative } from "@/shared/utils/format";
import { SONG_STATUSES, SONG_STATUS_LABEL } from "@/shared/constants/app";
import {
  workspaceAlbumsQuery,
  workspaceDetailQuery,
  workspaceMembersQuery,
  workspaceTasksQuery,
} from "@/features/workspace/hooks/use-workspaces";
import { useSongs } from "@/features/songs/hooks/use-songs";
import { CreateSongDialog } from "@/features/songs/components/create-song-dialog";
import { useUserMap } from "@/features/profile/hooks/use-users";

export const Route = createFileRoute("/app/workspaces/$workspaceId/")({
  head: () => ({
    meta: [
      { title: "Workspace — Verse" },
      { name: "description", content: "Songs, albums, collaborators and tasks for this project." },
    ],
  }),
  component: WorkspaceDetailPage,
});

function WorkspaceDetailPage() {
  const { workspaceId } = useParams({ strict: false }) as { workspaceId: string };
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const workspace = useQuery(workspaceDetailQuery(workspaceId));
  const members = useQuery(workspaceMembersQuery(workspaceId));
  const albums = useQuery(workspaceAlbumsQuery(workspaceId));
  const tasks = useQuery(workspaceTasksQuery(workspaceId));
  const songs = useSongs(workspaceId, {
    search: search || undefined,
    status: status === "all" ? undefined : status,
  });
  const userMap = useUserMap();

  if (workspace.isPending) return <PageSkeleton />;
  if (workspace.isError || !workspace.data)
    return <ErrorState onRetry={() => void workspace.refetch()} />;

  const songItems = songs.data?.items ?? [];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={
          <Link to="/app/workspaces" className="hover:text-foreground">
            Workspaces
          </Link>
        }
        title={workspace.data.name}
        description={workspace.data.description}
        actions={<CreateSongDialog workspaceId={workspaceId} />}
      />

      <Tabs defaultValue="songs" className="space-y-6">
        <TabsList>
          <TabsTrigger value="songs">Songs</TabsTrigger>
          <TabsTrigger value="albums">Albums</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
        </TabsList>

        <TabsContent value="songs" className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-56 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search songs, tags or keys"
                aria-label="Search songs"
                className="pl-9"
              />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-44" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {SONG_STATUSES.map((value) => (
                  <SelectItem key={value} value={value}>
                    {SONG_STATUS_LABEL[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {songs.isPending ? <ListSkeleton /> : null}
          {songs.isError ? <ErrorState onRetry={() => void songs.refetch()} /> : null}
          {!songs.isPending && songItems.length === 0 ? (
            <EmptyState
              icon={Music4}
              title="No songs match"
              description="Try a different search, or start a new song for this workspace."
              action={<CreateSongDialog workspaceId={workspaceId} />}
            />
          ) : null}

          <ul className="space-y-3">
            {songItems.map((song) => (
              <li key={song.id}>
                <Link
                  to="/app/workspaces/$workspaceId/songs/$songId"
                  params={{ workspaceId, songId: song.id }}
                  className="surface-panel flex flex-wrap items-center gap-4 px-4 py-4 transition-colors hover:border-primary/40"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
                    <Music4 className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{song.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {song.musicalKey} · {song.bpm} BPM · updated {formatRelative(song.updatedAt)}
                    </p>
                  </div>
                  <div className="flex -space-x-2">
                    {song.collaboratorIds.slice(0, 3).map((id) => {
                      const person = userMap.get(id);
                      return (
                        <UserAvatar
                          key={id}
                          name={person ? `${person.firstName} ${person.lastName}` : "Collaborator"}
                          colorKey={person?.avatarColor}
                          size="sm"
                          className="ring-2 ring-card"
                        />
                      );
                    })}
                  </div>
                  <StatusBadge status={song.status} />
                </Link>
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="albums" className="space-y-3">
          {albums.isPending ? <ListSkeleton rows={3} /> : null}
          {(albums.data ?? []).length === 0 && !albums.isPending ? (
            <EmptyState
              icon={Disc}
              title="No albums yet"
              description="Group finished songs into a release when the tracklist takes shape."
            />
          ) : null}
          <ul className="grid gap-4 sm:grid-cols-2">
            {(albums.data ?? []).map((album) => (
              <li key={album.id} className="surface-panel space-y-2 p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-semibold">{album.title}</h2>
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs text-accent-foreground">
                    {album.status}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {album.songIds.length} songs
                  {album.releaseDate ? ` · out ${formatDate(album.releaseDate)}` : " · unscheduled"}
                </p>
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="members" className="space-y-3">
          {members.isPending ? <ListSkeleton rows={3} /> : null}
          <ul className="space-y-3">
            {(members.data ?? []).map((member) => (
              <li key={member.id} className="surface-panel flex items-center gap-4 px-4 py-4">
                <UserAvatar
                  name={`${member.firstName} ${member.lastName}`}
                  colorKey={member.avatarColor}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="font-medium">{`${member.firstName} ${member.lastName}`}</p>
                  <p className="text-sm text-muted-foreground">
                    @{member.handle} · {member.email}
                  </p>
                </div>
                <span className="ml-auto rounded-full bg-accent px-2.5 py-0.5 text-xs capitalize text-accent-foreground">
                  {member.role}
                </span>
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-3">
          {tasks.isPending ? <ListSkeleton rows={4} /> : null}
          {(tasks.data ?? []).length === 0 && !tasks.isPending ? (
            <EmptyState
              icon={CalendarDays}
              title="Nothing on the list"
              description="Tasks created on a song show up here for the whole workspace."
            />
          ) : null}
          <ul className="space-y-2">
            {(tasks.data ?? []).map((task) => {
              const assignee = task.assigneeId ? userMap.get(task.assigneeId) : undefined;
              return (
                <li
                  key={task.id}
                  className="surface-panel flex items-center gap-3 px-4 py-3 text-sm"
                >
                  <Checkbox checked={task.done} disabled aria-label={task.title} />
                  <span className={task.done ? "text-muted-foreground line-through" : ""}>
                    {task.title}
                  </span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {assignee ? `${assignee.firstName} ${assignee.lastName}` : "Unassigned"}
                    {task.dueDate ? ` · due ${formatDate(task.dueDate)}` : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        </TabsContent>
      </Tabs>
    </div>
  );
}
