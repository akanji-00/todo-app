// app.js
import express from "express";
import cors from "cors";
import todosRouter from "./routes/todos.js";
import { notFound, errorHandler } from "./middleware/errors.js";

export const app = express();

app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/todos", todosRouter);

app.use("/api", notFound);
app.use(errorHandler);