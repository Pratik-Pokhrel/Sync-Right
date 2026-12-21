// Loads the environment variables from the .env file and exports them as a config object

import dotenv from "dotenv";
dotenv.config();

// The above dotenv.config() method parses the .env file from the root directory and injects the vars directly into "process.env"

// "/api/", "api" and "/api" all become "/api"; "" and "/" become "".
function normalizePrefix(value) {
  const trimmed = (value || "").trim().replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}` : "";
}

// Returns a whole number >= 0, or undefined when unset or invalid.
function parseHops(value) {
  if (value === undefined || String(value).trim() === "") return undefined;
  const n = Number(value);
  if (Number.isInteger(n) && n >= 0) return n;
  console.warn(
    `[config] ignoring invalid TRUST_PROXY_HOPS="${value}" (expected a whole number >= 0); trust proxy stays off`,
  );
  return undefined;
}

export const ENV = {
  MONGO_URI: process.env.MONGO_URI,
  PORT: process.env.PORT || 8000,
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRY: process.env.JWT_ACCESS_EXPIRY,

  NODE_ENV: process.env.NODE_ENV || "development", // defaults to development

  // URL prefix for the REST routes. Empty (the default) keeps the original
  // layout (/auth, /rooms, ...) used by the Render deployment. The Kubernetes
  // manifests set API_PREFIX=/api so one ingress can route /api to this server.
  API_PREFIX: normalizePrefix(process.env.API_PREFIX),

  // Number of reverse proxies in front of this server (Express "trust proxy").
  // Unset keeps Express's default (no proxy trusted), which is what the Render
  // deployment has always used. The Kubernetes manifests set it explicitly.
  TRUST_PROXY_HOPS: parseHops(process.env.TRUST_PROXY_HOPS),

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI,
  CLIENT_URL: process.env.CLIENT_URL,

  // TURN credentials
  TURN_USERNAME: process.env.TURN_USERNAME,
  TURN_CREDENTIAL: process.env.TURN_CREDENTIAL,

  // cloudinary credentials
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,

  REDIS_URL: process.env.REDIS_URL,

  // Previous individual Redis settings, retained for reference only:
  // REDIS_HOST: process.env.REDIS_HOST,
  // REDIS_PORT: parseInt(process.env.REDIS_PORT),
  // REDIS_USERNAME: process.env.REDIS_USERNAME,
  // REDIS_PASSWORD: process.env.REDIS_PASSWORD,
  // REDIS_TLS: process.env.REDIS_TLS === "true",

  // Groq configuration
  GROQ_API_KEY: process.env.GROQ_API_KEY,
};

// Fail fast if any required environment variables are missing
const required = [
  "MONGO_URI",
  "PORT",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "REDIS_URL",
];
required.forEach((key) => {
  if (!ENV[key])
    throw new Error(`Missing required environment variable: ${key}`);
});
