import { DataSource } from "typeorm";
import { Post, User } from "./entities/index.js";
import env from "./env.js";

const AppDataSource = new DataSource({
  type: "postgres",
  host: "localhost",
  port: 5432,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_DATABASE,
  synchronize: true,
  logging: true,
  entities: [User, Post],
  subscribers: [],
  migrations: [],
});

export default AppDataSource;
