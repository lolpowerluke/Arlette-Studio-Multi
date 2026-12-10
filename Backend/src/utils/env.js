import "dotenv/config";

function requireEnv(key) {
  const value = process.env[key];
  if (!value) {
    console.error(`Missing required environment variable: ${key}`);
    process.exit(1);
  }
  return value;
}

const DB_ENGINES = ["sqlite", "mysql"];
const dbEngine = (process.env.DB_ENGINE || "sqlite").toLowerCase();
if (!DB_ENGINES.includes(dbEngine)) {
  console.error(`DB_ENGINE must be one of: ${DB_ENGINES.join(", ")}`);
  process.exit(1);
}

const env = {
  server: {
    port: requireEnv("PORT"),
    environment: requireEnv("NODE_ENV"),
    url: requireEnv("BASE_URL"),
  },
  frontend: {
    url: requireEnv("FRONTEND_URL"),
  },
  db: {
    engine: dbEngine,
    path: process.env.DB_PATH || "data/data.db",
    mysql: dbEngine === "mysql" && {
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT || 3306),
      user: requireEnv("DB_USER"),
      password: process.env.DB_PASSWORD || "",
      database: requireEnv("DB_NAME"),
    },
  },
  uploads: {
    dir: process.env.UPLOAD_DIR || "data/uploads",
  },
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@example.com',
    password: process.env.ADMIN_PASSWORD,
  },
};

export default env;
