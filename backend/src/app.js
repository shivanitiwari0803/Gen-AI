import express from "express";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.routes.js";
import aiRouter from "./routes/ai.routes.js";


const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api", authRouter);
app.use("/api", aiRouter);

export default app;
