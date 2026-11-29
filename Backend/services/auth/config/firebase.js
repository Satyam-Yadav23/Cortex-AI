import { initializeApp } from "firebase-admin/app";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

export const app = initializeApp({
  projectId: process.env.FIREBASE_PROJECT_ID || "cortexai-satyam"
});
