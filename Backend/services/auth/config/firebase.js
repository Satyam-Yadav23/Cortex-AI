import { cert, initializeApp } from "firebase-admin";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;

if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
  throw new Error("Firebase Admin credentials are missing from the environment.");
}

const privateKey = FIREBASE_PRIVATE_KEY
  .trim()
  .replace(/,$/, "")
  .replace(/^["']|["']$/g, "")
  .replace(/\\n/g, "\n");

export const app = initializeApp({
  credential: cert({
    projectId: FIREBASE_PROJECT_ID,
    clientEmail: FIREBASE_CLIENT_EMAIL,
    privateKey
  })
});
