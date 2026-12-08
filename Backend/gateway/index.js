import express from "express";
import dotenv from "dotenv";
import proxy from "express-http-proxy";
import cors from "cors";
import cookieParser from "cookie-parser";
import { getCurrentUser } from "./controllers/user.controller.js";
import protect from "./middleware/auth.middleware.js";
import dns from "dns";
import { proxyWithHeader } from "./utils/proxyWithHeader.js";
import morgan from "morgan";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

dotenv.config();

const PORT = process.env.PORT;
const allowedOrigins = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const app=express();

app.use(cors({
    origin: (origin, callback) => {
        callback(null, !origin || allowedOrigins.includes(origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(morgan("dev"))
app.use(cookieParser())
app.use("/api/auth", proxy(process.env.AUTH_SERVICE, {
    parseReqBody: false,
    filter: (req) =>
        (req.method === "POST" && req.path === "/login") ||
        (req.method === "GET" && req.path === "/logout")
}))
app.use("/api/auth", (req, res) => res.status(404).json({ message: "Not found" }))
app.use("/api/chat", protect, proxyWithHeader(process.env.CHAT_SERVICE))
app.use("/api/agent", protect, proxyWithHeader(process.env.AGENT_SERVICE))
app.use("/api/billing", protect, proxyWithHeader(process.env.BILLING_SERVICE))
app.get("/api/me", protect, getCurrentUser);

app.use((err, req, res, next) => {
    if (err?.code === "ECONNREFUSED" || err?.code === "ECONNRESET" || err?.code === "ETIMEDOUT") {
        console.error(`Service unavailable: ${req.method} ${req.originalUrl}`);
        return res.status(503).json({
            message: "The requested service is temporarily unavailable. Please try again."
        });
    }

    if (err) {
        console.error("Gateway request failed:", err);
        return res.status(502).json({
            message: "The request could not be completed. Please try again."
        });
    }

    next();
});

app.get("/", (req, res) => {
    res.json({message: "Hello! from gateway"});
});

app.listen(PORT, () => {
    console.log(`gateway started at ${PORT}`);
});