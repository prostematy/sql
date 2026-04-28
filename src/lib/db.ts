import { PGlite } from "@electric-sql/pglite";
import fs from "fs";
import path from "path";

const globalForPg = globalThis as unknown as {
  db: PGlite | undefined;
};

export const getDb = async () => {
  if (!globalForPg.db) {
    console.log("Initializing in-memory PGLite database...");
    const db = new PGlite();
    const initSqlPath = path.join(process.cwd(), 'init.sql');
    if (fs.existsSync(initSqlPath)) {
      console.log("Loading init.sql...");
      const initSql = fs.readFileSync(initSqlPath, 'utf8');
      await db.exec(initSql);
      console.log("Database initialized with ZOO schema.");
    }
    globalForPg.db = db;
  }
  return globalForPg.db;
};
