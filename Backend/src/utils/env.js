import "dotenv/config";

function requireEnv(key) {
  const value = process.env[key];
  if (!value) {
    console.error(`Missing required environment variable: ${key}`);
    process.exit(1);
  }
  return value;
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
    path: process.env.DB_PATH || "data/data.db",
  },
  uploads: {
    dir: process.env.UPLOAD_DIR || "data/uploads",
  },
  admin: {
    password: process.env.ADMIN_PASSWORD,
  },
};

export default env;
