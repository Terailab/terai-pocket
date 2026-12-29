import { z } from "zod";
import { CHAT_INTENTS } from "./constants";

export const ChatIntentSchema = z.enum(CHAT_INTENTS);
export type ChatIntent = z.infer<typeof ChatIntentSchema>;
