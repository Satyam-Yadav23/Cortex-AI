import express from "express";
import dotenv from "dotenv";
import connectDb from "./config/db.js";
import dns from "dns";
import { router as agentRouter } from "./routes/agent.route.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);
dotenv.config();

const PORT = process.env.PORT;

const app=express();
app.use(express.json());
app.use("/", agentRouter);

app.use((err, req, res, next)=> {
    console.error("Agent request failed:", err);

    if (err?.status) {
        return res.status(err.status).json({
            message: err.data?.message || "Unable to process the request."
        })
    }

    if (err?.code === "ECONNREFUSED" || err?.code === "ECONNRESET" || err?.code === "ETIMEDOUT") {
        return res.status(503).json({
            message: "The AI service is temporarily unavailable. Please try again."
        })
    }

    return res.status(500).json({
        message: "Unable to process your request right now. Please try again."
    })
})

app.get("/", (req, res) => {
    res.json({message: "Hello! from Agent"});
});

app.listen(PORT, () => {
    console.log(`Chat started at ${PORT}`);
    connectDb();
});