import { z } from "zod";

export const commentSchema = z.object({
  body: z.string().min(1, "Write something first").max(1000, "Keep comments under 1000 characters"),
});

export type CommentInput = z.infer<typeof commentSchema>;
