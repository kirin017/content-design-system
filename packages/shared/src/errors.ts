import { z } from "zod";

export const AgentErrorSchema = z.object({
  status: z.literal("error"),
  node: z.string().min(1),
  message: z.string().min(1),
  retryable: z.boolean(),
  relevant_ids: z.record(z.string()).default({})
});

export type AgentError = z.infer<typeof AgentErrorSchema>;
