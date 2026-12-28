// app.js
import express from "express";
import cors from "cors";
import todosRouter from "./routes/todos.js";
import { notFound, errorHandler } from "./middleware/errors.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const app = express();

app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/todos", todosRouter);

app.use("/api", notFound);

if (process.env.NODE_ENV === "production") {
  const dist = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../client/dist"
  );
  app.use(express.static(dist));
  // Anything that isn't /api falls through to the React app
  app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(dist, "index.html")));
}
app.use(errorHandler);