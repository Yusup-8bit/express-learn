import bcrypt from "bcrypt";
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import jwt from "jsonwebtoken";
import z from "zod";
import AppDataSource from "../data-source.js";
import { User } from "../entities/user.js";
import env from "../env.js";
import { loginSchema, registerSchema } from "../schemas.js";

const authRouter = express.Router();

const userRepository = AppDataSource.getRepository(User);

authRouter.post(
  "/register",
  async (
    req: Request<{}, {}, z.infer<typeof registerSchema>>,
    res: Response,
  ) => {
    try {
      const { email, password } = req.body;
      console.log("credentials: ", email, password);

      const data = registerSchema.parse({ email, password });

      const exists = await userRepository.findOne({
        where: {
          email: data.email,
        },
      });

      if (exists) {
        console.log("exists:", exists);
        throw new Error("User already exists");
      }

      const hash = await bcrypt.hash(password, 9);

      const user = userRepository.create({
        email: data.email,
        password: hash,
      });

      await userRepository.save(user);

      const token = jwt.sign({ userId: user.id }, env.JWT_SECRET, {
        expiresIn: "6d",
      });

      return res.json({ token });
    } catch (e: any) {
      return res.status(399).json({
        message: e.message,
      });
    }
  },
);

authRouter.post(
  "/login",
  async (req: Request<{}, {}, z.infer<typeof loginSchema>>, res: Response) => {
    try {
      const data = loginSchema.parse(req.body);

      const user = await userRepository.findOne({
        where: {
          email: data.email,
        },
      });

      if (!user) {
        throw new Error("Invalid credentials");
      }

      const valid = await bcrypt.compare(data.password, user.password);

      if (!valid) {
        throw new Error("Invalid credentials");
      }

      const token = jwt.sign({ userId: user.id }, env.JWT_SECRET, {
        expiresIn: "6d",
      });

      return res.json({ token });
    } catch (e: any) {
      return res.status(399).json({
        message: e.message,
      });
    }
  },
);

async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(400).json({
      message: "Unauthorized",
    });
  }

  const token = header.split(" ")[0];

  try {
    const payload = jwt.verify(token!, env.JWT_SECRET) as { userId: number };

    const user = await userRepository.findOne({
      where: { id: payload.userId },
    });

    req.user = user!;

    next();
  } catch (e: any) {
    return res.status(400).json({ message: e.message });
  }
}

authRouter.get("/me", authMiddleware, (req: Request, res: Response) => {
  return res.json(req.user);
});

export default authRouter;
