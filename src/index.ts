import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.number(),
});

const env = envSchema.parse(process.env);
