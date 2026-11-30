import { z } from "zod";
export const studentSchema = z.object({
  id: z.coerce.number().min(101).max(999).int(),
  name: z.string().min(3).max(50),
  math: z.coerce.number().min(0).max(100).int(),
  science: z.coerce.number().min(0).max(100).int(),
});
