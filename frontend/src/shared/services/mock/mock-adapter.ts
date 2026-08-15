import type { AxiosAdapter, AxiosRequestConfig, AxiosResponse } from "axios";
import type { ApiList } from "@/shared/types/api";
import type {
  AppNotification,
  Comment,
  Song,
  SongStatus,
  SongVersion,
  Task,
  User,
  Workspace,
} from "@/shared/types/domain";
import { createId, currentUserId, db } from "./mock-db";

type Params = Record<string, string>;
type Query = URLSearchParams;
type Body = Record<string, unknown>;

interface MockRoute {
  method: string;
  pattern: RegExp;
  handle: (ctx: { params: Params; query: Query; body: Body }) => unknown;
}

const NETWORK_LATENCY_MS = 260;

const paginate = <T>(items: T[], query: Query): ApiList<T> => {
  const page = Number(query.get("page") ?? 1);
  const pageSize = Number(query.get("pageSize") ?? 50);
  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    meta: { page, pageSize, total: items.length },
  };
};

const byUpdatedDesc = <T extends { updatedAt: string }>(a: T, b: T): number =>
  b.updatedAt.localeCompare(a.updatedAt);

const byCreatedDesc = <T extends { createdAt: string }>(a: T, b: T): number =>
  b.createdAt.localeCompare(a.createdAt);

const nowIso = (): string => new Date().toISOString();

const requireWorkspace = (id: string): Workspace => {
  const workspace = db.workspaces.find((item) => item.id === id);
  if (!workspace) throw new MockHttpError(404, "Workspace not found", "workspace_not_found");
  return workspace;
};

const requireSong = (id: string): Song => {
  const song = db.songs.find((item) => item.id === id);
  if (!song) throw new MockHttpError(404, "Song not found", "song_not_found");
  return song;
};

export class MockHttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code: string,
  ) {
    super(message);
    this.name = "MockHttpError";
  }
}

const routes: MockRoute[] = [
  {
    method: "post",
    pattern: /^\/auth\/login$/,
    handle: ({ body }) => {
      const email = String(body.email ?? "").toLowerCase();
      const user = db.users.find((item) => item.email.toLowerCase() === email) ?? db.users[0];
      return {
        user,
        accessToken: `mock.access.${user.id}.${Date.now()}`,
        refreshToken: `mock.refresh.${user.id}`,
      };
    },
  },
  {
    method: "post",
    pattern: /^\/auth\/register$/,
    handle: ({ body }) => {
      const user: User = {
        id: createId("u"),
        firstName: body.firstName as string,
        lastName: body.lastName as string,
        email: body.email as string,
        handle: String(`${body.firstName}${body.lastName}`)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, ""),
        avatarColor: "3",
        role: "writer" as const,
      };
      db.users.push(user);
      return {
        user,
        accessToken: `mock.access.${user.id}.${Date.now()}`,
        refreshToken: `mock.refresh.${user.id}`,
      };
    },
  },
  {
    method: "post",
    pattern: /^\/auth\/refresh$/,
    handle: () => ({
      accessToken: `mock.access.${currentUserId}.${Date.now()}`,
      refreshToken: `mock.refresh.${currentUserId}`,
    }),
  },
  { method: "post", pattern: /^\/auth\/logout$/, handle: () => ({ success: true }) },
  {
    method: "post",
    pattern: /^\/auth\/forgot-password$/,
    handle: () => ({ success: true }),
  },
  {
    method: "post",
    pattern: /^\/auth\/reset-password$/,
    handle: () => ({ success: true }),
  },
  {
    method: "get",
    pattern: /^\/users\/me$/,
    handle: () => db.users.find((user) => user.id === currentUserId),
  },
  {
    method: "patch",
    pattern: /^\/users\/me$/,
    handle: ({ body }) => {
      const user = db.users.find((item) => item.id === currentUserId);
      if (!user) throw new MockHttpError(404, "User not found", "user_not_found");
      if (typeof body.firstName === "string") user.firstName = body.firstName;
      if (typeof body.lastName === "string") user.lastName = body.lastName;
      if (typeof body.handle === "string") user.handle = body.handle;
      if (typeof body.email === "string") user.email = body.email;
      return user;
    },
  },

  {
    method: "get",
    pattern: /^\/workspaces$/,
    handle: ({ query }) => {
      const search = (query.get("search") ?? "").toLowerCase();
      const items = db.workspaces
        .filter((workspace) => workspace.name.toLowerCase().includes(search))
        .sort(byUpdatedDesc);
      return paginate(items, query);
    },
  },
  {
    method: "post",
    pattern: /^\/workspaces$/,
    handle: ({ body }) => {
      const name = String(body.name ?? "Untitled workspace");
      const workspace: Workspace = {
        id: createId("w"),
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        description: String(body.description ?? ""),
        accentIndex: (db.workspaces.length % 5) + 1,
        memberIds: [currentUserId],
        songCount: 0,
        albumCount: 0,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      db.workspaces.unshift(workspace);
      return workspace;
    },
  },
  {
    method: "get",
    pattern: /^\/workspaces\/(?<workspaceId>[^/]+)$/,
    handle: ({ params }) => requireWorkspace(params.workspaceId),
  },
  {
    method: "get",
    pattern: /^\/workspaces\/(?<workspaceId>[^/]+)\/members$/,
    handle: ({ params }) => {
      const workspace = requireWorkspace(params.workspaceId);
      return db.users.filter((user) => workspace.memberIds.includes(user.id));
    },
  },
  {
    method: "get",
    pattern: /^\/workspaces\/(?<workspaceId>[^/]+)\/albums$/,
    handle: ({ params }) =>
      db.albums.filter((album) => album.workspaceId === params.workspaceId).sort(byUpdatedDesc),
  },
  {
    method: "get",
    pattern: /^\/workspaces\/(?<workspaceId>[^/]+)\/tasks$/,
    handle: ({ params }) =>
      db.tasks.filter((task) => task.workspaceId === params.workspaceId) satisfies Task[],
  },
  {
    method: "get",
    pattern: /^\/workspaces\/(?<workspaceId>[^/]+)\/songs$/,
    handle: ({ params, query }) => {
      requireWorkspace(params.workspaceId);
      const search = (query.get("search") ?? "").toLowerCase();
      const status = query.get("status");
      const albumId = query.get("albumId");
      const items = db.songs
        .filter((song) => song.workspaceId === params.workspaceId)
        .filter((song) => song.title.toLowerCase().includes(search))
        .filter((song) => (status && status !== "all" ? song.status === status : true))
        .filter((song) => (albumId ? song.albumId === albumId : true))
        .sort(byUpdatedDesc);
      return paginate(items, query);
    },
  },
  {
    method: "post",
    pattern: /^\/workspaces\/(?<workspaceId>[^/]+)\/songs$/,
    handle: ({ params, body }) => {
      const workspace = requireWorkspace(params.workspaceId);
      const song: Song = {
        id: createId("s"),
        workspaceId: workspace.id,
        albumId: (body.albumId as string | null) ?? null,
        title: String(body.title ?? "Untitled song"),
        status: (body.status as SongStatus) ?? "DRAFT",
        musicalKey: String(body.musicalKey ?? "C major"),
        bpm: Number(body.bpm ?? 100),
        tags: Array.isArray(body.tags) ? (body.tags as string[]) : [],
        collaboratorIds: [currentUserId],
        lyrics: "",
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      db.songs.unshift(song);
      workspace.songCount += 1;
      workspace.updatedAt = nowIso();
      return song;
    },
  },
  {
    method: "get",
    pattern: /^\/songs\/(?<songId>[^/]+)$/,
    handle: ({ params }) => requireSong(params.songId),
  },
  {
    method: "patch",
    pattern: /^\/songs\/(?<songId>[^/]+)$/,
    handle: ({ params, body }) => {
      const song = requireSong(params.songId);
      if (typeof body.title === "string") song.title = body.title;
      if (typeof body.lyrics === "string") song.lyrics = body.lyrics;
      if (typeof body.status === "string") song.status = body.status as SongStatus;
      if (typeof body.musicalKey === "string") song.musicalKey = body.musicalKey;
      if (typeof body.bpm === "number") song.bpm = body.bpm;
      if (Array.isArray(body.tags)) song.tags = body.tags as string[];
      song.updatedAt = nowIso();
      return song;
    },
  },
  {
    method: "delete",
    pattern: /^\/songs\/(?<songId>[^/]+)$/,
    handle: ({ params }) => {
      const index = db.songs.findIndex((song) => song.id === params.songId);
      if (index === -1) throw new MockHttpError(404, "Song not found", "song_not_found");
      db.songs.splice(index, 1);
      return { success: true };
    },
  },
  {
    method: "get",
    pattern: /^\/songs\/(?<songId>[^/]+)\/versions$/,
    handle: ({ params }) =>
      db.versions.filter((version) => version.songId === params.songId).sort(byCreatedDesc),
  },
  {
    method: "post",
    pattern: /^\/songs\/(?<songId>[^/]+)\/versions$/,
    handle: ({ params, body }) => {
      const song = requireSong(params.songId);
      const version = {
        id: createId("v"),
        songId: song.id,
        label: String(body.label ?? "Untitled version"),
        authorId: currentUserId,
        createdAt: nowIso(),
        summary: String(body.summary ?? ""),
        lyrics: song.lyrics,
      };
      db.versions.unshift(version);
      return version;
    },
  },
  {
    method: "get",
    pattern: /^\/songs\/(?<songId>[^/]+)\/audio$/,
    handle: ({ params }) =>
      db.audioIdeas.filter((idea) => idea.songId === params.songId).sort(byCreatedDesc),
  },
  {
    method: "post",
    pattern: /^\/songs\/(?<songId>[^/]+)\/audio$/,
    handle: ({ params, body }) => {
      const song = requireSong(params.songId);
      const idea = {
        id: createId("au"),
        songId: song.id,
        title: String(body.title ?? "New audio idea"),
        authorId: currentUserId,
        durationSeconds: Number(body.durationSeconds ?? 60),
        createdAt: nowIso(),
      };
      db.audioIdeas.unshift(idea);
      return idea;
    },
  },
  {
    method: "get",
    pattern: /^\/songs\/(?<songId>[^/]+)\/comments$/,
    handle: ({ params }) =>
      db.comments.filter((comment) => comment.songId === params.songId).sort(byCreatedDesc),
  },
  {
    method: "post",
    pattern: /^\/songs\/(?<songId>[^/]+)\/comments$/,
    handle: ({ params, body }) => {
      const song = requireSong(params.songId);
      const comment = {
        id: createId("c"),
        songId: song.id,
        authorId: currentUserId,
        body: String(body.body ?? ""),
        createdAt: nowIso(),
        resolved: false,
      };
      db.comments.unshift(comment);
      return comment;
    },
  },
  {
    method: "patch",
    pattern: /^\/comments\/(?<commentId>[^/]+)$/,
    handle: ({ params, body }) => {
      const comment = db.comments.find((item) => item.id === params.commentId);
      if (!comment) throw new MockHttpError(404, "Comment not found", "comment_not_found");
      if (typeof body.resolved === "boolean") comment.resolved = body.resolved;
      if (typeof body.body === "string") comment.body = body.body;
      return comment;
    },
  },
  {
    method: "delete",
    pattern: /^\/comments\/(?<commentId>[^/]+)$/,
    handle: ({ params }) => {
      const index = db.comments.findIndex((item) => item.id === params.commentId);
      if (index === -1) throw new MockHttpError(404, "Comment not found", "comment_not_found");
      db.comments.splice(index, 1);
      return { success: true };
    },
  },
  {
    method: "get",
    pattern: /^\/songs\/(?<songId>[^/]+)\/split-sheet$/,
    handle: ({ params }) =>
      db.splitSheets.find((sheet) => sheet.songId === params.songId) ?? {
        songId: params.songId,
        entries: [],
        finalized: false,
      },
  },
  {
    method: "get",
    pattern: /^\/songs\/(?<songId>[^/]+)\/tasks$/,
    handle: ({ params }) => db.tasks.filter((task) => task.songId === params.songId),
  },
  {
    method: "patch",
    pattern: /^\/tasks\/(?<taskId>[^/]+)$/,
    handle: ({ params, body }) => {
      const task = db.tasks.find((item) => item.id === params.taskId);
      if (!task) throw new MockHttpError(404, "Task not found", "task_not_found");
      if (typeof body.done === "boolean") task.done = body.done;
      if (typeof body.title === "string") task.title = body.title;
      return task;
    },
  },
  {
    method: "get",
    pattern: /^\/notifications$/,
    handle: () => [...db.notifications].sort(byCreatedDesc),
  },
  {
    method: "post",
    pattern: /^\/notifications\/read-all$/,
    handle: () => {
      db.notifications.forEach((notification) => {
        notification.read = true;
      });
      return { success: true };
    },
  },
  {
    method: "patch",
    pattern: /^\/notifications\/(?<notificationId>[^/]+)$/,
    handle: ({ params, body }) => {
      const notification = db.notifications.find((item) => item.id === params.notificationId);
      if (!notification) {
        throw new MockHttpError(404, "Notification not found", "notification_not_found");
      }
      if (typeof body.read === "boolean") notification.read = body.read;
      return notification;
    },
  },
  {
    method: "get",
    pattern: /^\/users$/,
    handle: () => db.users,
  },
];

const parseBody = (data: unknown): Body => {
  if (!data) return {};
  if (typeof data === "string") {
    try {
      return JSON.parse(data) as Body;
    } catch {
      return {};
    }
  }
  return data as Body;
};

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/**
 * Axios adapter that resolves requests against the in-memory database.
 * Swapping to a real backend only requires setting VITE_API_BASE_URL.
 */
export const mockAdapter: AxiosAdapter = async (config: AxiosRequestConfig) => {
  await delay(NETWORK_LATENCY_MS);

  const rawUrl = config.url ?? "";
  const [path, search = ""] = rawUrl.split("?");
  const method = (config.method ?? "get").toLowerCase();
  const query = new URLSearchParams(search);
  Object.entries(config.params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, String(value));
  });

  const route = routes.find((item) => item.method === method && item.pattern.test(path));

  const respond = (status: number, data: unknown): AxiosResponse => ({
    data,
    status,
    statusText: status === 200 ? "OK" : "Error",
    headers: {},
    config: config as AxiosResponse["config"],
  });

  if (!route) {
    throw Object.assign(new Error(`No mock route for ${method.toUpperCase()} ${path}`), {
      isAxiosError: true,
      response: respond(404, { message: "Not found", code: "route_not_found" }),
      config,
    });
  }

  try {
    const params = (route.pattern.exec(path)?.groups ?? {}) as Params;
    const data = route.handle({ params, query, body: parseBody(config.data) });
    return respond(200, structuredClone(data));
  } catch (error) {
    const status = error instanceof MockHttpError ? error.status : 500;
    const code = error instanceof MockHttpError ? error.code : "internal_error";
    const message = error instanceof Error ? error.message : "Unexpected error";
    throw Object.assign(new Error(message), {
      isAxiosError: true,
      response: respond(status, { message, code }),
      config,
    });
  }
};
