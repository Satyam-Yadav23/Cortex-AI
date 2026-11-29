import express from "express";
import dotenv from "dotenv";
import connectDb from "./config/db.js";
import router from "./routes/auth.route.js"
import dns from "dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

dotenv.config();

const PORT = process.env.PORT;

const app=express();
app.use(express.json());
app.use("/", router);

app.get("/", (req, res) => {
    res.json({message: "Hello! from auth"});
});

app.listen(PORT, () => {
    console.log(`Auth started at ${PORT}`);
    connectDb();
});