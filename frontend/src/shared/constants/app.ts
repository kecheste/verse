import type { SongStatus } from "@/shared/types/domain";

export const SONG_STATUS_LABEL: Record<SongStatus, string> = {
  idea: "Idea",
  drafting: "Drafting",
  review: "In review",
  final: "Final",
};

export const SONG_STATUSES: SongStatus[] = ["idea", "drafting", "review", "final"];

export const MUSICAL_KEYS = [
  "C major",
  "G major",
  "D major",
  "A major",
  "E major",
  "F major",
  "B♭ major",
  "A minor",
  "E minor",
  "B minor",
  "F# minor",
  "D minor",
] as const;

export const APP_ROUTES = {
  login: "/login",
  register: "/register",
  workspaces: "/app/workspaces",
  profile: "/app/profile",
  settings: "/app/settings",
} as const;
