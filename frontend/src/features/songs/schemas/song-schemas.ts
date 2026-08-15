import { z } from "zod";

export const songStatusValues = ["DRAFT", "IN_PROGRESS", "COMPLETED", "RELEASED", "ARCHIVED"] as const;

export const createSongSchema = z.object({
  title: z.string().min(1, "Give the song a title").max(120, "Keep the title under 120 characters"),
  musicalKey: z.string().min(1, "Pick a key"),
  bpm: z.number().int().min(20, "Minimum 20 BPM").max(300, "Maximum 300 BPM"),
  status: z.enum(songStatusValues),
  albumId: z.string().nullable(),
});

export const updateSongSchema = z.object({
  title: z.string().min(1, "Title cannot be empty"),
  musicalKey: z.string().min(1, "Pick a key"),
  bpm: z.number().int().min(20).max(300),
  status: z.enum(songStatusValues),
});

export const lyricsSchema = z.object({
  lyrics: z.string().max(20_000, "Lyrics are too long"),
});

export const versionSchema = z.object({
  label: z.string().min(1, "Name this version"),
  summary: z.string().max(280, "Keep the summary under 280 characters"),
});

export const audioIdeaSchema = z.object({
  title: z.string().min(1, "Name the idea"),
  durationSeconds: z.number().int().min(1).max(3600),
});

export type CreateSongInput = z.infer<typeof createSongSchema>;
export type UpdateSongInput = z.infer<typeof updateSongSchema>;
export type LyricsInput = z.infer<typeof lyricsSchema>;
export type VersionInput = z.infer<typeof versionSchema>;
export type AudioIdeaInput = z.infer<typeof audioIdeaSchema>;
