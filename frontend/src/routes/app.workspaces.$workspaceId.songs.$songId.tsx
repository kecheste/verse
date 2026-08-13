import { useEffect, useState } from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AudioLines,
  Check,
  GitBranch,
  ListTodo,
  MessageSquare,
  PieChart,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/shared/components/page-header";
import { PageSkeleton, ListSkeleton } from "@/shared/components/skeletons";
import { ErrorState } from "@/shared/components/error-state";
import { EmptyState } from "@/shared/components/empty-state";
import { StatusBadge } from "@/shared/components/status-badge";
import { UserAvatar } from "@/shared/components/user-avatar";
import { formatDateTime, formatDuration, formatRelative } from "@/shared/utils/format";
import { MUSICAL_KEYS, SONG_STATUSES, SONG_STATUS_LABEL } from "@/shared/constants/app";
import type { SongStatus } from "@/shared/types/domain";
import {
  songAudioQuery,
  songDetailQuery,
  songSplitSheetQuery,
  songTasksQuery,
  songVersionsQuery,
  useCreateVersion,
  useToggleTask,
  useUpdateSong,
} from "@/features/songs/hooks/use-songs";
import {
  commentsQuery,
  useCreateComment,
  useResolveComment,
} from "@/features/comments/hooks/use-comments";
import { useUserMap } from "@/features/profile/hooks/use-users";

export const Route = createFileRoute("/app/workspaces/$workspaceId/songs/$songId")({
  head: () => ({
    meta: [
      { title: "Song — Verse" },
      { name: "description", content: "Lyrics, versions, audio ideas and feedback for this song." },
    ],
  }),
  component: SongDetailPage,
});

function SongDetailPage() {
  const { workspaceId, songId } = useParams({ strict: false }) as {
    workspaceId: string;
    songId: string;
  };

  const song = useQuery(songDetailQuery(songId));
  const versions = useQuery(songVersionsQuery(songId));
  const audio = useQuery(songAudioQuery(songId));
  const comments = useQuery(commentsQuery(songId));
  const splitSheet = useQuery(songSplitSheetQuery(songId));
  const tasks = useQuery(songTasksQuery(songId));
  const userMap = useUserMap();

  const updateSong = useUpdateSong(songId);
  const createVersion = useCreateVersion(songId);
  const toggleTask = useToggleTask(songId);
  const createComment = useCreateComment(songId);
  const resolveComment = useResolveComment(songId);

  const [lyrics, setLyrics] = useState("");
  const [versionLabel, setVersionLabel] = useState("");
  const [commentBody, setCommentBody] = useState("");

  useEffect(() => {
    if (song.data) setLyrics(song.data.lyrics);
  }, [song.data?.id, song.data?.lyrics]);

  if (song.isPending) return <PageSkeleton />;
  if (song.isError || !song.data) return <ErrorState onRetry={() => void song.refetch()} />;

  const current = song.data;
  const dirty = lyrics !== current.lyrics;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={
          <Link
            to="/app/workspaces/$workspaceId"
            params={{ workspaceId }}
            className="hover:text-foreground"
          >
            Back to workspace
          </Link>
        }
        title={current.title}
        description={`${current.musicalKey} · ${current.bpm} BPM · updated ${formatRelative(current.updatedAt)}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={current.status} />
            <Select
              value={current.status}
              onValueChange={(value) => updateSong.mutate({ status: value as SongStatus })}
            >
              <SelectTrigger className="w-36" aria-label="Change song status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SONG_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {SONG_STATUS_LABEL[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="surface-panel space-y-4 p-5" aria-labelledby="lyrics-heading">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="lyrics-heading"
              className="text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground"
            >
              Lyrics
            </h2>
            <Button
              size="sm"
              onClick={() => updateSong.mutate({ lyrics })}
              disabled={!dirty || updateSong.isPending}
            >
              <Save className="size-4" aria-hidden="true" />
              {updateSong.isPending ? "Saving…" : dirty ? "Save lyrics" : "Saved"}
            </Button>
          </div>
          <Textarea
            value={lyrics}
            onChange={(event) => setLyrics(event.target.value)}
            aria-label="Song lyrics"
            spellCheck
            className="min-h-[420px] resize-y font-mono text-sm leading-7"
          />
        </section>

        <aside className="space-y-4">
          <div className="surface-panel space-y-3 p-5">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Details
            </h2>
            <label className="block space-y-1.5 text-sm">
              <span className="text-muted-foreground">Key</span>
              <Select
                value={current.musicalKey}
                onValueChange={(value) => updateSong.mutate({ musicalKey: value })}
              >
                <SelectTrigger aria-label="Musical key">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MUSICAL_KEYS.map((key) => (
                    <SelectItem key={key} value={key}>
                      {key}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {current.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-accent px-2.5 py-0.5 text-xs text-accent-foreground"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div className="surface-panel space-y-3 p-5">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Collaborators
            </h2>
            <ul className="space-y-2">
              {current.collaboratorIds.map((id) => {
                const person = userMap.get(id);
                return (
                  <li key={id} className="flex items-center gap-3 text-sm">
                    <UserAvatar
                      name={person?.name ?? "Collaborator"}
                      colorKey={person?.avatarColor}
                    />
                    <span>{person?.name ?? "Collaborator"}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>

      <Tabs defaultValue="comments" className="space-y-5">
        <TabsList>
          <TabsTrigger value="comments">Feedback</TabsTrigger>
          <TabsTrigger value="versions">Versions</TabsTrigger>
          <TabsTrigger value="audio">Audio ideas</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="splits">Splits</TabsTrigger>
        </TabsList>

        <TabsContent value="comments" className="space-y-4">
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!commentBody.trim()) return;
              createComment.mutate(commentBody.trim(), { onSuccess: () => setCommentBody("") });
            }}
          >
            <Input
              value={commentBody}
              onChange={(event) => setCommentBody(event.target.value)}
              placeholder="Leave a note on this song…"
              aria-label="New comment"
              className="min-w-56 flex-1"
            />
            <Button type="submit" disabled={createComment.isPending}>
              Post
            </Button>
          </form>

          {comments.isPending ? <ListSkeleton rows={3} /> : null}
          {!comments.isPending && (comments.data ?? []).length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No feedback yet"
              description="Start the conversation — comments keep notes out of the group chat."
            />
          ) : null}

          <ul className="space-y-3">
            {(comments.data ?? []).map((comment) => {
              const author = userMap.get(comment.authorId);
              return (
                <li key={comment.id} className="surface-panel flex gap-3 p-4">
                  <UserAvatar name={author?.name ?? "Writer"} colorKey={author?.avatarColor} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm font-medium">
                      {author?.name ?? "Writer"}{" "}
                      <span className="font-normal text-muted-foreground">
                        · {formatRelative(comment.createdAt)}
                      </span>
                    </p>
                    <p className={`text-sm ${comment.resolved ? "text-muted-foreground" : ""}`}>
                      {comment.body}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      resolveComment.mutate({
                        commentId: comment.id,
                        resolved: !comment.resolved,
                      })
                    }
                  >
                    <Check className="size-4" aria-hidden="true" />
                    {comment.resolved ? "Reopen" : "Resolve"}
                  </Button>
                </li>
              );
            })}
          </ul>
        </TabsContent>

        <TabsContent value="versions" className="space-y-4">
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!versionLabel.trim()) return;
              createVersion.mutate(
                { label: versionLabel.trim(), summary: `Snapshot of ${current.title}` },
                { onSuccess: () => setVersionLabel("") },
              );
            }}
          >
            <Input
              value={versionLabel}
              onChange={(event) => setVersionLabel(event.target.value)}
              placeholder="Version name, e.g. 'Second chorus rewrite'"
              aria-label="New version name"
              className="min-w-56 flex-1"
            />
            <Button type="submit" disabled={createVersion.isPending}>
              <GitBranch className="size-4" aria-hidden="true" />
              Save version
            </Button>
          </form>

          {versions.isPending ? <ListSkeleton rows={3} /> : null}
          <ol className="space-y-3">
            {(versions.data ?? []).map((version) => {
              const author = userMap.get(version.authorId);
              return (
                <li key={version.id} className="surface-panel space-y-1 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{version.label}</p>
                    <span className="text-xs text-muted-foreground">
                      {author?.name ?? "Writer"} · {formatDateTime(version.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{version.summary}</p>
                </li>
              );
            })}
          </ol>
        </TabsContent>

        <TabsContent value="audio" className="space-y-3">
          {audio.isPending ? <ListSkeleton rows={3} /> : null}
          {!audio.isPending && (audio.data ?? []).length === 0 ? (
            <EmptyState
              icon={AudioLines}
              title="No audio ideas"
              description="Voice memos and rough takes attached to this song will show up here."
            />
          ) : null}
          <ul className="space-y-3">
            {(audio.data ?? []).map((idea) => {
              const author = userMap.get(idea.authorId);
              return (
                <li key={idea.id} className="surface-panel flex items-center gap-4 p-4">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary/12 text-primary">
                    <AudioLines className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{idea.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {author?.name ?? "Writer"} · {formatRelative(idea.createdAt)}
                    </p>
                  </div>
                  <span className="ml-auto font-mono text-sm text-muted-foreground">
                    {formatDuration(idea.durationSeconds)}
                  </span>
                </li>
              );
            })}
          </ul>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-2">
          {tasks.isPending ? <ListSkeleton rows={3} /> : null}
          {!tasks.isPending && (tasks.data ?? []).length === 0 ? (
            <EmptyState
              icon={ListTodo}
              title="No tasks on this song"
              description="Track what's left — a bridge to finish, a vocal to re-cut."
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
                  <Checkbox
                    checked={task.done}
                    aria-label={task.title}
                    onCheckedChange={(checked) =>
                      toggleTask.mutate({ taskId: task.id, done: checked === true })
                    }
                  />
                  <span className={task.done ? "text-muted-foreground line-through" : ""}>
                    {task.title}
                  </span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {assignee?.name ?? "Unassigned"}
                  </span>
                </li>
              );
            })}
          </ul>
        </TabsContent>

        <TabsContent value="splits" className="space-y-3">
          {splitSheet.isPending ? <ListSkeleton rows={3} /> : null}
          {splitSheet.data ? (
            <div className="surface-panel space-y-4 p-5">
              <div className="flex items-center gap-2">
                <PieChart className="size-4 text-primary" aria-hidden="true" />
                <h2 className="font-semibold">Split sheet</h2>
                <span className="ml-auto text-xs text-muted-foreground">
                  {splitSheet.data.finalized ? "Finalized" : "Draft"}
                </span>
              </div>
              <ul className="space-y-4">
                {splitSheet.data.entries.map((entry) => {
                  const person = userMap.get(entry.userId);
                  return (
                    <li key={entry.userId} className="space-y-2">
                      <div className="flex items-center gap-3 text-sm">
                        <UserAvatar
                          name={person?.name ?? "Writer"}
                          colorKey={person?.avatarColor}
                        />
                        <span className="font-medium">{person?.name ?? "Writer"}</span>
                        <span className="text-muted-foreground">{entry.contribution}</span>
                        <span className="ml-auto font-mono">{entry.percentage}%</span>
                      </div>
                      <Progress value={entry.percentage} />
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}
