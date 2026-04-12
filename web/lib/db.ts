import mysql from "mysql2/promise";

function getConfig() {
  return {
    host: process.env.DATABASE_HOST ?? "localhost",
    user: process.env.DATABASE_USER ?? "root",
    password: process.env.DATABASE_PASSWORD ?? "",
    database: process.env.DATABASE_NAME ?? "supermarket_db",
    waitForConnections: true,
    connectionLimit: 5,
    maxIdle: 5,
    idleTimeout: 60000,
    enableKeepAlive: true,
    charset: "utf8mb4",
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __mysqlPool: mysql.Pool | undefined;
}

export function getPool(): mysql.Pool {
  if (!globalThis.__mysqlPool) {
    globalThis.__mysqlPool = mysql.createPool(getConfig());
  }
  return globalThis.__mysqlPool;
}
