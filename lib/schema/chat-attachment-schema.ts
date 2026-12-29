import { z } from "zod";

export const ChatAttachmentSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(200),
  size: z.number().nonnegative(),
  mimeType: z.string().max(120),
  kind: z.enum(["image", "file"]),
  source: z.enum(["camera", "file"]),
});

export type ChatAttachment = z.infer<typeof ChatAttachmentSchema>;
