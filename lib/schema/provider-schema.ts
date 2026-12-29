import { z } from "zod";
import { LLM_PROVIDERS } from "./constants";

export const ProviderSchema = z.enum(LLM_PROVIDERS);
export type LlmProvider = z.infer<typeof ProviderSchema>;
