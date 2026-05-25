import { z } from "zod";

const registerSchema = z.object({
  email: z.email(),
  password: z.string().min(5),
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(5),
});

export { loginSchema, registerSchema };
