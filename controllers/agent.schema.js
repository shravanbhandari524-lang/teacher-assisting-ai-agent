import { z } from "zod";
export const agentSchema = z.object({ task: z.string().max(100) });
export const agentMessageSchema = z.object({ message: z.string() });
