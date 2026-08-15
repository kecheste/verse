import type { Id, Timestamped } from "@/shared/types/api";

export type UserRole = "owner" | "admin" | "writer" | "viewer";

export interface User {
  id: Id;
  firstName: string;
  lastName: string;
  email: string;
  handle?: string;
  avatarColor?: string;
  role?: UserRole;
}

export interface Workspace extends Timestamped {
  id: Id;
  name: string;
  slug: string;
  description: string;
  accentIndex: number;
  memberIds: Id[];
  songCount: number;
  albumCount: number;
}

export interface Album extends Timestamped {
  id: Id;
  workspaceId: Id;
  title: string;
  releaseDate: string | null;
  status: "DRAFT" | "IN_PROGRESS" | "RELEASED";
  songIds: Id[];
}

export type SongStatus = "DRAFT" | "IN_PROGRESS" | "COMPLETED" | "RELEASED" | "ARCHIVED";

export interface Song extends Timestamped {
  id: Id;
  workspaceId: Id;
  albumId: Id | null;
  title: string;
  status: SongStatus;
  musicalKey: string;
  bpm: number;
  tags: string[];
  collaboratorIds: Id[];
  lyrics: string;
  musicalDocument?: any;
}

export interface SongVersion {
  id: Id;
  songId: Id;
  label: string;
  authorId: Id;
  createdAt: string;
  summary: string;
  lyrics: string;
}

export interface AudioIdea {
  id: Id;
  songId: Id;
  title: string;
  authorId: Id;
  durationSeconds: number;
  createdAt: string;
}

export interface Comment {
  id: Id;
  songId: Id;
  authorId: Id;
  body: string;
  createdAt: string;
  resolved: boolean;
}

export interface Task {
  id: Id;
  songId: Id;
  workspaceId: Id;
  title: string;
  assigneeId: Id | null;
  done: boolean;
  dueDate: string | null;
}

export interface SplitSheetEntry {
  userId: Id;
  contribution: string;
  percentage: number;
}

export interface SplitSheet {
  songId: Id;
  entries: SplitSheetEntry[];
  finalized: boolean;
}

export type NotificationKind = "comment" | "version" | "mention" | "invite" | "task";

export interface AppNotification {
  id: Id;
  kind: NotificationKind;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  href: string;
}
