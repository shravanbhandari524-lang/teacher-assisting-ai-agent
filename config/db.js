import dotenv from "dotenv";
dotenv.config({ quiet: true });

import { Pool } from "pg";

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || "jsscript",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "student",
});

export default pool;
